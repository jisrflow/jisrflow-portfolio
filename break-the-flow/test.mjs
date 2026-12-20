import { runScenario, runWhatsAppCase, WHATSAPP_CASES, scoreRisk } from './logic.mjs';
let n = 0, fail = 0;
function check(name, cond) { n++; if (!cond) { fail++; console.log('FAIL', name); } else console.log('ok', name); }

// Guarded flow must survive every fault combination
for (const d of [false, true]) for (const a of [false, true]) for (const f of [false, true]) {
  const r = runScenario({ guard: true, duplicateDuring: d, duplicateAfter: a, failStep: f });
  check(`guarded d=${d} a=${a} f=${f} PASS once`, r.verdict === 'PASS' && r.effects === 1 && r.lost === 0);
}
// Naive flow breaks exactly where the offer says it breaks
check('naive duplicate-after duplicates effect', runScenario({ guard: false, duplicateAfter: true }).effects === 2);
check('naive duplicate-during duplicates effect', runScenario({ guard: false, duplicateDuring: true }).effects === 2);
const lost = runScenario({ guard: false, failStep: true });
check('naive failure is silent loss', lost.lost === 1 && lost.alerts === 0 && lost.verdict === 'FAIL');
const rec = runScenario({ guard: true, failStep: true });
check('guarded failure alerts + retries + completes once', rec.alerts === 1 && rec.retries === 1 && rec.effects === 1);
for (const c of Object.keys(WHATSAPP_CASES)) {
  const g = runWhatsAppCase({ caseId: c, guard: true });
  check(`whatsapp ${c} guarded PASS once`, g.verdict === 'PASS' && g.effects === 1 && g.lost === 0);
  const u = runWhatsAppCase({ caseId: c, guard: false });
  check(`whatsapp ${c} naive FAIL`, u.verdict === 'FAIL');
}
check('scorecard all safe = low', scoreRisk([1,1,1,1,1,1]).level === 'منخفض');
check('scorecard none safe = critical', scoreRisk([0,0,0,0,0,0]).level === 'حرج');
check('scorecard half = high', scoreRisk([1,1,1,0,0,0]).risk === 3);
console.log(fail === 0 ? `ALL ${n} CHECKS PASSED` : `${fail}/${n} FAILED`);
process.exit(fail ? 1 : 0);
