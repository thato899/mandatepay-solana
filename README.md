# MandatePay

**A Solana spending mandate prototype for bounded AI-agent payments.**

The owner creates an on-chain policy for one agent, token mint, and recipient. The agent may pay from a program-controlled SPL token vault only while the policy is active and within its per-payment and total spending limits. The owner can revoke the policy and withdraw the remaining tokens.

The Anchor program is implemented in [programs/mandatepay/src/lib.rs](programs/mandatepay/src/lib.rs). It has been formatted but is not yet build-verified or deployed. The program ID in source and Anchor.toml is a placeholder until `anchor keys sync` uses the local ignored deploy keypair.

## Build next

Follow [docs/build-now.md](docs/build-now.md) in WSL. Run `anchor keys sync`, `anchor build`, and focused local validator tests before devnet deployment. See [STATUS.md](STATUS.md) for the remaining work.

## Hackathon record

The public repository was created on **Nov 28, 2026**, during the Dev3Pack Global Hackathon. See [planning.md](planning.md).

## License

MIT. See [LICENSE](LICENSE).
