import assert from "node:assert/strict";
import * as anchor from "@anchor-lang/core";
import {
  createMint,
  getAccount,
  getOrCreateAssociatedTokenAccount,
  mintTo,
  transfer,
  TOKEN_PROGRAM_ID,
} from "@solana/spl-token";
import { Keypair, PublicKey, SystemProgram, SYSVAR_RENT_PUBKEY } from "@solana/web3.js";

describe("MandatePay token policy", () => {
  const provider = anchor.AnchorProvider.env();
  anchor.setProvider(provider);
  const program = anchor.workspace.Mandatepay as anchor.Program;
  const payer = (provider.wallet as anchor.Wallet).payer;
  const agent = Keypair.generate();
  const stranger = Keypair.generate();
  const recipient = Keypair.generate();
  const otherRecipient = Keypair.generate();
  const policyId = new anchor.BN(42);
  const [policy] = PublicKey.findProgramAddressSync(
    [Buffer.from("policy"), payer.publicKey.toBuffer(), policyId.toArrayLike(Buffer, "le", 8)],
    program.programId,
  );
  const [vault] = PublicKey.findProgramAddressSync(
    [Buffer.from("vault"), policy.toBuffer()],
    program.programId,
  );
  let mint: PublicKey;
  let destination: PublicKey;
  let wrongDestination: PublicKey;
  let ownerTokens: PublicKey;

  const accounts = () => ({
    agent: agent.publicKey,
    policy,
    vault,
    destination,
    mint,
    tokenProgram: TOKEN_PROGRAM_ID,
  });

  it("creates and funds a bounded vault", async () => {
    mint = await createMint(provider.connection, payer, payer.publicKey, null, 0);
    ownerTokens = (await getOrCreateAssociatedTokenAccount(
      provider.connection, payer, mint, payer.publicKey,
    )).address;
    destination = (await getOrCreateAssociatedTokenAccount(
      provider.connection, payer, mint, recipient.publicKey,
    )).address;
    wrongDestination = (await getOrCreateAssociatedTokenAccount(
      provider.connection, payer, mint, otherRecipient.publicKey,
    )).address;
    await program.methods.initializePolicy(
      policyId, agent.publicKey, recipient.publicKey,
      new anchor.BN(10), new anchor.BN(15),
      new anchor.BN(Math.floor(Date.now() / 1000) + 3600),
    ).accountsPartial({
      owner: payer.publicKey, policy, vault, mint,
      tokenProgram: TOKEN_PROGRAM_ID,
      systemProgram: SystemProgram.programId,
      rent: SYSVAR_RENT_PUBKEY,
    }).rpc();
    await mintTo(provider.connection, payer, mint, ownerTokens, payer, 30);
    await transfer(provider.connection, payer, ownerTokens, vault, payer, 30);
    assert.equal((await getAccount(provider.connection, vault)).amount, 30n);
  });

  it("rejects a wrong agent, mint, recipient, and per-payment excess", async () => {
    await assert.rejects(program.methods.pay(new anchor.BN(1)).accountsPartial({
      ...accounts(), agent: stranger.publicKey,
    }).signers([stranger]).rpc());
    await assert.rejects(program.methods.pay(new anchor.BN(1)).accountsPartial({
      ...accounts(), destination: wrongDestination,
    }).signers([agent]).rpc());
    const otherMint = await createMint(provider.connection, payer, payer.publicKey, null, 0);
    await assert.rejects(program.methods.pay(new anchor.BN(1)).accountsPartial({
      ...accounts(), mint: otherMint,
    }).signers([agent]).rpc());
    await assert.rejects(program.methods.pay(new anchor.BN(11)).accountsPartial(
      accounts(),
    ).signers([agent]).rpc());
    assert.equal((await getAccount(provider.connection, vault)).amount, 30n);
    assert.equal((await program.account.policy.fetch(policy)).spent.toNumber(), 0);
  });

  it("pays once, then revokes and returns remaining tokens", async () => {
    await program.methods.pay(new anchor.BN(10)).accountsPartial(
      accounts(),
    ).signers([agent]).rpc();
    assert.equal((await getAccount(provider.connection, destination)).amount, 10n);
    assert.equal((await program.account.policy.fetch(policy)).spent.toNumber(), 10);
    await assert.rejects(program.methods.pay(new anchor.BN(6)).accountsPartial(
      accounts(),
    ).signers([agent]).rpc());
    assert.equal((await getAccount(provider.connection, destination)).amount, 10n);
    assert.equal((await getAccount(provider.connection, vault)).amount, 20n);
    assert.equal((await program.account.policy.fetch(policy)).spent.toNumber(), 10);
    await program.methods.revokeAndWithdraw().accountsPartial({
      owner: payer.publicKey, policy, vault, ownerTokens, mint,
      tokenProgram: TOKEN_PROGRAM_ID,
    }).rpc();
    assert.equal((await getAccount(provider.connection, ownerTokens)).amount, 20n);
    assert.equal((await getAccount(provider.connection, vault)).amount, 0n);
    await assert.rejects(program.methods.pay(new anchor.BN(1)).accountsPartial(
      accounts(),
    ).signers([agent]).rpc());
    assert.equal((await program.account.policy.fetch(policy)).spent.toNumber(), 10);
    assert.equal((await getAccount(provider.connection, destination)).amount, 10n);
  });

  it("rejects an expired policy without changing spend", async () => {
    const expiringId = new anchor.BN(43);
    const [expiringPolicy] = PublicKey.findProgramAddressSync(
      [Buffer.from("policy"), payer.publicKey.toBuffer(), expiringId.toArrayLike(Buffer, "le", 8)],
      program.programId,
    );
    const [expiringVault] = PublicKey.findProgramAddressSync(
      [Buffer.from("vault"), expiringPolicy.toBuffer()],
      program.programId,
    );
    await program.methods.initializePolicy(
      expiringId, agent.publicKey, recipient.publicKey,
      new anchor.BN(10), new anchor.BN(15),
      new anchor.BN(Math.floor(Date.now() / 1000) + 4),
    ).accountsPartial({
      owner: payer.publicKey, policy: expiringPolicy, vault: expiringVault, mint,
      tokenProgram: TOKEN_PROGRAM_ID,
      systemProgram: SystemProgram.programId,
      rent: SYSVAR_RENT_PUBKEY,
    }).rpc();
    await new Promise(resolve => setTimeout(resolve, 5500));
    await assert.rejects(program.methods.pay(new anchor.BN(1)).accountsPartial({
      ...accounts(), policy: expiringPolicy, vault: expiringVault,
    }).signers([agent]).rpc());
    assert.equal((await program.account.policy.fetch(expiringPolicy)).spent.toNumber(), 0);
    assert.equal((await getAccount(provider.connection, destination)).amount, 10n);
  });
});
