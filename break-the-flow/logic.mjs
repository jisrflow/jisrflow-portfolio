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
