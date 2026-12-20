# Sample report — Duplicate & Silent-Failure Check (anonymized, from public demo)

**Flow:** inbound WhatsApp message → Arabic intent classification → reply / human handoff → CRM log
**Scope:** test data only, sandbox copy, outputs disabled, no production access.
**Method:** duplicate event (same ID twice) + deliberately forced failure path + one agreed edge case.
**Run:** 2026-12-20 · **Result: 6/6 checks passed** · Evidence: `evidence.json`, `test-output.txt`
**Identifiers:** all numbers masked (`9665XXXXXXXX`), message IDs are test IDs (`wamid.test.*`).

## Three silent risks, results, acceptance criteria

| # | Silent risk | Test performed | Result (evidence) | Acceptance criterion |
|---|---|---|---|---|
| 1 | Webhook redelivered → duplicate reply / duplicate CRM lead | Same event `wamid.test.1` sent twice | 1 reply + 1 CRM record; 2nd = `duplicate_ignored` | Duplicate event = one record, one reply |
| 2 | Status events (delivered/read) trigger a reply | Status-only payload, real Meta format | No action at all (`[]`) | Status events create no reply, no lead |
| 3 | Complaint / "talk to a human" gets a sales reply | Arabic complaint message | `human_handoff=true`, staff summary path, no sales reply | Complaint reaches staff; no automated sales reply |

## Additional checks in this sample

- **24-hour window:** message older than 24h → `template_required`, `replyText=null` (no free-form reply).
- **Cost guard:** `ok` at 699, `warn` at 700 (70%), `critical` at 900 (90%) of the free allowance.
- **CRM log:** sender (masked), intent, timestamp per message.

## What this sample does not prove

Logic simulation on test data — not a live production WhatsApp connection, not a load
test, not a security audit, not a guarantee of zero defects. Acceptance means the check
was executed and delivered as agreed, with re-runnable evidence for every result above.

— JisrFlow support
