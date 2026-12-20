# Sample report — Duplicate & Silent-Failure Check (anonymized, from public demo)

**Flow tested:** inbound WhatsApp message → Arabic intent classification → reply or human handoff → CRM record write
**Scope:** sandbox copy and test data only; outputs disabled or redirected to test destinations under a written sign-off; no production access. This sample comes from our public demo, not client data.
**Paid-check method agreed in intake:** one duplicate event with one ID + one named step deliberately forced to fail + one agreed edge case.
**Result in this sample:** the public logic checks pass **6/6**, but forcing the CRM-write step to fail produced a documented **FAIL** below; we do not claim an overall pass.
**Evidence in this folder:** `evidence.json`, `test-output.txt`, `fault-injection.mjs`, `fault-injection-evidence.json`
**Identifiers:** masked number `9665XXXXXXXX`; test message IDs `wamid.test.*`.

## Three risks ranked by impact, results, and acceptance criteria

| # | Silent risk | Test performed | Result with re-runnable evidence | Acceptance criterion for your flow |
|---|---|---|---|---|
| 1 | Webhook delivered twice → duplicate reply or duplicate CRM lead | Sent the same `wamid.test.1` event twice | **PASS** — one reply and one CRM record; second delivery = `duplicate_ignored` | Duplicate event = one CRM effect and one client reply |
| 2 | CRM-write step fails silently and the client is lost with no alert | Forced the named step “CRM record write after reply generation” to fail for `wamid.test.failure`, then redelivered the same event | **FAIL** — reply was generated, but successful CRM writes = **0**, alerts = **0**, retry/follow-up records = **0**, and redelivery became `duplicate_ignored`; documented effect: silent loss because the ID was marked processed before the write succeeded | Every named-step failure creates an alert and a follow-up/retryable record; after the step is fixed, redelivery completes exactly once |
| 3 | Status events (delivered/read) trigger a reply by mistake | Passed a status-only Meta-format payload for `wamid.test.1` | **PASS** — no action at all (`[]`) | Status events create no reply and no lead record |

Fault-injection evidence: `fault-injection.mjs` and `fault-injection-evidence.json` in the public-proof folder; re-run with `node fault-injection.mjs`.

## Public-demo observations outside the three paid-check tests

These are not part of the paid check unless agreed as the edge case or as additional written scope:

- Arabic complaint/human request → `human_handoff=true` and human handoff, no sales reply.
- Message outside the 24-hour service window → `template_required`, `replyText=null`, no free-form reply.
- Cost guard: `ok` at 699, `warn` at 700, `critical` at 900 of a 1000 allowance.
- Per-message log: masked sender, intent, and time.

## Priced repair plan in this sample (why the diagnosis is not a dead-end fee)

The 49 USDT is a first payment credited in full toward repair, not an extra fee on top of it. Every FAIL and PARTIAL in a paid report carries a fixed-price plan like this sample quote (PARTIAL = some acceptance sub-criteria met, some not; treated exactly as FAIL for plan, cap, and guarantee until it becomes a full PASS); price and credit are locked for 30 calendar days from report delivery, with no open-ended hourly billing.

| FAIL | Exact change | Fixed price | Time | Result guarantee |
|---|---|---|---|---|
| #2 CRM-write silent loss | Mark the event processed only after the CRM write succeeds (claimed → processed states); on write failure create an alert plus a retry/follow-up record; redelivery then completes exactly once | **149 USDT gross, 100 USDT net** after the 49 credit (sample quote; in-scope repair total is capped at 249 gross / 200 net) | 3 business days from complete access and data | Re-run the same three tests: #2 must become a full PASS and #1/#3 must stay PASS on the same sandbox inputs |

