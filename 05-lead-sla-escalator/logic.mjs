// JisrFlow proof 04 — Lead SLA escalator (pure logic, no I/O)
// Problem: a new lead (WhatsApp / form / CRM) sits uncontacted and nobody
// notices until the client complains. This decides, deterministically,
// whether to escalate now, wait, defer for quiet hours, or stay silent
// because a human already replied. Escalation is idempotent per level:
// re-running the check (retry, duplicate webhook, overlapping cron)
// never sends the same escalation twice.

export const DEFAULTS = {
  slaMinutes: 15,          // first human reply due within 15 minutes
  level2AfterMinutes: 30,  // second escalation 30 min after level 1 is due
  quietHours: null,        // e.g. { start: 23, end: 8 } in lead-local time
};

const MIN = 60_000;

function inQuietHours(date, q) {
  if (!q) return false;
  const h = date.getHours();
  return q.start > q.end ? (h >= q.start || h < q.end) : (h >= q.start && h < q.end);
}

function nextAllowed(date, q) {
  const d = new Date(date);
  d.setMinutes(0, 0, 0);
  // advance hour by hour (max 24 steps) until outside quiet hours
  for (let i = 0; i < 24 && inQuietHours(d, q); i++) d.setHours(d.getHours() + 1);
  return d;
}

/**
 * @param lead { id, createdAt, firstHumanReplyAt?, resolvedAt?, escalationsSent?: number[] }
 * @param now  Date
 * @returns { action, level?, idempotencyKey?, dueAt, reason }
 *   action: 'escalate' | 'wait' | 'deferred_quiet_hours' |
 *           'contacted' | 'resolved' | 'already_escalated'
 */
export function evaluateLead(lead, now, config = {}) {
  const cfg = { ...DEFAULTS, ...config };
  const created = new Date(lead.createdAt);
  const dueAt = new Date(created.getTime() + cfg.slaMinutes * MIN);
  const sent = new Set(lead.escalationsSent ?? []);

  if (lead.resolvedAt) return { action: 'resolved', dueAt, reason: 'lead closed' };

  if (lead.firstHumanReplyAt) {
    const reply = new Date(lead.firstHumanReplyAt);
    return {
      action: 'contacted', dueAt,
      onTime: reply <= dueAt,
      replyMinutes: Math.round((reply - created) / MIN),
      reason: reply <= dueAt ? 'human replied within SLA' : 'human replied, late',
    };
  }

  if (now < dueAt) return { action: 'wait', dueAt, reason: 'SLA not yet breached' };

  const level2At = new Date(dueAt.getTime() + cfg.level2AfterMinutes * MIN);
  const level = now >= level2At ? 2 : 1;

  if (sent.has(level)) {
    // Level already sent; if level 2 is not due yet we simply wait for it.
    return level === 1
      ? { action: 'already_escalated', level, dueAt, nextLevelAt: level2At, reason: 'level 1 already sent, waiting for level 2 window' }
      : { action: 'already_escalated', level, dueAt, reason: 'level 2 already sent, no further automatic escalation' };
  }

  if (inQuietHours(now, cfg.quietHours)) {
    return {
      action: 'deferred_quiet_hours', level, dueAt,
      sendAt: nextAllowed(now, cfg.quietHours),
      reason: 'SLA breached but inside quiet hours; escalate at next allowed hour, do not drop',
    };
  }

  return {
    action: 'escalate', level, dueAt,
    idempotencyKey: `${lead.id}:sla-level-${level}`,
    overdueMinutes: Math.round((now - dueAt) / MIN),
    reason: `no human reply ${Math.round((now - dueAt) / MIN)} min past SLA`,
  };
}
