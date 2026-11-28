# MandatePay demo voice-over — 2 minutes 40 seconds

Narration pace: about 125–135 words per minute. Keep the recording silent. Hold each shot until its time marker and avoid entering any seed phrase or private key. The dashboard's test token and fiat calculator are separate: FX values are indicative, not a conversion executed on-chain.

| Time | Screen action | Narration |
| --- | --- | --- |
| 0:00–0:18 | Open the live MandatePay dashboard at https://mandatepay-solana.vercel.app/. Hold on the heading and program status. | “This is MandatePay, a Solana devnet prototype for controlled agent payments. A business administrator defines the rules once, funds a token vault, and can stop the mandate. The program checks every payment against those rules.” |
| 0:18–0:38 | Scroll to the currency converter. Select USD to ZAR, then ZAR to GBP. Show the rate date. | “Teams can compare budgets across seventeen currencies, including dollars, rand, yuan, euros and pounds. The calculator fetches published reference rates and shows their date. It is an estimate only. The Solana transfer remains in the selected token; this demo does not exchange fiat.” |
| 0:38–1:04 | Scroll through test token and admin limits. Focus on agent, recipient, cap, budget and expiry; change cap/budget inputs to preview. Do not submit a transaction without a connected wallet. | “The admin creates a disposable test token or chooses an existing devnet SPL mint. They name one agent signer and one approved recipient, then set a maximum per payment, a total budget and an expiry. The dashboard previews the limits before the admin signs a new policy.” |
| 1:04–1:28 | Show the monitor, agent payment and revoke sections of the dashboard. | “The administrator funds the policy vault and can inspect the remaining budget. An authorized agent requests a payment, but cannot choose another recipient or exceed the cap. The admin can revoke the policy and withdraw the unused balance. Existing payments remain recorded.” |
| 1:28–1:56 | Open GitHub `programs/mandatepay/src/lib.rs`. Show `initialize_policy`, `pay`, `authorized_spend` and `revoke_and_withdraw` in sequence. | “Here is the Anchor program. Initialize stores the owner, agent, recipient, mint and limits in a policy account. Pay verifies the signer, recipient, mint, time and spending limits. A checked SPL token transfer moves funds from the vault, and cumulative spending updates only after that transfer succeeds. Revoke returns the remaining tokens.” |
| 1:56–2:24 | Open `docs/devnet-evidence.md`. Show the four linked transaction rows, then the rejected 11-token attempt description. Optionally open the payment transaction in Solana Explorer with devnet selected. | “The devnet evidence shows the actual flow: a policy was created, thirty disposable test tokens funded the vault, and ten reached the recipient. An eleven-token request exceeded the per-payment cap and was rejected, leaving spending unchanged. Revocation returned the remaining twenty test tokens to the administrator.” |
| 2:24–2:40 | Return to the dashboard heading, then show the public repository and program link in the footer. | “The program and source are public. MandatePay currently uses a designated agent signer and devnet test tokens. The browser dashboard is available for inspection; this recording uses the independently verified CLI transactions as payment evidence.” |

## Production notes

- Maximum Dev3Pack video length: three minutes. Target a final duration around 2:40.
- Do not describe the browser payment flow as tested unless a real browser wallet transaction is confirmed.
- Do not call the test token USDC or imply that the FX calculator sends local fiat.
- For AI narration, export one clean audio track from a voice service. Add it to an editor and align each paragraph with the matching shot. Fade in and out gently; do not add background music over transaction proof.
- Suggested title: **MandatePay — bounded agent payments on Solana devnet**.
