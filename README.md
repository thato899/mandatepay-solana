# MandatePay

**A Solana-based spending mandate prototype for bounded AI-agent payments.**

MandatePay is a Dev3Pack hackathon project concept. A user defines a spending policy; an AI agent can request a payment, while the Solana program is intended to enforce the policy on-chain. The program, frontend, and demo have not been implemented or deployed yet.

## Intended MVP
- Owner defines an agent, recipient, token mint, per-payment limit, total budget, expiry, and revocation control.
- Agent requests a payment.
- The Solana program validates the request and transfers only when all policy checks pass.
- The demo shows one allowed payment and rejected requests for invalid policy conditions.

## Current state

See [STATUS.md](STATUS.md) for what is complete and what remains. Development setup for Windows 11 + WSL is in [docs/development-setup.md](docs/development-setup.md). The proposed flow and trust boundary are in [docs/architecture.md](docs/architecture.md).

## Hackathon record

The public repository was created on **Nov 28, 2026**, during the Dev3Pack Global Hackathon (Nov 27–Dec 1, 2026). The event requires an open-source project. The dashboard allows projects started earlier if at least one feature is added during the event. See [planning.md](planning.md).

## License

MIT. See [LICENSE](LICENSE).
