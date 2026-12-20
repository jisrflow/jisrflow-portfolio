# Demo 04 — Duplicate & Silent-Failure Check (public proof)

**What this is:** a runnable, anonymized sample of the exact check JisrFlow sells as
*Duplicate & Silent-Failure Check — one workflow* (49 USDT), run on our own public
simulation with test data only. No client data, no production access, no network calls.

**Flow tested:** inbound WhatsApp message (Meta webhook format) → Arabic intent
classification → reply or human handoff → CRM log.

## Re-run it yourself (30 seconds)

```bash
node test.mjs          # -> ALL 6 CHECKS PASSED
node run-evidence.mjs  # -> full anonymized JSON evidence (evidence.json)
```

## Files

- `logic.mjs` — the workflow logic under test (deduplication by message ID, status-event
  filtering, Arabic intent rules, human handoff, 24-hour window rule, cost guard).
- `test.mjs` — six automated checks with assertions.
- `run-evidence.mjs` + `evidence.json` — step-by-step inputs/outputs, numbers masked.
- `test-output.txt` — captured test run, 2026-12-20.
- `sample-report.md` — the one-page report format a client receives, filled from this run.
- `isolation-proof.md` — sandbox isolation checklist with verifiable evidence.
- `evidence.svg` — visual summary of the run.

## Honest limits

This proves the **logic** on test data. It is not a live connection to a production
WhatsApp number, not a load/stress test, not a security audit, and not a guarantee that
any specific client flow is defect-free. A paid check runs the same method on one of
your flows, on a sandbox copy with outputs disabled and a written sign-off before any run.
