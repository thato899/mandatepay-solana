# Architecture (proposed MVP)

**Status:** proposal only. The on-chain program and interface have not been implemented yet.

## Trust boundary
The AI agent may suggest a payment. The browser and agent are untrusted. A Solana program must independently validate the policy and authorize any token movement. A rejected transaction must leave policy balances unchanged.

## MVP policy
A policy should identify:
- owner wallet and authorized agent wallet
- allowed token mint and recipient
- maximum amount per payment
- cumulative spending budget
- expiry and active/revoked state
- amount already spent

## User flow
1. Owner creates a policy and funds its program-controlled token account with devnet tokens.
2. Agent requests a payment to the approved recipient.
3. Program verifies the agent signer, policy status, expiry, mint, recipient, per-payment cap, and remaining budget.
4. Program transfers tokens and updates spent amount atomically.
5. Owner can revoke the policy and recover remaining funds.

## MVP limits
- One owner, one agent, one recipient, one mint per policy.
- Devnet only.
- No autonomous external data retrieval or AI-generated recipient changes.
- No mainnet deployment or real funds.
- AI explanation is a convenience layer, not a security control.

## Open design questions
- Use a PDA-owned vault with SPL Token CPI, or a delegate model with a tightly limited allowance?
- How should token account creation and remaining-funds recovery work?
- Which devnet mint should be used, and how will its address be documented?
