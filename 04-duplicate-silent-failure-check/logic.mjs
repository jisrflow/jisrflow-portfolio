// JisrFlow WhatsApp proof — local simulation of Meta Cloud API webhook handling.
// No network, no tokens, no phone numbers. Production runs in the client's
// own Meta/n8n accounts with the client's number.

export function extractMessages(payload) {
  const out = [];
  for (const entry of payload?.entry ?? []) {
    for (const change of entry?.changes ?? []) {
      const value = change?.value ?? {};
      for (const msg of value.messages ?? []) {
        out.push({
          id: msg.id,
          from: msg.from,
          timestamp: Number(msg.timestamp) * 1000,
          type: msg.type,
          text: msg.text?.body ?? "",
          profileName: value.contacts?.[0]?.profile?.name ?? null,
        });
      }
      // statuses[] (sent/delivered/read) are intentionally ignored here:
      // they must never trigger a customer reply.
    }
  }
  return out;
}

const RULES = [
  { intent: "human_handoff", words: ["شكوى", "مشكلة", "موظف", "إنسان", "بشري", "complaint", "human", "agent"] },
  { intent: "booking", words: ["حجز", "موعد", "أحجز", "احجز", "booking", "appointment"] },
  { intent: "price", words: ["سعر", "كم", "تكلفة", "price", "cost"] },
  { intent: "hours", words: ["دوام", "تفتحون", "متى تفتح", "hours", "open"] },
];

export function classify(text) {
  const t = (text || "").toLowerCase();
  for (const rule of RULES) {
    if (rule.words.some((w) => t.includes(w))) return rule.intent;
  }
  return "unknown";
}

const REPLIES = {
  booking: "أهلاً بك، أقدر أساعدك بالحجز. ما الخدمة واليوم والوقت المناسب لك؟",
  price: "أهلاً بك، السعر يعتمد على الخدمة. أي خدمة تقصد بالضبط؟",
  hours: "أهلاً بك، أرسل لي اسم الفرع وأعطيك ساعات دوامه اليوم.",
  human_handoff: "وصلتني رسالتك، وحوّلتها الآن لموظف يتابع معك مباشرة.",
  unknown: "أهلاً بك، وصلتني رسالتك. هل تريد حجزاً، أم سعر خدمة، أم التحدث لموظف؟",
};

export function costGuard(usedThisMonth, freeAllowance = 1000) {
  const ratio = freeAllowance > 0 ? usedThisMonth / freeAllowance : 1;
  if (ratio >= 0.9) return { level: "critical", alert: true, ratio };
  if (ratio >= 0.7) return { level: "warn", alert: true, ratio };
  return { level: "ok", alert: false, ratio };
}

export class ProofEngine {
  constructor({ freeAllowance = 1000 } = {}) {
    this.seen = new Set();
    this.freeAllowance = freeAllowance;
    this.serviceMessagesThisMonth = 0;
    this.log = [];
  }

  handleWebhook(payload, now = Date.now()) {
    const actions = [];
    for (const msg of extractMessages(payload)) {
      if (!msg.id || this.seen.has(msg.id)) {
        actions.push({ type: "duplicate_ignored", messageId: msg.id ?? null });
        continue;
      }
      this.seen.add(msg.id);
      const intent = classify(msg.text);
      const within24h = now - msg.timestamp <= 24 * 60 * 60 * 1000;
      this.serviceMessagesThisMonth += 1;
      const guard = costGuard(this.serviceMessagesThisMonth, this.freeAllowance);
      const action = {
        type: within24h ? "reply" : "template_required",
        messageId: msg.id,
        intent,
        // Outside the 24h customer-service window a free-form reply is not
        // allowed; an approved template is required instead.
        replyText: within24h ? REPLIES[intent] : null,
        humanHandoff: intent === "human_handoff",
        crmRecord: { from: msg.from, intent, at: new Date(msg.timestamp).toISOString() },
        costGuard: guard,
      };
      this.log.push(action);
      actions.push(action);
    }
    return actions;
  }
}
