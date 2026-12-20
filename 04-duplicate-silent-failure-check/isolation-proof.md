# Isolation proof — sandbox checklist with evidence

How a paid check is isolated, and how you can verify each claim in this demo.

| # | Isolation rule | Evidence you can check |
|---|---|---|
| 1 | Copy, never the original: work runs on an exported/sandbox copy, no production access | This demo is a standalone local simulation; there is no client account to access |
| 2 | Output inventory written before any run (WhatsApp/email/SMS sends, CRM writes, orders, webhooks, deletes) | Demo outputs are return values only — see `evidence.json`; nothing is sent anywhere |
| 3 | Every output disabled or redirected to a test destination; production credentials removed | `grep -RInE "fetch\(|https?://|process\.env|token|password|secret" logic.mjs test.mjs` → no matches except the header comment stating no network/tokens |
| 4 | Test data only, clearly fake; real data stops the run and is deleted | Masked number `9665XXXXXXXX`, test IDs `wamid.test.*`, name "Test Customer" in `run-evidence.mjs` |
| 5 | Written sign-off from both sides before the first run, listing disabled outputs | Template in the offer package (`sandbox-sop.md`); no run before sign-off |
| 6 | Dry verification run first: confirm zero external effect before duplicate/failure tests | `node test.mjs` → `ALL 6 CHECKS PASSED`, exit 0, captured in `test-output.txt` |
| 7 | Every run logged: time, test input, result, evidence | `evidence.json` step-by-step inputs/outputs |
| 8 | Unexpected external effect = immediate stop, same-day notice, new sign-off before resuming | Written rule in `sandbox-sop.md` |
| 9 | Sandbox copy + test data deleted within 7 days of delivery, written confirmation | Written rule in `sandbox-sop.md`; this public demo contains no client data to delete |

## Reproduce the isolation check

```bash
grep -RInE "fetch\(|https?://|process\.env|token|password|secret" logic.mjs test.mjs run-evidence.mjs
node test.mjs
```

Expected: no network/secret references in code; all six checks pass offline.
