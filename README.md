# MandatePay

**A Solana spending mandate prototype for bounded AI-agent payments.**

The owner creates an on-chain policy for one agent, token mint, and recipient. The agent may pay from a program-controlled SPL token vault only while the policy is active and within its per-payment and total spending limits. The owner can revoke the policy and withdraw the remaining tokens.

The Anchor program is implemented in [programs/mandatepay/src/lib.rs](programs/mandatepay/src/lib.rs). It builds and passes local policy and token-transfer tests. It has not been deployed to devnet. Program ID: `J9HdimPnLihh77kyJcvFVWvRrCVPuaB3wHaovCZoVccw`; the corresponding deploy keypair stays ignored locally.

## Build next

Follow [docs/build-now.md](docs/build-now.md) in WSL. Use `anchor build`, `cargo test -p mandatepay --lib`, and `anchor test --validator legacy` to reproduce the checks before devnet deployment. See [STATUS.md](STATUS.md) for the remaining work.

## Hackathon record

The public repository was created on **Nov 28, 2026**, during the Dev3Pack Global Hackathon. See [planning.md](planning.md).

## License

MIT. See [LICENSE](LICENSE).
