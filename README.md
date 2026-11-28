# MandatePay

**A Solana spending mandate prototype for bounded AI-agent payments.**

A business admin connects a Solana wallet and creates an on-chain policy for one agent signer, token mint, and approved recipient. The admin sets the maximum amount per payment, total budget, and expiry. The agent may pay from a program-controlled SPL token vault only while the policy is active and within those limits. The admin can revoke the policy and withdraw the remaining tokens. Each policy is immutable: to change its limits, revoke it and create another with a new policy ID.

The Anchor program is implemented in [programs/mandatepay/src/lib.rs](programs/mandatepay/src/lib.rs). It builds and passes local policy and token-transfer tests. The program is deployed on devnet and its end-to-end payment flow is verified with disposable test tokens. Program ID: `J9HdimPnLihh77kyJcvFVWvRrCVPuaB3wHaovCZoVccw`; the corresponding deploy keypair stays ignored locally. See [devnet transaction evidence](docs/devnet-evidence.md).

## Run locally

In WSL, run `yarn install --frozen-lockfile`, `anchor build`, and `anchor test --validator legacy` for program tests. Run `yarn dev` and open `http://localhost:5173` for the dashboard. The business admin dashboard targets devnet only and requires a browser wallet set to devnet. It can create a test token, set payment limits, create and inspect a policy, fund the vault, request payment, and revoke it. The admin wallet is the on-chain policy owner; the authorized agent must sign payments. The CLI devnet flow passed; a browser wallet transaction has not yet been independently verified. Use free devnet SOL and test tokens only. `yarn build` produces the static site in ignored `dist/`.

See [docs/demo.md](docs/demo.md) for deployment and demo steps and [STATUS.md](STATUS.md) for verified results.

## Hackathon record

The public repository was created on **Nov 28, 2026**, during the Dev3Pack Global Hackathon. See [planning.md](planning.md).

## License

MIT. See [LICENSE](LICENSE).
