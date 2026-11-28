import assert from 'node:assert/strict';
import * as anchor from '@anchor-lang/core';
import { createMint, getAccount, getOrCreateAssociatedTokenAccount, mintTo, transfer, TOKEN_PROGRAM_ID } from '@solana/spl-token';
import { Keypair, PublicKey, SystemProgram, SYSVAR_RENT_PUBKEY } from '@solana/web3.js';

// Run with ANCHOR_PROVIDER_URL=https://api.devnet.solana.com and ANCHOR_WALLET set.
// Only a disposable test mint is created. Wallet secret material is never printed.
const provider = anchor.AnchorProvider.env();
anchor.setProvider(provider);
const program = anchor.workspace.Mandatepay as anchor.Program;
const payer = (provider.wallet as anchor.Wallet).payer;
const recipient = Keypair.generate().publicKey;
const id = new anchor.BN(Date.now());
const [policy] = PublicKey.findProgramAddressSync(
  [Buffer.from('policy'), payer.publicKey.toBuffer(), id.toArrayLike(Buffer, 'le', 8)], program.programId,
);
const [vault] = PublicKey.findProgramAddressSync([Buffer.from('vault'), policy.toBuffer()], program.programId);

async function main() {
  assert.equal(provider.connection.rpcEndpoint, 'https://api.devnet.solana.com');
  const mint = await createMint(provider.connection, payer, payer.publicKey, null, 0);
  const ownerTokens = (await getOrCreateAssociatedTokenAccount(provider.connection, payer, mint, payer.publicKey)).address;
  const destination = (await getOrCreateAssociatedTokenAccount(provider.connection, payer, mint, recipient)).address;
  const initialize = await program.methods.initializePolicy(
    id, payer.publicKey, recipient, new anchor.BN(10), new anchor.BN(15),
    new anchor.BN(Math.floor(Date.now() / 1000) + 3600),
  ).accountsPartial({
    owner: payer.publicKey, policy, vault, mint, tokenProgram: TOKEN_PROGRAM_ID,
    systemProgram: SystemProgram.programId, rent: SYSVAR_RENT_PUBKEY,
  }).rpc();
  await mintTo(provider.connection, payer, mint, ownerTokens, payer, 30);
  const funding = await transfer(provider.connection, payer, ownerTokens, vault, payer, 30);
  assert.equal((await getAccount(provider.connection, vault)).amount, 30n);
  const accounts = { agent: payer.publicKey, policy, vault, destination, mint, tokenProgram: TOKEN_PROGRAM_ID };
  const payment = await program.methods.pay(new anchor.BN(10)).accountsPartial(accounts).rpc();
  assert.equal((await getAccount(provider.connection, destination)).amount, 10n);
  assert.equal((await program.account.policy.fetch(policy)).spent.toNumber(), 10);
  let rejected = false;
  try {
    await program.methods.pay(new anchor.BN(11)).accountsPartial(accounts).rpc();
  } catch { rejected = true; }
  assert.ok(rejected, 'payment above cap must fail');
  assert.equal((await getAccount(provider.connection, vault)).amount, 20n);
  assert.equal((await program.account.policy.fetch(policy)).spent.toNumber(), 10);
  const revoke = await program.methods.revokeAndWithdraw().accountsPartial({
    owner: payer.publicKey, policy, vault, ownerTokens, mint, tokenProgram: TOKEN_PROGRAM_ID,
  }).rpc();
  assert.equal((await getAccount(provider.connection, vault)).amount, 0n);
  assert.equal((await getAccount(provider.connection, ownerTokens)).amount, 20n);
  assert.equal((await program.account.policy.fetch(policy)).revoked, true);
  console.log(JSON.stringify({ cluster: 'devnet', program: program.programId.toBase58(),
    mint: mint.toBase58(), policy: policy.toBase58(), vault: vault.toBase58(),
    recipient: recipient.toBase58(), initialize, funding, payment, rejectedAboveCap: rejected,
    spent: 10, destinationBalance: 10, withdrawnBalance: 20, revoke }, null, 2));
}

main().catch(error => { console.error(error); process.exitCode = 1; });
