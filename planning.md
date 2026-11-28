# Project plan

## Goal
Demonstrate a user-defined, revocable spending policy for an AI payment agent using a Solana program. The MVP should make the policy visible, allow one payment, and reject a payment that violates a limit.

## Hackathon timeline
The Dev3Pack dashboard lists the global hackathon as **Nov 27–Dec 1, 2026** (Africa/Johannesburg). It permits starting earlier if at least one feature is added during the hackathon. This repository was created on **Nov 28, 2026**, during the event. The dashboard lists the project submission session for **Nov 29, 07:00–09:00 Johannesburg time**; submit before the dashboard countdown reaches zero. Global Demo Day is listed for Dec 1, 15:00–17:00.

## Priorities
1. **P0 — Runnable Solana environment:** install and record compatible Rust, Solana CLI, Anchor CLI, and Node versions; generate the Anchor project.
2. **P0 — Safe on-chain policy:** initialize a policy with owner, agent, recipient, token mint, per-payment cap, total budget, and expiry; support revocation.
3. **P0 — Payment enforcement:** execute an allowed devnet token payment only when signer and policy checks pass; reject expired, revoked, wrong-recipient, over-cap, and over-budget requests.
4. **P0 — Evidence:** add focused tests and a short demo showing an allowed payment and a rejected one; deploy to devnet and record the program address only after successful deployment.
5. **P1 — Usable demo:** add a simple wallet-connected interface to create, inspect, and revoke a policy and request a payment.
6. **P1 — Submission:** publish source, demo video, and accurate project details; disclose tools and build timing truthfully.

## Agile workflow
- Track tasks as GitHub issues with acceptance criteria.
- Work in small increments; update STATUS.md when a milestone changes.
- Use short-lived branches and pull requests, even for solo work, so the decision trail stays reviewable.
- Prioritize one working end-to-end path over optional partner integrations.
