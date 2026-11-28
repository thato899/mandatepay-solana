# Status

**Updated:** 2026-11-28 (Africa/Johannesburg)
**Stage:** Local MVP verified; devnet deployment and hackathon submission pending

## Verified

- Public repository created during the Dev3Pack event on Nov 28, 2026.
- WSL toolchain: Rust 1.100.1, Solana CLI 3.1.10, Anchor CLI 1.1.2, Node 24.10.0, Yarn 1.22.22.
- Anchor program ID configured as `J9HdimPnLihh77kyJcvFVWvRrCVPuaB3wHaovCZoVccw`. Deploy keypair and local wallet remain ignored and private.
- `anchor build` succeeded in WSL. Rust unit tests passed (5 tests).
- `anchor test --validator legacy` passed in WSL (4 integration tests): create/fund vault, wrong signer/mint/recipient, payment cap, successful transfer, cumulative budget, expiry, revocation/withdrawal, and unchanged spend after rejections. PR #6 merged.
- Dashboard source on PR branch supports wallet connection, disposable test mint creation, policy creation and inspection, vault funding, payment, and revocation. `yarn build` succeeded; Chrome local preview rendered without console errors. A real wallet transaction has not yet been verified.

## Remaining

- WSL devnet wallet `5fVQa9aDJXMMhdYTGXYdBdrRh1gowsuxuwiEexMKeiWZ` has 0 SOL. Public RPC CLI airdrops failed; free devnet SOL must be requested by the wallet holder through a faucet.
- Deploy program to devnet and confirm `solana program show`; then test dashboard end to end against the deployed program.
- Record transaction links and a short genuine demo video. Prepare and submit the Dev3Pack project entry before the dashboard deadline. No video or submission is yet claimed.

See [docs/demo.md](docs/demo.md) for the exact deployment and recording sequence.
