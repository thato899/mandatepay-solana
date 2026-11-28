# Devnet deployment and 90-second demo

Use only free devnet SOL and disposable test tokens. Never paste a wallet seed phrase, private key, or deploy keypair into the dashboard or repository.

## Deploy from WSL

From `~/src/mandatepay-solana`:

```bash
git pull --ff-only
yarn install --frozen-lockfile
anchor build
anchor test --validator legacy
solana config set --url devnet
solana address
solana balance
anchor deploy --provider.cluster devnet
solana program show J9HdimPnLihh77kyJcvFVWvRrCVPuaB3wHaovCZoVccw --url devnet
```

The public RPC's CLI airdrop may not work. Request free test SOL for the **public address** printed by `solana address` through an official faucet yourself. Deployment requires enough test SOL for the program account and fees. Do not attempt mainnet. The configured program ID must match the local ignored `target/deploy/mandatepay-keypair.json`; run `anchor keys sync` and rebuild if it differs. Record the deploy signature and `solana program show` output only after successful deployment.

## Dashboard

```bash
yarn dev
```

Open `http://localhost:5173` with a Solana wallet extension configured for **devnet**. That browser wallet also needs free devnet SOL. For a quick single-wallet demo, use the connected wallet's address as both agent and recipient. For delegated signing, set a second wallet as agent and reconnect it before requesting payment. The owner wallet must fund or revoke the policy.

1. Create 100 disposable token units with **Create 100 test tokens**.
2. Set policy ID, agent, recipient, cap 10, budget 20, and 24-hour expiry. Create the policy.
3. Fund the vault with 20 units. Inspect status, vault balance, expiry, and spend.
4. Request payment of 5. Check the confirmation signature and refreshed spend.
5. Request payment of 11; show the rejection and unchanged spend.
6. Reconnect the owner if necessary; revoke and withdraw remaining units. Attempt another payment and show rejection.

Each successful transaction signature can be viewed at `https://explorer.solana.com/tx/<signature>?cluster=devnet`. The dashboard is static and can be deployed using the `dist/` output after `yarn build`; update any public demo URL in the submission after it is live.

## Submission checklist

- Public source: https://github.com/thato899/mandatepay-solana
- Explain that this is a prototype of bounded SPL-token spending by a designated agent; do not claim autonomous off-chain AI or mainnet support.
- Link a genuine demo video and confirmed devnet program address only after they exist.
- State that coding assistance was used and that this repo was created Nov 28, 2026, during the hackathon.
- Verify the Dev3Pack dashboard's current submission window and submit there before its countdown ends.
