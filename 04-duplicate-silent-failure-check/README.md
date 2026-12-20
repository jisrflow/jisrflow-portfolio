# Demo 04 — Duplicate & Silent-Failure Check (public proof)

> **In 20 seconds:** this is the runnable public proof of JisrFlow's paid check —
> **49 USDT, one workflow, one-time**, repair capped at **249 USDT total including
> the 49**, payment in **Kleros escrow on Arbitrum** released only on explicit
> written acceptance. Below: seven passing logic checks and a documented **FAIL**
> when the CRM-write step is forced to fail. Start at the
> [one purchase page](../START-HERE.md); full terms follow the summary.
>
> **في 20 ثانية:** هذا الإثبات العلني القابل للتشغيل لفحص JisrFlow المدفوع —
> **49 USDT لتدفق واحد مرة واحدة**، وإصلاح بسقف **249 USDT إجمالاً يشمل الـ49**،
> والدفع في **ضمان Kleros على Arbitrum** لا يُفرج عنه إلا بقبول صريح كتابة.
> ابدأ من [صفحة الشراء الواحدة](../START-HERE.md)، والشروط الكاملة بعد الملخص.

**What this is:** a runnable, anonymized sample of the exact check JisrFlow sells as
*Duplicate & Silent-Failure Check — one workflow* (49 USDT), run on our own public
simulation with test data only. No Client data (the Client is the one named agency/decision-maker in intake), no production access, no network calls.

**Flow tested:** inbound WhatsApp message (Meta webhook format) → Arabic intent
classification → reply or human handoff → CRM record write.

**Paid-check method:** duplicate event with one ID during processing (atomic
claim, gate held) and after the final state + one named step deliberately
forced to fail + one agreed edge case. In this demo the seven logic checks pass,
but forcing the CRM-write step to fail produces a documented **FAIL**: no alert,
no retry record, and redelivery is ignored. That defect is the finding, not a pass.

## Try it interactively first

**[Break the Flow — اكسر التدفق](https://jisrflow.github.io/jisrflow-portfolio/break-the-flow/)**: inject the same duplicate and silent-failure faults yourself in your browser, without and with a guard. No signup, no data upload.

## Re-run it yourself (30 seconds)

```bash
node test.mjs            # -> ALL 7 CHECKS PASSED (logic checks only, incl. in-flight duplicate)
node fault-injection.mjs # -> JSON evidence; verdict FAIL (silent-loss risk confirmed)
node run-evidence.mjs    # -> full anonymized JSON evidence (evidence.json)
```

## Files

- `logic.mjs` — the workflow logic under test (deduplication by message ID, status-event
  filtering, Arabic intent rules, human handoff, 24-hour window rule, cost guard).
- `test.mjs` — seven automated logic checks with assertions, including a duplicate arriving while the first delivery is claimed/in-flight behind a held gate.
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
The paid agreement is self-contained: binding annexes specify the three tests and PASS/PARTIAL/FAIL classes, report contents, item-by-item acceptance criteria, a 3-business-day objection/cure/rerun process, and a confidential identity-and-payment schedule. One hash-manifested package is delivered before payment. JisrFlow support is a trade/brand identity anchored at GitHub `jisrflow`, not represented as a registered company unless registration details are in the confidential schedule. Payment is protected: Default payment is Kleros Escrow V2 on Arbitrum at 49 USDT (no platform fee; each party pays its Arbitrum gas, and a dispute may require an arbitration deposit estimated at about 0.015 ETH / roughly 23 USDT on 2026-12-20, variable, re-disclosed before any dispute deposit and refunded to the winner under Kleros rules). Vaultion BEP20 is an alternative only at the Client's explicit written request after full disclosure: 50 escrowed + 2 non-refundable Vaultion platform fee (52 total plus gas), Seychelles operator, unlicensed, no published third-party audit, dispute reviewer is a Vaultion employee, and the deal description is published on IPFS so it stays generic. Direct 24.5 + 24.5 is for returning Clients only (a prior accepted and paid engagement), never first-time Clients. No acceptance by silence on any route: escrow release / second instalment only on explicit written acceptance, settlement, or the escrow forum's ruling, and if no deliverable is delivered A is refunded in full, including a direct first instalment. The wallet is bound to the invoice/agreement hash and confirmed through a second brand channel.

Cold-critic textual fixes (2026-12-20): gross confidentiality breach, wilful misconduct, gross negligence, and fraud are outside the liability cap/exclusion, with disclosure notice within one business day of discovery. Kleros decides only release/refund/split of the 49 USDT escrow; claims outside the escrow, urgent relief, and enforcement challenges remain for the Client-city courts and law, and mediation never delays preserving escrow rights. The Kleros arbitration fee is disclosed before funding (ETH amount, USDT equivalent, date, who deposits, risk of losing it, gas not refunded) and re-disclosed exactly before any dispute deposit; the Client's out-of-pocket deposit is capped at 25 USDT equivalent and JisrFlow bears any excess or consents to refund/non-opposition if it cannot fund the excess. The two-business-day clock carries an operational plan: dated deadline, accountable representative, escalation channel, one reserved project seat, day-one dry run and duplicate/failure tests, day-two edge case/report/review, midpoint update, blocker notice within 4 business hours, and JisrFlow being busy never pauses the clock. Identity schedule and hash-manifested package are completed per Client before payment; no data is invented.
