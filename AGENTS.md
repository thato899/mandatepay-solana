# Agent guidance

## Mission
Build MandatePay as a small Solana app that lets a user constrain an AI agent's token spending. The program's rules are authoritative; AI may propose a payment but cannot bypass on-chain checks.

## Working rules
- Keep the MVP narrow and demoable before adding integrations.
- Use issues for work and small, clearly named branches and pull requests.
- Do not claim a feature, deployment, test, or audit exists without evidence.
- Fail closed when a policy is missing, expired, revoked, over budget, or mismatched.
- Keep owner, agent, mint, recipient, per-payment limit, total budget, expiry, and spent amount explicit in the policy model.
- Keep keys, seed phrases, RPC credentials, and environment files out of Git. Use only devnet/local test wallets.
- Never use mainnet funds for development.
- Treat AI output and frontend validation as untrusted. The Solana program is the final enforcement layer.
- Check Anchor/Solana compatibility before changing dependencies.

## Before marking work done
- Run the relevant formatter, build, and tests when the environment is available.
- Record exact commands and outcomes in the pull request or STATUS.md.
- If verification cannot run, say why and leave the work open.
