# Isolation proof — sandbox checklist with evidence

How a paid check is isolated, and how you can verify each claim in this demo.

| # | Isolation rule | Evidence you can check |
|---|---|---|
| 1 | Copy, never the original: work runs on an exported/sandbox copy, no production access | This demo is a standalone local simulation; there is no Client account to access |
| 2 | Output inventory written before any run (WhatsApp/email/SMS sends, CRM writes, orders, webhooks, deletes) | Demo outputs are return values only — see `evidence.json`; nothing is sent anywhere |
| 3 | Every output disabled or redirected to a test destination; production credentials removed | `grep -RInE "fetch\(|https?://|process\.env|token|password|secret" logic.mjs test.mjs run-evidence.mjs fault-injection.mjs` → no matches except the header comment in `logic.mjs` stating no network/tokens |
| 4 | Test data only, clearly fake; real data stops the run and is deleted | Masked number `9665XXXXXXXX`, test IDs `wamid.test.*`, name "Test Customer" in `run-evidence.mjs` |
| 5 | Written sign-off from both sides before the first run, listing disabled outputs | Template in the offer package (`sandbox-sop.md`); no run before sign-off |
| 6 | Dry verification run first: confirm zero external effect before duplicate/failure tests | Local scripts only; `node test.mjs` → `ALL 7 CHECKS PASSED` for logic checks, and `node fault-injection.mjs` documents the CRM-write FAIL with no external effect |
| 7 | Every run logged: time, test input, result, evidence | `evidence.json` for logic steps; `fault-injection-evidence.json` for the forced CRM-write failure |
| 8 | Unexpected external effect = immediate stop, same-day notice, new sign-off before resuming | Written rule in `sandbox-sop.md` |
| 9 | Sandbox copy + test data deleted within 7 days of delivery, written confirmation | Written rule in `sandbox-sop.md`; this public demo contains no Client data to delete |

## Reproduce the isolation check

```bash
grep -RInE "fetch\(|https?://|process\.env|token|password|secret" logic.mjs test.mjs run-evidence.mjs fault-injection.mjs
node test.mjs
node fault-injection.mjs
```

Expected: no network/secret references in code except the `logic.mjs` header comment;
seven logic checks pass offline (including in-flight duplicate claim); fault injection prints JSON with a FAIL verdict for
the forced CRM-write step. The FAIL is a documented finding, not an isolation breach.
