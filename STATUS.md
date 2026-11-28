# Status

**Updated:** 2026-11-28 (Africa/Johannesburg)
**Stage:** Solana MVP implementation

## Done

- Public repository created during the Dev3Pack event with MIT license and planning documents.
- WSL tool versions reported by Thato: Rust 1.100.1, Solana CLI 3.1.10, Anchor CLI 1.1.2, Node 24.10.0, Yarn 1.22.22.
- Anchor scaffold generated locally; nested Git removed; root copy compared successfully. Deploy keypair is ignored.
- PR #5 adds an Anchor 1.1.2 workspace, policy account, PDA SPL token vault, guarded payment, owner revocation and remaining-token withdrawal.
- `anchor build` succeeded in WSL and produced `target/deploy/mandatepay.so` and `target/idl/mandatepay.json`.
- `cargo test -p mandatepay --lib` passed: 5 tests, 0 failed. Policy tests cover valid limit, expiry, revocation, zero/cap, budget, and overflow.
- `cargo fmt --all -- --check` and `git diff --check` passed. Program ID `J9HdimPnLihh77kyJcvFVWvRrCVPuaB3wHaovCZoVccw` and `Cargo.lock` are committed on PR #5.

## In progress

- Write and run an end-to-end local token transfer test, then deploy to devnet.

## Not yet done

- The policy unit tests passed, but no on-chain SPL token transfer integration test has run. `anchor test` without a configured integration suite only rebuilt the program.
- No devnet program address or transaction evidence exists.
- No frontend or demo video exists. The project has not been submitted.

## Next actions (deadline first)

1. Add an end-to-end test for initialize, funding, allowed payment, wrong agent/recipient, and owner withdrawal.
2. Deploy to devnet, record program address and transaction links, make a short demo, and submit before the dashboard closes.
