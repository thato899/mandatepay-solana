# Build MandatePay in WSL

The program lives in `programs/mandatepay/src/lib.rs`. It uses Anchor 1.1.2 and the legacy SPL Token program. Its configured program ID is `J9HdimPnLihh77kyJcvFVWvRrCVPuaB3wHaovCZoVccw`; the matching deploy keypair remains ignored at `target/deploy/mandatepay-keypair.json`.

From `~/src/mandatepay-solana`:

```bash
git switch main
git pull --ff-only
yarn install --frozen-lockfile
anchor build
cargo test -p mandatepay --lib
anchor test --validator legacy
yarn build
```

Anchor's default Surfpool validator did not start in this WSL session, so use `--validator legacy`. The local integration suite covers the policy and token transfer path. `yarn dev` starts the dashboard at `http://localhost:5173`.

The owner transfers devnet test tokens to the program's PDA vault after creating the policy. The configured agent signs a payment. The owner may revoke and withdraw remaining tokens. See [demo.md](demo.md) for devnet deployment, wallet setup, and the short demo flow. Do not commit either local wallet or deploy keypair.
