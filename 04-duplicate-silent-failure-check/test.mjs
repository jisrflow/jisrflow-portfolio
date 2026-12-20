import assert from "node:assert";
import { ProofEngine, costGuard } from "./logic.mjs";

const now = Date.UTC(2026, 11, 20, 0, 0, 0);
const payload = (id, body, ts = now / 1000) => ({
  entry: [{ changes: [{ value: {
    contacts: [{ profile: { name: "Test Customer" } }],
    messages: [{ id, from: "9665XXXXXXXX", timestamp: String(ts), type: "text", text: { body } }],
  } }] }],
});

const e = new ProofEngine();

// 1) Booking intent -> Arabic reply + CRM record, no handoff
let [a] = e.handleWebhook(payload("wamid.test.1", "أريد حجز موعد غداً"), now);
assert.equal(a.type, "reply");
assert.equal(a.intent, "booking");
assert.equal(a.humanHandoff, false);
assert.ok(a.replyText.includes("حجز"));
assert.equal(a.crmRecord.intent, "booking");

// 2) Same webhook redelivered by Meta -> ignored, no double reply
[a] = e.handleWebhook(payload("wamid.test.1", "أريد حجز موعد غداً"), now);
assert.equal(a.type, "duplicate_ignored");

// 3) Complaint -> human handoff, never a sales reply
[a] = e.handleWebhook(payload("wamid.test.2", "عندي شكوى، أريد موظف"), now);
assert.equal(a.intent, "human_handoff");
assert.equal(a.humanHandoff, true);

// 4) Status-only payload (delivered/read) -> no action at all
const statusOnly = { entry: [{ changes: [{ value: { statuses: [{ id: "wamid.test.1", status: "read" }] } }] }] };
assert.deepEqual(e.handleWebhook(statusOnly, now), []);

// 5) Message older than 24h -> template required, no free-form reply
[a] = e.handleWebhook(payload("wamid.test.3", "كم السعر؟", now / 1000 - 25 * 3600), now);
assert.equal(a.type, "template_required");
assert.equal(a.replyText, null);

// 6) Cost guard thresholds at 70% / 90% of the free allowance
assert.equal(costGuard(699).level, "ok");
assert.equal(costGuard(700).level, "warn");
assert.equal(costGuard(900).level, "critical");

console.log("ALL 6 CHECKS PASSED");
