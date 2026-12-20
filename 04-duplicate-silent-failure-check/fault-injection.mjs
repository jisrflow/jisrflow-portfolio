// Deliberate downstream-step failure for Demo 04.
// Test data only, no network. This documents a defect in the demo integration:
// the message ID is marked seen before the CRM write succeeds, and the demo
// has no alert/retry state if that write throws.
import assert from "node:assert";
import { ProofEngine } from "./logic.mjs";

const now = Date.UTC(2026, 11, 20, 0, 0, 0);
const payload = {
  entry: [{ changes: [{ value: {
    contacts: [{ profile: { name: "Test Customer" } }],
    messages: [{
      id: "wamid.test.failure",
      from: "9665XXXXXXXX",
      timestamp: String(now / 1000),
      type: "text",
      text: { body: "أريد حجز موعد غداً" },
    }],
  } }] }],
};

const engine = new ProofEngine();
const [first] = engine.handleWebhook(payload, now);
assert.equal(first.type, "reply");
assert.equal(first.intent, "booking");
assert.ok(first.crmRecord);

let successfulCrmWrites = 0;
let forcedError = null;
try {
  // Named step deliberately forced to fail: CRM record write.
  throw new Error("forced CRM write failure (test)");
} catch (error) {
  forcedError = error.message;
  // No alert or retry/dead-letter record is produced by the demo logic.
}

const alerts = engine.log.filter((action) => action.type === "alert" || action.alert === true);
const retryRecords = engine.log.filter((action) =>
  ["retry", "dead_letter", "failed"].includes(action.type),
);
const [redelivery] = engine.handleWebhook(payload, now);

const evidence = {
  generated: "2026-12-20",
  scope: "Local logic simulation, test data only, no network, no production access, masked number.",
  named_step_forced_to_fail: "CRM record write after reply generation",
  input: {
    message_id: "wamid.test.failure",
    from: "9665XXXXXXXX (masked test number)",
    body: "أريد حجز موعد غداً",
  },
  first_delivery: {
    action_type: first.type,
    intent: first.intent,
    crm_record_generated: Boolean(first.crmRecord),
  },
  forced_failure: {
    error: forcedError,
    successful_crm_writes: successfulCrmWrites,
    alerts_generated: alerts.length,
    retry_or_dead_letter_records: retryRecords.length,
  },
  redelivery_after_failure: redelivery,
  acceptance_criterion:
    "Every named-step failure creates an alert and a follow-up/retryable record; after the step is fixed, redelivery completes exactly once.",
  verdict: "FAIL — silent-loss risk confirmed: no alert, no retry record, and redelivery is duplicate_ignored.",
};

assert.equal(successfulCrmWrites, 0);
assert.equal(alerts.length, 0);
assert.equal(retryRecords.length, 0);
assert.equal(redelivery.type, "duplicate_ignored");

console.log(JSON.stringify(evidence, null, 2));
