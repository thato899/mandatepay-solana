# Devnet evidence — 28 November 2026

Program: [`J9HdimPnLihh77kyJcvFVWvRrCVPuaB3wHaovCZoVccw`](https://explorer.solana.com/address/J9HdimPnLihh77kyJcvFVWvRrCVPuaB3wHaovCZoVccw?cluster=devnet). `solana program show --url devnet` confirmed the upgradeable program at slot `527308401`, with authority `5fVQa9aDJXMMhdYTGXYdBdrRh1gowsuxuwiEexMKeiWZ`.

The disposable test mint was `ESwikZp7YHuFc4r5i56oFPNY5i3u6C7e8hoYppZsv4Ju`. Policy `NFSs2jRWUEdBTkcGjRBr1GqFpAapRvVgo2hwgerkFEK` owned vault `3vk48omzfaqsQSizuzEigREaCaBBE36GncfaWACug6Ux`.

| Step | Devnet transaction |
| --- | --- |
| Create policy | [vTopGCYXoPWiAHmXgiPv5PwctnsQyWsguvDT2fiprSbP55cwWGjY811wWqeYh4ZJd2obht4eWPxkWEySk9cJKwo](https://explorer.solana.com/tx/vTopGCYXoPWiAHmXgiPv5PwctnsQyWsguvDT2fiprSbP55cwWGjY811wWqeYh4ZJd2obht4eWPxkWEySk9cJKwo?cluster=devnet) |
| Fund vault with 30 test tokens | [2jJ5nxgcukSzjyKAxHnn8imLKa1efUwZapA4ug9GufCo2wmijzzuQnXTZDGvB5k67mvhur1szgtuN4CRm1fX9U2g](https://explorer.solana.com/tx/2jJ5nxgcukSzjyKAxHnn8imLKa1efUwZapA4ug9GufCo2wmijzzuQnXTZDGvB5k67mvhur1szgtuN4CRm1fX9U2g?cluster=devnet) |
| Pay 10 test tokens | [eYEnVxWbJ6rnNyBdi1szbJP3HXYLByMe74CCkAHzAbqdSKebKeNMSAZWXCeoBCQGcgqvUWg8R7dz3YeHVZ2Q6MX](https://explorer.solana.com/tx/eYEnVxWbJ6rnNyBdi1szbJP3HXYLByMe74CCkAHzAbqdSKebKeNMSAZWXCeoBCQGcgqvUWg8R7dz3YeHVZ2Q6MX?cluster=devnet) |
| Revoke and withdraw 20 | [5NF2phsDjgBC7bhbxFvbriWRWq8XEYm8hVqrS9zpXWyfRYxWCzsj3mtyeUvnLPcE1TfThjCzFDHfcvfDzL18HHf1](https://explorer.solana.com/tx/5NF2phsDjgBC7bhbxFvbriWRWq8XEYm8hVqrS9zpXWyfRYxWCzsj3mtyeUvnLPcE1TfThjCzFDHfcvfDzL18HHf1?cluster=devnet) |

The script also attempted an 11-token payment above the per-payment cap. It rejected the request; policy spent remained 10, the vault retained 20, then revocation returned those 20 to the owner. A failed simulation has no successful transaction signature. Run the reproducible flow using:

```bash
ANCHOR_PROVIDER_URL=https://api.devnet.solana.com \
ANCHOR_WALLET="$HOME/.config/solana/id.json" \
node --import tsx scripts/devnet-demo.ts
```

This is a CLI end-to-end test. The browser dashboard was built and previewed locally; a real browser wallet transaction remains to be verified.
