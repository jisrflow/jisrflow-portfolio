# JisrFlow

**Broken automation? We bridge it back to flow.**

JisrFlow is an automation rescue and systems practice, working AI-assisted with personal responsibility for review, testing, and delivery. We specialize in diagnosing, repairing, and completing n8n / Make / Zapier workflows, WhatsApp booking and reminder systems, and CRM lead sync — with duplicate protection, failure alerts instead of silent drops, and a written runbook for every fix.

## Services

- **Audit** — root-cause report and fixed-price repair plan for a broken workflow.
- **Fix** — one workflow, one fault: repaired, hardened with error handling and alerts, tested against failing executions.
- **Finish** — complete a partially built automation to a written acceptance checklist.
- **Takeover** — inventory, documentation, hardening, and monthly monitoring of inherited automations.

## Proof of work (demos, no client data)

Each demo ships the broken workflow, the fixed workflow (importable into n8n), the logic, and passing tests:

1. `01-whatsapp-booking-reminders-fixed` — deduplication, timezone-correct 24h/2h reminders, failure alerts.
2. `02-crm-lead-sync-retry-deadletter` — validation, idempotent upsert, exponential-backoff retries, dead-letter queue.
3. `03-arabic-whatsapp-faq-human-handoff` — Arabic normalization, approved answers only, unknown questions routed to a human instead of guessed.
4. `04-duplicate-silent-failure-check` — public proof of the paid one-workflow check: anonymized sample report, step-by-step evidence, isolation checklist, seven passing logic checks (including in-flight duplicate claim), and a documented FAIL when the CRM-write step is forced to fail.

## Working rules

- Least-privilege collaborator access only; never master passwords.
- Backup before any change; test environment first; access revoked at handover.
- Fixed scope, test/report specifications, acceptance criteria, and objection process agreed in writing before work starts.
- Protected payment for the one-workflow check: Default payment is Kleros Escrow V2 on Arbitrum at 49 USDT (no platform fee; each party pays its Arbitrum gas, and a dispute may require an arbitration deposit estimated at about 0.015 ETH / roughly 23 USDT on 2026-12-20, variable, re-disclosed before any dispute deposit and refunded to the winner under Kleros rules). Vaultion BEP20 is an alternative only at the Client's explicit written request after full disclosure: 50 escrowed + 2 non-refundable Vaultion platform fee (52 total plus gas), Seychelles operator, unlicensed, no published third-party audit, dispute reviewer is a Vaultion employee, and the deal description is published on IPFS so it stays generic. Direct 24.5 + 24.5 is for returning Clients only (a prior accepted and paid engagement), never first-time Clients. No acceptance by silence on any route: escrow release / second instalment only on explicit written acceptance, settlement, or the escrow forum's ruling, and if no deliverable is delivered A is refunded in full, including a direct first instalment. Wallet details are bound to the invoice and confirmed through a second brand channel. Gross confidentiality breach/wilful misconduct are outside the liability cap; Kleros decides the 49 USDT escrow only (other claims to court), its arbitration fee is disclosed pre-funding with the Client deposit capped at 25 USDT equivalent and JisrFlow bearing any excess; the two-day clock has a dated operational plan and JisrFlow being busy never pauses it.
- AI assistance is disclosed; a named human is accountable for every delivery.
