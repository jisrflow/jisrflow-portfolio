# Lead SLA Escalator — no lead sits uncontacted in silence

A small, tested decision core for the most expensive silent failure in
agency lead handling: a new lead arrives (WhatsApp, form, CRM), nobody
replies, and nobody notices until the client asks why.

`evaluateLead(lead, now)` returns exactly one action:

- `wait` — SLA (default 15 min to first human reply) not yet breached
- `escalate` level 1 / level 2 — breached and still ignored, with an
  idempotency key (`leadId:sla-level-N`) so duplicate webhooks, retries,
  or overlapping cron runs never send the same escalation twice
- `already_escalated` — that level was sent; stop nagging, a human owns it
- `deferred_quiet_hours` — breached at night: deferred to the next allowed
  hour with an explicit `sendAt`, never silently dropped
- `contacted` — a human replied, flagged on-time or late with reply minutes
- `resolved` — closed leads never escalate

Run the proof: `node test.mjs` → 10 checks, including duplicate-run
idempotency, late-reply flagging, and quiet-hours deferral (see
`evidence.txt` from the actual run).

## Honest limits

This is the decision logic only — no WhatsApp/CRM sending is included or
claimed. In a real workflow it sits between your lead source (n8n/Make)
and your alert channel; the sending, assignment, and business-hours
calendar are wired to the client's own accounts.

Built by JisrFlow. The same duplicate/silent-failure thinking powers our
[Duplicate & Silent-Failure Check](https://github.com/jisrflow/jisrflow-portfolio/tree/main/04-duplicate-silent-failure-check):
one workflow, three tests, one-page report — 49 USDT in escrow, credited
in full toward the fix.
