# Security notes

- On-chain checks are the enforcement boundary. Never rely on the UI or AI agent to enforce spend limits.
- Require the expected owner or agent signer for each instruction.
- Validate token mint, source, destination, authority, amount, policy PDA, expiry, revocation, per-payment cap, and cumulative budget.
- Use checked arithmetic and update state only in the same successful transaction as the token transfer.
- Reject malformed accounts and unsupported token programs explicitly.
- Test negative cases: wrong signer, mint, recipient, expired/revoked policy, zero/oversized amount, and exhausted budget.
- Use devnet/test keys only. Never commit keypairs, seed phrases, environment files, or RPC secrets.
- This hackathon prototype is unaudited and must not be used to safeguard real funds.
