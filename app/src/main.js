import './style.css';
import { Buffer } from 'buffer';
window.Buffer = Buffer;
import { Connection, PublicKey, Keypair, SystemProgram, Transaction, TransactionInstruction } from '@solana/web3.js';
import {
  TOKEN_PROGRAM_ID, ASSOCIATED_TOKEN_PROGRAM_ID, MINT_SIZE,
  createInitializeMintInstruction, createMintToInstruction,
  createAssociatedTokenAccountInstruction, createTransferInstruction,
  getAssociatedTokenAddressSync, getAccount, getMint,
} from '@solana/spl-token';

const RPC = 'https://api.devnet.solana.com';
const PROGRAM = new PublicKey('J9HdimPnLihh77kyJcvFVWvRrCVPuaB3wHaovCZoVccw');
const connection = new Connection(RPC, 'confirmed');
const encoder = new TextEncoder();
const $ = (id) => document.getElementById(id);
let wallet;
let currentPolicy;

$('app').innerHTML = `
<div class="shell">
<header>
  <div class="brand">Mandate<span>Pay</span> <span class="badge">Solana devnet</span></div>
  <div class="walletbar"><small id="wallet-address">Business admin wallet disconnected</small><button id="connect">Connect admin wallet</button></div>
</header>
<section class="hero">
  <span class="eyebrow">Business admin dashboard · Solana devnet</span>
  <h1>Set the limits. <em>Keep control.</em></h1>
  <p>Connect the business admin wallet to define an agent, approved recipient, token, per-payment cap, total budget, and expiry. The admin funds the vault and can revoke the mandate. Every agent payment is checked on-chain.</p>
</section>
<div id="status" class="notice pending" role="status">Checking the devnet program…</div>
<main class="grid">
<section class="card">
  <h2><span class="step">1</span> Business admin test token</h2>
  <p>Create a fresh devnet test token and mint 100 units to your connected wallet. This requires free devnet SOL for network fees.</p>
  <div class="actions"><button id="mint-demo">Create 100 test tokens</button></div>
  <label for="mint">Token mint address</label><input id="mint" placeholder="Paste a devnet SPL token mint" />
  <small>Use a fresh test mint or an existing devnet SPL mint you own.</small>
</section>
<section class="card">
  <h2><span class="step">2</span> Set payment limits</h2>
  <p>The connected business admin signs and owns this on-chain policy. Set one agent signer and approved recipient, then choose the limits. A new policy ID creates a separate mandate; to change an existing policy, revoke it and create a new one.</p>
  <div class="fields"><div><label for="policy-id">Policy ID</label><input id="policy-id" type="number" min="0" value="1" /></div><div><label for="hours">Expires in hours</label><input id="hours" type="number" min="1" value="24" /></div></div>
  <label for="agent">Agent wallet</label><input id="agent" placeholder="Authorized signer" />
  <label for="recipient">Recipient wallet</label><input id="recipient" placeholder="Only this wallet may receive tokens" />
  <div class="fields"><div><label for="max-payment">Max per payment (tokens)</label><input id="max-payment" type="number" min="1" value="10" /></div><div><label for="budget">Total budget (tokens)</label><input id="budget" type="number" min="1" value="20" /></div></div>
  <p id="limit-preview" class="limit-preview" role="status">Set a cap and budget to preview the mandate.</p><div class="actions"><button id="create">Create policy with these limits</button></div>
</section>
<section class="card full">
  <h2><span class="step">3</span> Monitor and fund mandate</h2>
  <p>Anyone can inspect the public policy. The business admin wallet can fund its vault or revoke it. Keep the admin address when switching to the agent wallet.</p>
  <div class="fields"><div><label for="owner">Business admin wallet</label><input id="owner" placeholder="Owner public address" /></div><div><label for="lookup-id">Policy ID to inspect</label><input id="lookup-id" type="number" min="0" value="1" /></div></div>
  <div class="actions"><button class="secondary" id="load">Load policy</button><button id="fund">Fund vault with budget</button></div>
  <div id="policy-view" hidden>
    <div class="stats"><div class="stat"><small>Status</small><b id="active"></b></div><div class="stat"><small>Vault tokens</small><b id="balance"></b></div><div class="stat"><small>Spent / budget</small><b id="spent"></b></div><div class="stat"><small>Remaining budget</small><b id="remaining"></b></div><div class="stat"><small>Per payment cap</small><b id="cap"></b></div></div>
    <p>Policy <code id="policy-address"></code><br>Agent <code id="agent-address"></code><br>Recipient <code id="recipient-address"></code><br>Mint <code id="mint-address"></code><br>Expires <strong id="expiry"></strong></p>
  </div>
</section>
<section class="card">
  <h2><span class="step">4</span> Agent payment</h2>
  <p>Connect the authorized agent wallet. Try an amount within the cap and then one above it to see an on-chain rejection.</p>
  <label for="amount">Amount (raw token units)</label><input id="amount" type="number" min="1" value="5" />
  <div class="actions"><button id="pay">Request payment</button></div>
  <small id="payment-result"></small>
</section>
<section class="card">
  <h2><span class="step">5</span> Revoke</h2>
  <p>Reconnect the business admin wallet to revoke this mandate and withdraw the vault's remaining test tokens. Completed spend remains visible.</p>
  <div class="actions"><button class="danger" id="revoke">Revoke and withdraw</button></div>
</section>
</main>
<footer>Devnet test tokens only. Program <a href="https://explorer.solana.com/address/${PROGRAM.toBase58()}?cluster=devnet" target="_blank" rel="noreferrer">${PROGRAM.toBase58()}</a> · <a href="https://github.com/thato899/mandatepay-solana" target="_blank" rel="noreferrer">Source code</a></footer>
</div>`;

