# Build the Solana MVP

The on-chain program is in `programs/mandatepay/src/lib.rs`. It uses Anchor 1.1.2 and the legacy SPL Token program. The checked-in program ID is a placeholder; the private deploy keypair stays in ignored `target/deploy/mandatepay-keypair.json`.

In WSL, from `~/src/mandatepay-solana`:

```bash
git fetch origin
git checkout feat/anchor-mvp
# The previous generated scaffold is untracked. Keep the keypair; remove only
# its duplicate source/config files before checkout if Git reports conflicts.
anchor keys sync
anchor build
```

If checkout complains about untracked paths, first copy the scaffold keypair somewhere private, then remove only the untracked `Anchor.toml`, `Cargo.toml`, `programs/`, `rust-toolchain.toml`, and duplicate `mandatepay/` directory, then retry checkout. Do not delete `target/deploy/mandatepay-keypair.json`. `anchor keys sync` updates both `Anchor.toml` and `declare_id!` to match that keypair; commit those two updated text files. Never commit the keypair or a seed phrase.

For a local validator, use `solana-test-validator` in a second terminal, then `anchor test --skip-local-validator`. For devnet, set the cluster to Devnet in `Anchor.toml`, run `solana config set --url devnet`, and deploy only after local validation. No mainnet funds are needed.

The vault is a PDA token account. The owner transfers test tokens to the vault after `initialize_policy`; an authorized agent calls `pay`; the owner calls `revoke_and_withdraw` to recover remaining tokens. The recipient is a wallet address and the destination is its token account for the configured mint. A revoked policy cannot be reused.

