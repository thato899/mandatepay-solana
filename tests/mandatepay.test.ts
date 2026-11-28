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
      new anchor.BN(10), new anchor.BN(30),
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

  it("rejects a wrong agent, recipient, and per-payment excess", async () => {
    await assert.rejects(program.methods.pay(new anchor.BN(1)).accountsPartial({
      ...accounts(), agent: stranger.publicKey,
    }).signers([stranger]).rpc());
    await assert.rejects(program.methods.pay(new anchor.BN(1)).accountsPartial({
      ...accounts(), destination: wrongDestination,
    }).signers([agent]).rpc());
    await assert.rejects(program.methods.pay(new anchor.BN(11)).accountsPartial(
      accounts(),
    ).signers([agent]).rpc());
    assert.equal((await getAccount(provider.connection, vault)).amount, 30n);
  });

  it("pays once, then revokes and returns remaining tokens", async () => {
    await program.methods.pay(new anchor.BN(10)).accountsPartial(
      accounts(),
    ).signers([agent]).rpc();
    assert.equal((await getAccount(provider.connection, destination)).amount, 10n);
    await program.methods.revokeAndWithdraw().accountsPartial({
      owner: payer.publicKey, policy, vault, ownerTokens, mint,
      tokenProgram: TOKEN_PROGRAM_ID,
    }).rpc();
    assert.equal((await getAccount(provider.connection, ownerTokens)).amount, 20n);
    assert.equal((await getAccount(provider.connection, vault)).amount, 0n);
    await assert.rejects(program.methods.pay(new anchor.BN(1)).accountsPartial(
      accounts(),
    ).signers([agent]).rpc());
  });
});
