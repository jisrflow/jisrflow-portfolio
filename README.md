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
4. `04-duplicate-silent-failure-check` — public proof of the paid one-workflow check: anonymized sample report, step-by-step evidence, isolation checklist, six passing logic checks, and a documented FAIL when the CRM-write step is forced to fail.

## Working rules

- Least-privilege collaborator access only; never master passwords.
- Backup before any change; test environment first; access revoked at handover.
- Fixed scope, test/report specifications, acceptance criteria, and objection process agreed in writing before work starts.
- Protected payment for the one-workflow check: escrow/platform milestone or staged direct payment; wallet details bound to the invoice and confirmed through a second brand channel.
- AI assistance is disclosed; a named human is accountable for every delivery.
