// JisrFlow WhatsApp orders demo logic — model only, fictional data.
(function (root) {
  const STATUSES = ["جديد", "بانتظار التأكيد", "مؤكد", "قيد التجهيز", "مكتمل", "ملغي"];
  const TRANSITIONS = {
    "جديد": ["بانتظار التأكيد", "مؤكد", "ملغي"],
    "بانتظار التأكيد": ["مؤكد", "ملغي"],
    "مؤكد": ["قيد التجهيز", "ملغي"],
    "قيد التجهيز": ["مكتمل", "ملغي"],
    "مكتمل": [],
    "ملغي": []
  };
  function normalizePhone(p) {
    let d = String(p || "").replace(/\D/g, "");
    if (d.startsWith("00966")) d = d.slice(5);
    else if (d.startsWith("966")) d = d.slice(3);
    else if (d.startsWith("00967")) d = d.slice(5);
    else if (d.startsWith("967")) d = d.slice(3);
    if (d.startsWith("0")) d = d.slice(1);
    return d;
  }
  function normalizeText(s) {
    return String(s || "")
      .replace(/[\u064B-\u0652\u0640]/g, "")
      .replace(/[إأآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/ؤ/g, "و").replace(/ئ/g, "ي")
      .replace(/\s+/g, " ").trim().toLowerCase();
  }
  function keyOf(o) {
    return [normalizePhone(o.phone), normalizeText(o.product), Number(o.qty), Number(o.total)].join("|");
  }
  function missingFields(o) {
    const req = [["name","الاسم"],["phone","الهاتف"],["product","المنتج"],["qty","الكمية"],["total","الإجمالي"],["address","العنوان"],["owner","المسؤول"]];
    return req.filter(([k]) => o[k] === undefined || o[k] === null || String(o[k]).trim() === "" || (["qty","total"].includes(k) && !(Number(o[k]) > 0))).map(([,label]) => label);
  }
  class Registry {
    constructor(now) { this.orders = []; this.seq = 1001; this.now = now || (() => Date.now()); this.audit = []; }
    add(input, opts) {
      opts = opts || {};
      const missing = missingFields(input);
      if (missing.length) return { ok: false, type: "incomplete", missing, alert: "طلب ناقص: ينقص " + missing.join("، ") };
      const key = keyOf(input);
      const t = opts.at !== undefined ? opts.at : this.now();
      const dup = this.orders.find(o => o.key === key && o.status !== "ملغي" && Math.abs(t - o.createdAt) <= 30 * 60 * 1000);
      if (dup && !opts.confirmSeparate) {
        return { ok: false, type: "duplicate", duplicateOf: dup.id, alert: "تكرار محتمل للطلب " + dup.id + " — لم يُسجل مرة ثانية" };
      }
      const order = Object.assign({}, input, {
        id: "JF-" + (this.seq++), key, createdAt: t,
        status: input.status || "جديد",
        flags: dup && opts.confirmSeparate ? ["SIMILAR_OK"] : [],
        version: 1
      });
      this.orders.push(order);
      this.audit.push(order.id + " أُنشئ بحالة " + order.status);
      return { ok: true, order, alert: order.flags.includes("SIMILAR_OK") ? "سُجل كطلب ثانٍ منفصل بعد التأكيد" : null };
    }
    transition(id, to, opts) {
      opts = opts || {};
      const o = this.orders.find(x => x.id === id);
      if (!o) return { ok: false, alert: "طلب غير موجود" };
      if (!(TRANSITIONS[o.status] || []).includes(to)) return { ok: false, alert: "انتقال غير مسموح: " + o.status + " ← " + to };
      if (to === "ملغي" && o.status === "قيد التجهيز" && !opts.ownerApproved) return { ok: false, alert: "إلغاء بعد التجهيز يحتاج موافقة المسؤول" };
      const from = o.status; o.status = to; o.version++;
      this.audit.push(id + ": " + from + " ← " + to);
      return { ok: true, order: o };
    }
    alerts(nowMs) {
      const t = nowMs !== undefined ? nowMs : this.now();
      const out = [];
      for (const o of this.orders) {
        if (["جديد", "بانتظار التأكيد"].includes(o.status) && t - o.createdAt > 60 * 60 * 1000)
          out.push("طلب بلا رد منذ أكثر من ساعة: " + o.id + " (" + o.name + ")");
      }
      return out;
    }
  }
  function runTests() {
    const base = { name: "سارة (تجريبي)", phone: "0501234567", product: "عباية سوداء", qty: 1, total: 180, address: "حي النرجس", owner: "مسؤول الرد", payment: "عند الاستلام" };
    const t0 = 1700000000000; const results = [];
    const check = (name, cond) => results.push({ name, pass: !!cond });
    let r = new Registry(() => t0);
    let a = r.add(base, { at: t0 }); check("1 طلب عادي يُسجل برقم مرجعي", a.ok && a.order.id === "JF-1001");
    let b = r.add(base, { at: t0 + 5 * 60000 }); check("2 إعادة إرسال خلال 30 دقيقة تُحظر كتكرار", !b.ok && b.type === "duplicate" && r.orders.length === 1);
    let c = r.add(base, { at: t0 + 6 * 60000, confirmSeparate: true }); check("3 طلب ثانٍ مشابه مشروع بعد تأكيد يُسجل بعلم SIMILAR_OK", c.ok && c.order.flags.includes("SIMILAR_OK"));
    let d = r.add(Object.assign({}, base, { phone: "0509998888", address: "" }), { at: t0 }); check("4 طلب ناقص العنوان يُرفض بتنبيه", !d.ok && d.type === "incomplete" && d.missing.includes("العنوان"));
    let e = r.add(Object.assign({}, base, { product: "عبايه سوداء" }), { at: t0 + 7 * 60000 }); check("5 اختلاف إملائي ة/ه يُكشف كتكرار", !e.ok && e.type === "duplicate");
    let f = r.add(Object.assign({}, base, { phone: "+966501234567" }), { at: t0 + 8 * 60000 }); check("6 صيغة هاتف دولية تُكشف كتكرار", !f.ok && f.type === "duplicate");
    let g1 = r.transition("JF-1001", "مؤكد"), g2 = r.transition("JF-1001", "قيد التجهيز"), g3 = r.transition("JF-1001", "مكتمل");
    check("7 انتقالات حالة صحيحة حتى الاكتمال", g1.ok && g2.ok && g3.ok);
    let h = r.transition("JF-1001", "جديد"); check("8 انتقال غير مشروع مكتمل←جديد يُرفض", !h.ok);
    let r2 = new Registry(() => t0); r2.add(Object.assign({}, base, { phone: "0551112222" }), { at: t0 });
    check("9 طلب بلا رد أكثر من ساعة يظهر تنبيهاً", r2.alerts(t0 + 61 * 60000).length === 1);
    let r3 = new Registry(() => t0); let x = r3.add(base, { at: t0 });
    r3.transition(x.order.id, "مؤكد"); r3.transition(x.order.id, "قيد التجهيز");
    let noApprove = r3.transition(x.order.id, "ملغي");
    let approve = r3.transition(x.order.id, "ملغي", { ownerApproved: true });
    check("10 إلغاء بعد التجهيز بموافقة المسؤول فقط", !noApprove.ok && approve.ok && r3.audit.length >= 4);
    return results;
  }
  const api = { Registry, normalizePhone, normalizeText, keyOf, missingFields, runTests, STATUSES };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.JisrOrders = api;
})(typeof window !== "undefined" ? window : globalThis);
