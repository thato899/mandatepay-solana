# Build the Solana MVP

The on-chain program is in `programs/mandatepay/src/lib.rs`. It uses Anchor 1.1.2 and the legacy SPL Token program. The checked-in program ID is a placeholder; the private deploy keypair stays in ignored `target/deploy/mandatepay-keypair.json`.

In WSL, from `~/src/mandatepay-solana`:

```bash
git fetch origin
git stash push -u -m "generated Anchor scaffold"
git checkout feat/anchor-mvp
anchor keys sync
anchor build
```

The stash preserves the generated scaffold and clears its untracked paths for checkout. The ignored `target/deploy/mandatepay-keypair.json` stays in place. `anchor keys sync` updates both `Anchor.toml` and `declare_id!` to match that keypair; commit those two updated text files. Never commit the keypair or a seed phrase.

Install JavaScript test dependencies with `yarn install --frozen-lockfile`, then run `anchor test --validator legacy`. Anchor 1.1.2 defaults to Surfpool, which failed to start in this WSL session; the legacy Solana validator passed the integration suite. If the local test wallet is missing, create one privately with `solana-keygen new --no-bip39-passphrase --silent --outfile ~/.config/solana/id.json`. For devnet, set the cluster to Devnet in `Anchor.toml`, run `solana config set --url devnet`, and deploy only after local validation. No mainnet funds are needed.

The vault is a PDA token account. The owner transfers test tokens to the vault after `initialize_policy`; an authorized agent calls `pay`; the owner calls `revoke_and_withdraw` to recover remaining tokens. The recipient is a wallet address and the destination is its token account for the configured mint. A revoked policy cannot be reused.

