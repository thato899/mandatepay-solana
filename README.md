# MandatePay

**A Solana spending mandate prototype for bounded AI-agent payments.**

The owner creates an on-chain policy for one agent, token mint, and recipient. The agent may pay from a program-controlled SPL token vault only while the policy is active and within its per-payment and total spending limits. The owner can revoke the policy and withdraw the remaining tokens.

The Anchor program is implemented in [programs/mandatepay/src/lib.rs](programs/mandatepay/src/lib.rs). It builds and passes local policy and token-transfer tests. Devnet deployment is pending funding of the free test wallet. Configured program ID: `J9HdimPnLihh77kyJcvFVWvRrCVPuaB3wHaovCZoVccw`; the corresponding deploy keypair stays ignored locally.

## Run locally

In WSL, run `yarn install --frozen-lockfile`, `anchor build`, and `anchor test --validator legacy` for program tests. Run `yarn dev` and open `http://localhost:5173` for the dashboard. The dashboard targets devnet only and requires a browser wallet set to devnet. It can create a test token, create and inspect a policy, fund the vault, request payment, and revoke it after the program is deployed. Use free devnet SOL and test tokens only. `yarn build` produces the static site in ignored `dist/`.

See [docs/demo.md](docs/demo.md) for deployment and demo steps and [STATUS.md](STATUS.md) for verified results.

## Hackathon record

The public repository was created on **Nov 28, 2026**, during the Dev3Pack Global Hackathon. See [planning.md](planning.md).

## License

MIT. See [LICENSE](LICENSE).
