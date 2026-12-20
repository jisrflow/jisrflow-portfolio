import { evaluateLead } from './logic.mjs';
import assert from 'node:assert';

const T = (s) => new Date(`2026-12-21T${s}:00`);
let passed = 0;
const check = (name, got, want) => {
  for (const [k, v] of Object.entries(want)) assert.equal(got[k], v, `${name}: ${k} expected ${v}, got ${got[k]}`);
  passed++; console.log(`PASS ${name} -> ${got.action}${got.level ? ' L' + got.level : ''}`);
};
const lead = { id: 'lead-1', createdAt: T('10:00') };

// 1. Inside SLA, no reply yet -> wait, no noise
check('within-sla', evaluateLead(lead, T('10:10')), { action: 'wait' });
// 2. SLA breached, no reply -> escalate level 1 with idempotency key
check('breach-l1', evaluateLead(lead, T('10:20')), { action: 'escalate', level: 1, idempotencyKey: 'lead-1:sla-level-1', overdueMinutes: 5 });
// 3. Duplicate run after L1 sent -> never re-send L1
check('duplicate-run', evaluateLead({ ...lead, escalationsSent: [1] }, T('10:25')), { action: 'already_escalated', level: 1 });
// 4. Still ignored past L2 window -> escalate level 2
check('breach-l2', evaluateLead({ ...lead, escalationsSent: [1] }, T('10:50')), { action: 'escalate', level: 2, idempotencyKey: 'lead-1:sla-level-2' });
// 5. Both levels sent -> stop, a human owns it now
check('exhausted', evaluateLead({ ...lead, escalationsSent: [1, 2] }, T('12:00')), { action: 'already_escalated', level: 2 });
// 6. Human replied on time -> contacted, onTime true
check('replied-on-time', evaluateLead({ ...lead, firstHumanReplyAt: T('10:09') }, T('10:30')), { action: 'contacted', onTime: true, replyMinutes: 9 });
// 7. Human replied late -> contacted but flagged late, no escalation
check('replied-late', evaluateLead({ ...lead, firstHumanReplyAt: T('10:40') }, T('11:00')), { action: 'contacted', onTime: false, replyMinutes: 40 });
// 8. Quiet hours: breach at 23:20 deferred to 08:00, not dropped
const night = evaluateLead({ id: 'lead-2', createdAt: T('23:00') }, T('23:20'), { quietHours: { start: 23, end: 8 } });
check('quiet-hours', night, { action: 'deferred_quiet_hours', level: 1 });
assert.equal(night.sendAt.getHours(), 8, 'quiet-hours sendAt hour'); passed++;
console.log('PASS quiet-hours sendAt -> 08:00 next allowed hour');
// 9. Resolved lead never escalates
check('resolved', evaluateLead({ ...lead, resolvedAt: T('10:05') }, T('12:00')), { action: 'resolved' });

console.log(`\nALL ${passed} CHECKS PASSED`);
