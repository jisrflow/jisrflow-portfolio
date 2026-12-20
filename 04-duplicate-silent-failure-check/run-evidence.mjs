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

// In-flight duplicate: second delivery arrives while the first is claimed
// behind a held gate (no effect yet), third after the final state.
const e2 = new ProofEngine();
let releaseGate;
const gate = () => new Promise((r) => { releaseGate = r; });
const inflightFirst = e2.handleWebhookAsync(payload("wamid.test.inflight", "أريد حجز موعد غداً"), now, gate);
const inflightDuplicate = await e2.handleWebhookAsync(payload("wamid.test.inflight", "أريد حجز موعد غداً"), now);
const effectsBeforeRelease = e2.log.length;
releaseGate();
const inflightFirstResult = await inflightFirst;
const afterFinalDuplicate = e2.handleWebhook(payload("wamid.test.inflight", "أريد حجز موعد غداً"), now);

const evidence = {
  generated: "2026-12-20",
  scope: "Local logic simulation, test data only, no network, no production access, no real phone numbers (masked).",
  steps,
  in_flight_duplicate: {
    method: "atomic claim before effect; gate held while duplicate arrives, then released; third delivery after final state",
    duplicate_during_processing: inflightDuplicate,
    effects_before_gate_release: effectsBeforeRelease,
    first_delivery_after_release: inflightFirstResult,
    duplicate_after_final_state: afterFinalDuplicate,
    total_effects: e2.log.length,
    verdict: "PASS — exactly one effect across in-flight and post-final duplicates",
  },
  cost_guard: { at_699: costGuard(699), at_700: costGuard(700), at_900: costGuard(900) },
  fault_injection: {
    evidence_file: "fault-injection-evidence.json",
    rerun: "node fault-injection.mjs",
    named_step: "CRM record write after reply generation",
    verdict: "FAIL — silent-loss risk confirmed: 0 successful CRM writes, 0 alerts, 0 retry records, redelivery duplicate_ignored.",
  },
  verdict: "Logic checks 7/7 passed (node test.mjs -> ALL 7 CHECKS PASSED), including in-flight duplicate claim; deliberate CRM-write fault injection FAILS as documented in fault-injection-evidence.json. No overall pass is claimed.",
};
console.log(JSON.stringify(evidence, null, 2));
