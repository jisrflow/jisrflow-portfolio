// Break the Flow — deterministic fault-injection logic.
// No network, no secrets, no real data. Same rules as JisrFlow demo 04:
// claim once by event id, alert + retry record on failure, never lose silently.

export const SCENARIOS = {
  whatsapp: { ar: 'طلب واتساب', en: 'WhatsApp order', effect: 'رسالة تأكيد للعميل', effectEn: 'customer confirmation' },
  crm: { ar: 'عميل CRM', en: 'CRM lead', effect: 'سجل في CRM', effectEn: 'CRM record' },
  stock: { ar: 'مزامنة مخزون', en: 'Stock sync', effect: 'كتابة مخزون في المتجر', effectEn: 'storefront stock write' },
};

// guard: true = idempotency claim + alert/retry on failure (the fixed flow)
// guard: false = naive flow (no dedupe, continue-on-fail, silent loss)
export function runScenario({ guard, duplicateDuring = false, duplicateAfter = false, failStep = false }) {
  const log = [];
  let effects = 0, alerts = 0, retries = 0, lost = 0, duplicatesIgnored = 0;
  const claimed = new Set();
  const eventId = 'evt_001';

  function deliver(label) {
    log.push({ kind: 'deliver', label });
    if (guard && claimed.has(eventId)) {
      duplicatesIgnored++;
      log.push({ kind: 'ignored', label: 'تكرار مُتجاهل بأمان — duplicate_ignored' });
      return 'ignored';
    }
    if (guard) claimed.add(eventId);
    if (failStep && effects === 0 && retries === 0) {
      // the downstream step fails on first attempt
      if (guard) {
        alerts++; retries++;
        log.push({ kind: 'alert', label: 'فشل الخطوة → تنبيه فوري + سجل إعادة محاولة' });
        log.push({ kind: 'retry', label: 'إعادة محاولة واحدة مضبوطة…' });
        effects++;
        log.push({ kind: 'effect', label: 'اكتمل الأثر مرة واحدة فقط بعد الإعادة' });
        return 'recovered';
      }
      lost++;
      log.push({ kind: 'lost', label: 'فشل صامت: لا تنبيه، لا إعادة، والحدث ضاع' });
      return 'lost';
    }
    effects++;
    log.push({ kind: 'effect', label: effects > 1 ? 'أثر مكرر! وصل العميل مرتين' : 'اكتمل الأثر' });
    return 'done';
  }

  deliver('التسليم الأصلي');
  if (duplicateDuring) deliver('إعادة تسليم أثناء المعالجة');
  if (duplicateAfter) deliver('إعادة تسليم بعد الاكتمال');

  const pass = effects === 1 && lost === 0;
  return { log, effects, alerts, retries, lost, duplicatesIgnored, verdict: pass ? 'PASS' : 'FAIL' };
}

// WhatsApp-specific cases (learning plan 2026-12-20):
// 1) duplicate webhook, same wamid  2) API 200 accepted but delivery failed
// 3) out-of-order status (delivered before sent)
export const WHATSAPP_CASES = {
  'duplicate-wamid': { ar: 'تكرار webhook بنفس wamid', en: 'Duplicate webhook, same wamid' },
  'accepted-not-delivered': { ar: 'قبول 200 لكن التسليم فشل', en: '200 accepted, delivery failed' },
  'out-of-order-status': { ar: 'حالة وصول خارج الترتيب', en: 'Out-of-order status' },
};

export function runWhatsAppCase({ caseId, guard }) {
  const log = [];
  let effects = 0, alerts = 0, retries = 0, lost = 0, duplicatesIgnored = 0;
  if (caseId === 'duplicate-wamid') {
    log.push({ kind: 'deliver', label: 'webhook رسالة واردة wamid=w1' });
    effects++; log.push({ kind: 'effect', label: 'رد تأكيد أُرسل للعميل' });
    log.push({ kind: 'deliver', label: 'نفس webhook يعاد تسليمه wamid=w1' });
    if (guard) { duplicatesIgnored++; log.push({ kind: 'ignored', label: 'wamid معروف — duplicate_ignored، لا رد ثانٍ' }); }
    else { effects++; log.push({ kind: 'effect', label: 'أثر مكرر! رد ثانٍ وصل العميل' }); }
  } else if (caseId === 'accepted-not-delivered') {
    log.push({ kind: 'deliver', label: 'إرسال رسالة → API يرد 200 accepted' });
    if (guard) {
      log.push({ kind: 'deliver', label: 'تتبع الحالة بـwamid: delivered؟ لا — failed' });
      alerts++; retries++;
      log.push({ kind: 'alert', label: 'فشل تسليم مكتشف → تنبيه + إعادة بقالب معتمد' });
      effects++; log.push({ kind: 'effect', label: 'وصلت الرسالة بعد الإعادة، مرة واحدة' });
    } else {
      log.push({ kind: 'effect', label: 'التدفق أخضر: «أُرسلت» بناء على 200 فقط' });
      lost++; log.push({ kind: 'lost', label: 'لكنها لم تصل أبداً — فشل صامت أخضر كاذب' });
    }
  } else if (caseId === 'out-of-order-status') {
    log.push({ kind: 'deliver', label: 'حالة delivered تصل قبل sent (خارج الترتيب)' });
    if (guard) {
      log.push({ kind: 'ignored', label: 'حالة رتيبة monotonic: delivered تُحفظ ولا تُنزّل' });
      duplicatesIgnored++;
      log.push({ kind: 'deliver', label: 'حالة sent المتأخرة تُتجاهل بأمان' });
      effects++; log.push({ kind: 'effect', label: 'الحالة النهائية delivered صحيحة، بلا إعادة إرسال' });
    } else {
      log.push({ kind: 'effect', label: 'sent المتأخرة تكتب فوق delivered' });
      effects = 2; lost = 0;
      log.push({ kind: 'effect', label: 'النظام يظنها لم تصل فيعيد الإرسال — أثر مكرر!' });
    }
  } else throw new Error('unknown case ' + caseId);
  const pass = effects === 1 && lost === 0;
  return { log, effects, alerts, retries, lost, duplicatesIgnored, verdict: pass ? 'PASS' : 'FAIL' };
}

// Risk scorecard: no gating, result shown immediately, leads to simulator.
export const RISK_QUESTIONS = [
  'هل يوجد قيد فريد في الوجهة يمنع التكرار؟',
  'هل Continue/Skip عند الفشل مفعّل؟',
  'هل يوجد Error Workflow وتنبيه فوري؟',
  'هل تتبع حالة واتساب بـwamid حتى delivered/failed؟',
  'هل اختبرت إعادة التسليم أثناء المعالجة وبعدها؟',
  'هل توجد إعادة محاولة آمنة لا تكرر الأثر؟',
];
export function scoreRisk(answers) { // answers: true = safe practice present
  const safe = answers.filter(Boolean).length;
  const risk = RISK_QUESTIONS.length - safe;
  const level = risk === 0 ? 'منخفض' : risk <= 2 ? 'متوسط' : risk <= 4 ? 'عالٍ' : 'حرج';
  return { safe, risk, total: RISK_QUESTIONS.length, level };
}