- **Staged repair payment:** 50% of the net price at repair start, 50% only after pass evidence.
- **If the guarantee is missed** within the plan deadline (maximum 5 business days from complete access and data) after at most two correction rounds, the agency may cancel the repair and receive back everything paid toward it, including the 49 credit value, initiated within two business days in the agency's city of becoming due with the transaction hash sent the same day; the report remains the agency's property.
- **Cap guarantee:** if an in-scope FAIL cannot be quoted within the 249 USDT gross cap, the 49 is refunded in full and the agency keeps the report. Exceptions never cancel the refund right and may be invoked only when all objective criteria are met: (a) one of four named causes only — a Meta/third-party approval documented in writing as rejected or still pending 5 business days after a complete submission; access/a credential named in intake not provided within 5 business days of a written request; an item outside the one workflow and three tests named in intake; or a platform outage documented on the provider's status page that prevents sandbox runs. (b) The burden of proof is ours, with evidence attached to the report, written notice to the agency within one business day of discovery, and at least one documented in-scope workaround attempt. (c) A 5-business-day cure period for the agency, pausing the clock. If the cause remains, the agency chooses: a full 49 refund keeping the report, or a revised written quote; a price above the cap is never imposed on it.
- **Independent value:** if the agency does not order repair, it owns the report and acceptance tests and may implement internally or elsewhere without paying for diagnosis again. The guarantee covers the three agreed sandbox tests only, not production or Meta behaviour, and creates no continuing obligation after repair acceptance.

## Delivery acceptance criteria

The check is delivered and accepted only when every item below is met, checked item by item:

1. One-page A4 PDF report + text copy, containing the workflow, method, three risks ranked by impact, each test result as **PASS/PARTIAL/FAIL** by objective class: PASS all sub-criteria, PARTIAL some, FAIL none or silent loss with re-runnable evidence (test input and steps), a written acceptance test for each risk, and a fixed-price repair plan with duration for every FAIL and PARTIAL within the 249 USDT gross cap.
2. Only the intake-agreed tests are run: duplicate event + deliberately failed step + one edge case.
3. No production effect, with the written sandbox sign-off attached, documenting disabled outputs before the first run.
4. Delivery before the end of the second business day in the agency's city after the clock starts. The clock starts only when all three are present: confirmed receipt of 49 USDT on the agreed network + complete intake + sandbox sign-off from both sides. Agency delay in intake, sign-off, or a blocking reply pauses the clock and is documented.
5. If an acceptance item is missing, it is completed within one business day at no extra charge; if completion is impossible, the refund terms below apply.

Acceptance means the check was executed and delivered as agreed, not that the workflow is defect-free. Any fourth risk found is noted without an obligation to run an additional check.

## Price, refund, and credit

- **Price and payment:** 49 USDT upfront on the network agreed in writing before payment; no work before on-chain receipt is confirmed.
- **Before the clock starts:** full 49 USDT refund on request, no questions.
- **After the clock starts and before delivery:** if the agency cancels, half is refunded (**24.5 USDT**) and completed work is summarized in writing.
- **Deadline missed because of us:** the agency chooses either one additional business day or a full refund.
- **Report incomplete against acceptance criteria:** full refund if not completed within one business day.
- **Refund deadline and method:** the refund is initiated within two business days in the agency's city of becoming due or of the agency's request, whichever is documented first, and the transaction hash is sent to the agency the same day. Same currency and network as originally agreed, to an address the agency specifies in writing and confirms a second time before sending; network fees are ours and are not deducted. A documented broadcast with its hash meets the deadline even if network confirmations lag; if the agency delays specifying the address, the deadline pauses until it arrives, documented in writing.
- **No refund** merely because the result is “the workflow is sound” or “we already knew these risks”; the product is the documented check, not a guaranteed discovery.
- **Implementation credit and cap:** the full 49 USDT is credited toward repair of in-scope FAIL and PARTIAL results **for the same workflow** if agreed in writing and started within **30 calendar days of report delivery**; that repair is fixed-price and capped at **249 USDT gross (200 net maximum)**. If it cannot be quoted within the cap, the 49 is refunded in full under the cap guarantee above. After 30 days there is no credit or price lock and neither side is obliged to proceed.

## What this sample honestly does not prove

It is a logic simulation on test data, not a live connection to a production WhatsApp number, not a load test, not a security audit, and not a guarantee that any client workflow is free of defects outside the three agreed tests.

— JisrFlow support
