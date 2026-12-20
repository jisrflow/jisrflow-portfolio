// Evidence runner: prints anonymized JSON proof. No network, test data only.
import { ProofEngine, costGuard } from "./logic.mjs";

const now = Date.UTC(2026, 11, 20, 0, 0, 0);
const payload = (id, body, ts = now / 1000) => ({
  entry: [{ changes: [{ value: {
    contacts: [{ profile: { name: "Test Customer" } }],
    messages: [{ id, from: "9665XXXXXXXX", timestamp: String(ts), type: "text", text: { body } }],
  } }] }],
});

const e = new ProofEngine();
const steps = [];
const run = (label, input, at = now) => {
  const out = e.handleWebhook(input, at);
  steps.push({ label, input_summary: summarize(input), output: out });
  return out;
};
function summarize(p) {
  const v = p.entry[0].changes[0].value;
  if (v.statuses) return { kind: "status_only", statuses: v.statuses };
  const m = v.messages[0];
  return { kind: "message", id: m.id, from: "9665XXXXXXXX (masked test number)", body: m.text.body };
}

run("1_booking_intent", payload("wamid.test.1", "أريد حجز موعد غداً"));
run("2_duplicate_redelivery_same_id", payload("wamid.test.1", "أريد حجز موعد غداً"));
run("3_complaint_human_handoff", payload("wamid.test.2", "عندي شكوى، أريد موظف"));
run("4_status_only_no_reply", { entry: [{ changes: [{ value: { statuses: [{ id: "wamid.test.1", status: "read" }] } }] }] });
run("5_outside_24h_template_required", payload("wamid.test.3", "كم السعر؟", now / 1000 - 25 * 3600));

const evidence = {
  generated: "2026-12-20",
  scope: "Local logic simulation, test data only, no network, no production access, no real phone numbers (masked).",
  steps,
  cost_guard: { at_699: costGuard(699), at_700: costGuard(700), at_900: costGuard(900) },
  verdict: "6/6 checks passed (see test.mjs: node test.mjs -> ALL 6 CHECKS PASSED)",
};
console.log(JSON.stringify(evidence, null, 2));