function putStatus(message, kind = 'pending') {
  const el = $('status'); el.textContent = message; el.className = 'notice ' + kind;
}
function pub(value) { return new PublicKey(value.trim()); }
function u64(value, name) {
  if (!/^(0|[1-9][0-9]*)$/.test(String(value)) || BigInt(value) > 18446744073709551615n) throw new Error(name + ' must be a non-negative whole number');
  const b = new Uint8Array(8); new DataView(b.buffer).setBigUint64(0, BigInt(value), true); return b;
}
function positive(value, name) {
  const b = u64(value, name);
  if (BigInt(value) === 0n) throw new Error(name + ' must be greater than zero');
  return b;
}
function i64(value) {
  const b = new Uint8Array(8); new DataView(b.buffer).setBigInt64(0, BigInt(value), true); return b;
}
async function instruction(name, args, keys) {
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode('global:' + name));
  const data = Uint8Array.from([...new Uint8Array(digest).slice(0, 8), ...args.flatMap(x => [...x])]);
  return new TransactionInstruction({ programId: PROGRAM, keys, data: Buffer.from(data) });
}
function key(pubkey, isSigner = false, isWritable = false) { return { pubkey, isSigner, isWritable }; }
function addresses(owner, id) {
  const [policy] = PublicKey.findProgramAddressSync([encoder.encode('policy'), owner.toBuffer(), u64(id, 'Policy ID')], PROGRAM);
  const [vault] = PublicKey.findProgramAddressSync([encoder.encode('vault'), policy.toBuffer()], PROGRAM);
  return { policy, vault };
}
function errorMessage(err) {
  const raw = [err?.message, ...(err?.logs || [])].filter(Boolean).join(' ');
  const mappings = [
    [/Unauthorized|Only the configured wallet|has.one.*agent/i, 'Rejected by policy: connected wallet is not the authorized agent or owner.'],
    [/WrongRecipient|Destination wallet/i, 'Rejected by policy: recipient does not match.'],
    [/WrongMint|Token mint/i, 'Rejected by policy: mint does not match.'],
    [/OverBudget|budget/i, 'Rejected by policy: total budget exceeded.'],
    [/InvalidLimit|limit/i, 'Rejected by policy: invalid amount or per-payment cap exceeded.'],
    [/Expired/i, 'Rejected by policy: mandate expired.'],
    [/Revoked/i, 'Rejected by policy: mandate revoked.'],
    [/insufficient funds/i, 'Network or token balance is insufficient. Obtain free devnet SOL or fund the token vault.'],
  ];
  return mappings.find(([pattern]) => pattern.test(raw))?.[1] || 'Transaction failed: ' + raw.slice(0, 300);
}
async function run(label, fn) {
  try { putStatus(label + '…'); const result = await fn(); putStatus(label + ' succeeded' + (result ? ': ' + result : ''), 'success'); return result; }
  catch (err) { putStatus(errorMessage(err), 'error'); console.error(label, err); }
}
function provider() {
  if (!wallet) throw new Error('Connect a devnet wallet first');
  return wallet;
}
async function send(ixs, signers = []) {
  const w = provider();
  const { blockhash, lastValidBlockHeight } = await connection.getLatestBlockhash('confirmed');
  const tx = new Transaction({ feePayer: w.publicKey, recentBlockhash: blockhash });
  tx.add(...ixs);
  if (signers.length) tx.partialSign(...signers);
  let signature;
  if (w.signTransaction) {
    const signed = await w.signTransaction(tx);
    signature = await connection.sendRawTransaction(signed.serialize());
  } else {
    signature = (await w.signAndSendTransaction(tx)).signature;
  }
  const result = await connection.confirmTransaction({ signature, blockhash, lastValidBlockHeight }, 'confirmed');
  if (result.value.err) {
    const details = await connection.getTransaction(signature, { commitment: 'confirmed', maxSupportedTransactionVersion: 0 });
    throw Object.assign(new Error(JSON.stringify(result.value.err)), { logs: details?.meta?.logMessages || [] });
  }
  return signature;
}
function remember(owner, id) {
  $('owner').value = owner.toBase58(); $('lookup-id').value = String(id);
  localStorage.setItem('mandatepay:policy', JSON.stringify({ owner: owner.toBase58(), id: String(id) }));
}
async function connect() {
  const available = [window.solana, window.solflare].filter(Boolean);
  if (!available.length) throw new Error('Install a Solana browser wallet such as Phantom or Solflare and select devnet');
  wallet = available.find(x => x.isPhantom) || available[0];
  const response = await wallet.connect();
  if (!wallet.publicKey && !response?.publicKey) throw new Error('Wallet connection did not expose a public key');
  $('wallet-address').textContent = wallet.publicKey.toBase58().slice(0, 7) + '…' + wallet.publicKey.toBase58().slice(-6);
  $('connect').textContent = 'Switch admin / agent wallet';
  if (!$('owner').value) $('owner').value = wallet.publicKey.toBase58();
  if (!$('agent').value) $('agent').value = wallet.publicKey.toBase58();
  if (!$('recipient').value) $('recipient').value = wallet.publicKey.toBase58();
  return wallet.publicKey.toBase58();
}
async function demoMint() {
  const w = provider(), mint = Keypair.generate();
  const rent = await connection.getMinimumBalanceForRentExemption(MINT_SIZE);
  const ata = getAssociatedTokenAddressSync(mint.publicKey, w.publicKey);
  const sig = await send([
    SystemProgram.createAccount({ fromPubkey: w.publicKey, newAccountPubkey: mint.publicKey, space: MINT_SIZE, lamports: rent, programId: TOKEN_PROGRAM_ID }),
    createInitializeMintInstruction(mint.publicKey, 0, w.publicKey, null),
    createAssociatedTokenAccountInstruction(w.publicKey, ata, w.publicKey, mint.publicKey),
    createMintToInstruction(mint.publicKey, ata, w.publicKey, 100),
  ], [mint]);
  $('mint').value = mint.publicKey.toBase58();
  return 'mint ' + mint.publicKey.toBase58() + ', transaction ' + sig;
}
async function createPolicy() {
  const w = provider(), id = $('policy-id').value, agent = pub($('agent').value), recipient = pub($('recipient').value), mint = pub($('mint').value);
  const max = positive($('max-payment').value, 'Per-payment cap'), budget = positive($('budget').value, 'Budget');
  if (BigInt($('budget').value) < BigInt($('max-payment').value)) throw new Error('Budget must cover at least one maximum payment');
  const hours = Number($('hours').value);
  if (!Number.isInteger(hours) || hours < 1 || hours > 8760) throw new Error('Expiry must be between 1 and 8760 hours');
  const { policy, vault } = addresses(w.publicKey, id);
  const ix = await instruction('initialize_policy', [u64(id, 'Policy ID'), agent.toBuffer(), recipient.toBuffer(), max, budget, i64(Math.floor(Date.now()/1000) + hours*3600)], [
    key(w.publicKey, true, true), key(policy, false, true), key(vault, false, true), key(mint),
    key(TOKEN_PROGRAM_ID), key(SystemProgram.programId), key(new PublicKey('SysvarRent111111111111111111111111111111111')),
  ]);
  const sig = await send([ix]);
  remember(w.publicKey, id); await loadPolicy();
  return sig;
}
function parsePolicy(data) {
  const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
  if (data.length < 178) throw new Error('Malformed policy account');
  const address = (offset) => new PublicKey(data.subarray(offset, offset + 32));
  return {
    owner: address(8), agent: address(40), recipient: address(72), mint: address(104),
    id: view.getBigUint64(136, true), max: view.getBigUint64(144, true),
    budget: view.getBigUint64(152, true), spent: view.getBigUint64(160, true),
    expires: Number(view.getBigInt64(168, true)), revoked: !!data[177],
  };
}
async function loadPolicy() {
  const owner = pub($('owner').value), id = $('lookup-id').value;
  const { policy, vault } = addresses(owner, id);
  const account = await connection.getAccountInfo(policy);
  if (!account || !account.owner.equals(PROGRAM)) throw new Error('Policy not found on devnet. Create it after program deployment.');
  const state = parsePolicy(account.data);
  if (!state.owner.equals(owner) || state.id !== BigInt(id)) throw new Error('Policy data does not match the address');
  currentPolicy = { ...state, policy, vault };
  remember(owner, id);
  $('policy-view').hidden = false;
  $('active').textContent = state.revoked ? 'Revoked' : Date.now()/1000 >= state.expires ? 'Expired' : 'Active';
  $('spent').textContent = state.spent + ' / ' + state.budget;
  $('remaining').textContent = String(state.budget - state.spent);
  $('cap').textContent = String(state.max);
  $('expiry').textContent = new Date(state.expires*1000).toLocaleString();
  $('policy-address').textContent = policy.toBase58();
  $('agent-address').textContent = state.agent.toBase58();
  $('recipient-address').textContent = state.recipient.toBase58();
  $('mint-address').textContent = state.mint.toBase58();
  $('mint').value = state.mint.toBase58();
  try { $('balance').textContent = String((await getAccount(connection, vault)).amount); }
  catch { $('balance').textContent = 'Unavailable'; }
  return policy.toBase58();
}
function policy() { if (!currentPolicy) throw new Error('Load a policy first'); return currentPolicy; }
async function fund() {
  const p = policy(), w = provider();
  if (!w.publicKey.equals(p.owner)) throw new Error('Connect the business admin wallet to fund the vault');
  const ata = getAssociatedTokenAddressSync(p.mint, w.publicKey);
  const vaultBalance = (await getAccount(connection, p.vault)).amount;
  const amount = p.budget - p.spent - vaultBalance;
  if (amount <= 0n) throw new Error('Vault already covers the remaining budget');
  const sig = await send([createTransferInstruction(ata, p.vault, w.publicKey, amount)]);
  await loadPolicy(); return sig;
}
async function pay() {
  const p = policy(), w = provider();
  if (!w.publicKey.equals(p.agent)) throw new Error('Unauthorized: connect the authorized agent wallet');
  const dest = getAssociatedTokenAddressSync(p.mint, p.recipient);
  const ixs = [];
  if (!(await connection.getAccountInfo(dest))) ixs.push(createAssociatedTokenAccountInstruction(w.publicKey, dest, p.recipient, p.mint));
  ixs.push(await instruction('pay', [positive($('amount').value, 'Amount')], [
    key(w.publicKey, true), key(p.policy, false, true), key(p.vault, false, true), key(dest, false, true), key(p.mint), key(TOKEN_PROGRAM_ID),
  ]));
  const sig = await send(ixs);
  $('payment-result').textContent = 'Confirmed: ' + sig;
  await loadPolicy(); return sig;
}
async function revoke() {
  const p = policy(), w = provider();
  if (!w.publicKey.equals(p.owner)) throw new Error('Connect the business admin wallet to revoke');
  const ata = getAssociatedTokenAddressSync(p.mint, w.publicKey);
  const ixs = [];
  if (!(await connection.getAccountInfo(ata))) ixs.push(createAssociatedTokenAccountInstruction(w.publicKey, ata, w.publicKey, p.mint));
  ixs.push(await instruction('revoke_and_withdraw', [], [
    key(w.publicKey, true), key(p.policy, false, true), key(p.vault, false, true), key(ata, false, true), key(p.mint), key(TOKEN_PROGRAM_ID),
  ]));
  const sig = await send(ixs); await loadPolicy(); return sig;
}
function previewLimits() {
  const capText = $('max-payment').value, budgetText = $('budget').value;
  const cap = /^[0-9]+$/.test(capText) ? BigInt(capText) : 0n;
  const budget = /^[0-9]+$/.test(budgetText) ? BigInt(budgetText) : 0n;
  const hours = Number($('hours').value);
  $('limit-preview').textContent = cap > 0n && budget >= cap && Number.isInteger(hours) && hours >= 1 && hours <= 8760
    ? `Admin approval: up to ${cap} tokens per payment, ${budget} tokens total, expires in ${hours} hour${hours === 1 ? '' : 's'}.`
    : 'Enter a positive cap, a budget at least as large as the cap, and an expiry from 1 to 8760 hours.';
}
for (const id of ['max-payment', 'budget', 'hours']) $(id).addEventListener('input', previewLimits);
previewLimits();
for (const [id, label, action] of [
  ['connect','Wallet connection',connect], ['mint-demo','Demo token creation',demoMint],
  ['create','Policy creation',createPolicy], ['load','Policy lookup',loadPolicy],
  ['fund','Vault funding',fund], ['pay','Payment',pay], ['revoke','Revocation',revoke],
]) $(id).addEventListener('click', () => run(label, action));
const saved = localStorage.getItem('mandatepay:policy');
if (saved) { try { const {owner,id} = JSON.parse(saved); remember(pub(owner), id); } catch {} }
connection.getAccountInfo(PROGRAM).then(info => info
  ? putStatus('Devnet program found. Connect a wallet to begin.', 'success')
  : putStatus('Program not deployed on devnet yet. The local validator tests pass; deploy the program before using this dashboard.', 'pending')
).catch(() => putStatus('Devnet RPC is unavailable. Retry when the network returns.', 'error'));
