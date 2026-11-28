# Status

**Updated:** 2026-11-28 (Africa/Johannesburg)
**Stage:** Devnet program and CLI end-to-end flow verified; submission pending

## Verified

- Public repository created during the Dev3Pack event on Nov 28, 2026.
- WSL toolchain: Rust 1.100.1, Solana CLI 3.1.10, Anchor CLI 1.1.2, Node 24.10.0, Yarn 1.22.22.
- Anchor program ID configured as `J9HdimPnLihh77kyJcvFVWvRrCVPuaB3wHaovCZoVccw`. Deploy keypair and local wallet remain ignored and private.
- `anchor build` succeeded in WSL. Rust unit tests passed (5 tests).
- `anchor test --validator legacy` passed in WSL (4 integration tests): create/fund vault, wrong signer/mint/recipient, payment cap, successful transfer, cumulative budget, expiry, revocation/withdrawal, and unchanged spend after rejections. PR #6 merged.
- Dashboard source on PR branch supports wallet connection, disposable test mint creation, policy creation and inspection, vault funding, payment, and revocation. `yarn build` succeeded; Chrome local preview rendered without console errors. A real wallet transaction has not yet been verified.

## Remaining

- Devnet wallet received 10 free test SOL via the faucet. The program deployed successfully and `solana program show --url devnet` confirmed it at slot 527308401.
- `scripts/devnet-demo.ts` passed a real devnet flow: mint, policy, fund 30, pay 10, reject 11 over cap, revoke, and return 20. See [transaction evidence](docs/devnet-evidence.md).
- The dashboard still needs a real browser wallet transaction; CLI end-to-end is verified.
- Record a short genuine demo video. Upload the logo and banner, add links, and submit the Dev3Pack project entry. No video or final submission is yet claimed.

See [docs/demo.md](docs/demo.md) for the exact deployment and recording sequence.
