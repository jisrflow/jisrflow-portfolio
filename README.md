# JisrFlow — دعم JisrFlow

**Broken automation? We bridge it back to flow.**
**أتمتة معطّلة؟ نعيدها إلى التدفق.**

JisrFlow Support is an independent automation-rescue practice (not represented as a registered company), working AI-assisted with personal responsibility for review, testing, and delivery, in Arabic and English. We diagnose and repair n8n / Make / Zapier / API workflows, WhatsApp booking and reminder systems, and CRM lead sync — with duplicate protection and failure alerts instead of silent drops.

دعم JisrFlow ممارسة مستقلة لإنقاذ الأتمتة، تعمل بمساعدة الذكاء الاصطناعي وبمسؤولية شخصية عن المراجعة والاختبار والتسليم، بالعربية والإنجليزية. نشخّص ونصلح تدفقات n8n وMake وZapier وأنظمة واتساب للحجوزات والتذكير ومزامنة CRM، بحماية من التكرار وتنبيهات فشل بدل الفقد الصامت.

## One offer, one price — عرض واحد وسعر واحد

- **Duplicate & Silent-Failure Check — 49 USDT, one-time.** One workflow, three tests on test data with outputs disabled, one-page report with rerunnable evidence in two of your working days after inputs are complete.
- **Repair of the checked workflow — 249 USDT total cap, including the 49** (the check fee is credited in full; net after credit ≤ 200), fixed-price plan in the report, same workflow and tests, within 30 days.
- Payment sits in **Kleros escrow on Arbitrum** and reaches us only on explicit written acceptance; silence is not acceptance. Full agreement and one hash-manifested package before any funding — if anything is missing or unconvincing, you pay nothing.
- One-time scoped work only — no retainer, no open-ended hourly billing.

**[Start here — the one purchase page / صفحة الشراء الواحدة](START-HERE.md)**

## Proof of work (demos, no client data)

Start with the interactive simulation: **[Break the Flow — اكسر التدفق](https://jisrflow.github.io/jisrflow-portfolio/break-the-flow/)** — inject duplicate deliveries and a silent failure yourself, with and without a guard, entirely in your browser (no signup, no data upload).

ابدأ بالمحاكاة التفاعلية: **[اكسر التدفق](https://jisrflow.github.io/jisrflow-portfolio/break-the-flow/)** — احقن التكرار والفشل الصامت بنفسك، بلا حارس ثم بالحارس، في متصفحك بالكامل (بلا تسجيل ولا رفع بيانات).

Each demo ships the broken workflow, the fixed workflow, the logic, and passing tests:

1. `01-whatsapp-booking-reminders-fixed` — deduplication, timezone-correct 24h/2h reminders, failure alerts.
2. `02-crm-lead-sync-retry-deadletter` — validation, idempotent upsert, exponential-backoff retries, dead-letter queue.
3. `03-arabic-whatsapp-faq-human-handoff` — Arabic normalization, approved answers only, unknown questions routed to a human instead of guessed.
4. [`04-duplicate-silent-failure-check`](04-duplicate-silent-failure-check/README.md) — public proof of the paid one-workflow check: anonymized sample report, step-by-step evidence, isolation checklist, seven passing logic checks (including in-flight duplicate claim), and a documented FAIL when the CRM-write step is forced to fail.
5. [`05-lead-sla-escalator`](05-lead-sla-escalator/README.md) — no lead sits uncontacted in silence: SLA breach escalation with idempotency keys so duplicate runs never nag twice, quiet-hours deferral with an explicit send time, and late-reply flagging; ten passing checks with run evidence.

## Working rules

- Test data only for the check; sandbox copy with outputs disabled; no production secrets.
- Least-privilege collaborator access only for any repair; never master passwords; backup before change; access revoked at handover.
- Fixed scope, test/report specifications, acceptance criteria, and objection process agreed in writing before work starts.
- AI assistance is disclosed; a named human is accountable for every delivery.

## Channels — القنوات

- **Start here / ابدأ من هنا:** [One purchase page — صفحة الشراء الواحدة](https://github.com/jisrflow/jisrflow-portfolio/blob/main/START-HERE.md)
- **Proof / الإثبات:** [Demo 04 — Duplicate & Silent-Failure Check](https://github.com/jisrflow/jisrflow-portfolio/tree/main/04-duplicate-silent-failure-check)
- **Portfolio:** [github.com/jisrflow/jisrflow-portfolio](https://github.com/jisrflow/jisrflow-portfolio)
- **Email:** [hust1331t@gmail.com](mailto:hust1331t@gmail.com)
- **Facebook:** [facebook.com/jisrflow](https://www.facebook.com/jisrflow/)
- **YouTube:** [youtube.com/@jisrflow](https://www.youtube.com/@jisrflow)
- **dev.to:** [dev.to/jisrflow](https://dev.to/jisrflow)
- **Hashnode:** [hashnode.com/@jisrflow](https://hashnode.com/@jisrflow)
- **n8n Community:** [community.n8n.io/u/jisrflow](https://community.n8n.io/u/jisrflow)
- **Reddit:** [reddit.com/user/jisrflow](https://www.reddit.com/user/jisrflow)
