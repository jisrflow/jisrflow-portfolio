# Demo 04 — Duplicate & Silent-Failure Check (public proof)

**What this is:** a runnable, anonymized sample of the exact check JisrFlow sells as
*Duplicate & Silent-Failure Check — one workflow* (49 USDT), run on our own public
simulation with test data only. No Client data (the Client is the one named agency/decision-maker in intake), no production access, no network calls.

**Flow tested:** inbound WhatsApp message (Meta webhook format) → Arabic intent
classification → reply or human handoff → CRM record write.

**Paid-check method:** duplicate event with one ID + one named step deliberately
forced to fail + one agreed edge case. In this demo the six logic checks pass,
but forcing the CRM-write step to fail produces a documented **FAIL**: no alert,
no retry record, and redelivery is ignored. That defect is the finding, not a pass.

## Re-run it yourself (30 seconds)

```bash
node test.mjs            # -> ALL 6 CHECKS PASSED (logic checks only)
node fault-injection.mjs # -> JSON evidence; verdict FAIL (silent-loss risk confirmed)
node run-evidence.mjs    # -> full anonymized JSON evidence (evidence.json)
```

## Files

- `logic.mjs` — the workflow logic under test (deduplication by message ID, status-event
  filtering, Arabic intent rules, human handoff, 24-hour window rule, cost guard).
- `test.mjs` — six automated logic checks with assertions.
- `fault-injection.mjs` + `fault-injection-evidence.json` — deliberate CRM-write
  failure, documented effect, and FAIL verdict against the acceptance criterion.
- `run-evidence.mjs` + `evidence.json` — step-by-step inputs/outputs, numbers masked.
- `test-output.txt` — captured test run, 2026-12-20.
- `sample-report.md` — sample report with the three ranked risks, PASS/PARTIAL/FAIL results (PARTIAL is treated exactly as FAIL for repair plan, cap, credit, and guarantee until it becomes a full PASS),
  acceptance criteria, delivery terms, refund terms, and implementation credit.
- `isolation-proof.md` — sandbox isolation checklist with verifiable evidence.
- `evidence.svg` — visual summary of the run.

## Honest limits

This proves the **logic** on test data. It is not a live connection to a production
WhatsApp number, not a load/stress test, not a security audit, and not a guarantee that
the Client flow is defect-free. A paid check runs the same method on one of
your flows, on a sandbox copy with outputs disabled and a written sign-off before any run.

## Contract safeguards in the paid check
The paid agreement is self-contained: binding annexes specify the three tests and PASS/PARTIAL/FAIL classes, report contents, item-by-item acceptance criteria, a 3-business-day objection/cure/rerun process, and a confidential identity-and-payment schedule. One hash-manifested package is delivered before payment. JisrFlow support is a trade/brand identity anchored at GitHub `jisrflow`, not represented as a registered company unless registration details are in the confidential schedule. Payment is protected—escrow/platform milestone 49 USDT or direct 24.5 + 24.5 after acceptance, never a required full direct prepayment—and the wallet is bound to the invoice/agreement hash and confirmed through a second brand channel.
