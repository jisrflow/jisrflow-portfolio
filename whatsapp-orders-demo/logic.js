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
    constructor(now) { this.orders = []; this.seq = 1001; this.now = now || (() => Date.now()); this.audit = []; this.rejectedAlerts = []; }
    add(input, opts) {
      opts = opts || {};
      const missing = missingFields(input);
      if (missing.length) { const alert = "طلب ناقص: ينقص " + missing.join("، "); this.rejectedAlerts.push(alert); return { ok: false, type: "incomplete", missing, alert }; }
      const key = keyOf(input);
      const t = opts.at !== undefined ? opts.at : this.now();
      const dup = this.orders.find(o => o.key === key && o.status !== "ملغي" && Math.abs(t - o.createdAt) <= 30 * 60 * 1000);
      if (dup && !opts.confirmSeparate) {
        const alert = "تكرار محتمل للطلب " + dup.id + " — لم يُسجل مرة ثانية"; this.rejectedAlerts.push(alert); return { ok: false, type: "duplicate", duplicateOf: dup.id, alert };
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
    visibleAlerts(nowMs) { return this.rejectedAlerts.concat(this.alerts(nowMs)); }
    serialize() { return JSON.stringify({ orders: this.orders, seq: this.seq, audit: this.audit, rejectedAlerts: this.rejectedAlerts }); }
    static deserialize(json, now) {
      const d = typeof json === "string" ? JSON.parse(json) : json;
      const r = new Registry(now);
      r.orders = Array.isArray(d.orders) ? d.orders : [];
      r.seq = d.seq || (1001 + r.orders.length);
      r.audit = d.audit || []; r.rejectedAlerts = d.rejectedAlerts || [];
      return r;
    }
    toCSV() {
      const cols = ["id","name","phone","product","qty","total","address","owner","status","createdAt","flags"];
      const esc = v => '"' + String(v === undefined || v === null ? "" : v).replace(/"/g, '""') + '"';
      return [cols.join(",")].concat(this.orders.map(o => cols.map(c => esc(c === "flags" ? (o.flags || []).join(";") : o[c])).join(","))).join("\n");
    }
    summaryText(nowMs) {
      const open = this.orders.filter(o => !["مكتمل","ملغي"].includes(o.status));
      const lines = ["ملخص سجل طلبات JisrFlow (نموذج تجريبي)", "طلبات مسجلة: " + this.orders.length + " | قيد المتابعة: " + open.length + " | تنبيهات: " + this.visibleAlerts(nowMs).length];
      for (const o of this.orders) lines.push(o.id + " — " + o.name + " — " + o.product + " ×" + o.qty + " — الإجمالي " + o.total + " — " + o.status + " — المسؤول: " + o.owner);
      const al = this.visibleAlerts(nowMs);
      if (al.length) { lines.push("التنبيهات:"); al.forEach(a => lines.push("- " + a)); }
      return lines.join("\n");
    }
  }
  function parseCSV(text) {
    const rows = []; let row = [], cell = "", quoted = false;
    const src = String(text || "").replace(/^\uFEFF/, "");
    for (let i = 0; i < src.length; i++) {
      const ch = src[i];
      if (quoted) { if (ch === '"') { if (src[i+1] === '"') { cell += '"'; i++; } else quoted = false; } else cell += ch; }
      else if (ch === '"') quoted = true;
      else if (ch === ",") { row.push(cell); cell = ""; }
      else if (ch === "\n" || ch === "\r") { if (ch === "\r" && src[i+1] === "\n") i++; row.push(cell); cell = ""; if (row.length > 1 || row[0] !== "") rows.push(row); row = []; }
      else cell += ch;
    }
    if (cell !== "" || row.length) { row.push(cell); rows.push(row); }
    return rows;
  }
  Registry.fromCSV = function (text, now) {
    const rows = parseCSV(text);
    if (!rows.length) throw new Error("CSV فارغ");
    const head = rows[0].map(h => h.trim());
    const r = new Registry(now); let maxSeq = 1000;
    for (const cells of rows.slice(1)) {
      const o = {}; head.forEach((h, i) => o[h] = cells[i]);
      if (!o.id && !o.name) continue;
      o.qty = Number(o.qty); o.total = Number(o.total); o.createdAt = Number(o.createdAt) || r.now();
      o.flags = o.flags ? String(o.flags).split(";").filter(Boolean) : [];
      o.key = keyOf(o); o.version = 1; o.status = STATUSES.includes(o.status) ? o.status : "جديد";
      r.orders.push(o);
      const n = parseInt(String(o.id).replace(/\D/g, ""), 10); if (n > maxSeq) maxSeq = n;
    }
    r.seq = maxSeq + 1;
    r.audit.push("استُعيد " + r.orders.length + " طلباً من CSV");
    return r;
  };
  // Bulk paste: one order per line, fields separated by , ; | or tab:
  // name, phone, product, qty, total, address [, owner]
  function parseBulkLine(line) {
    const parts = String(line).split(/[,;|\t]/).map(s => s.trim());
    if (parts.length < 6) return null;
    return { name: parts[0], phone: parts[1], product: parts[2], qty: Number(parts[3]), total: Number(parts[4]), address: parts[5], owner: parts[6] || "مسؤول الرد" };
  }
  Registry.prototype.importBulk = function (text, opts) {
    opts = opts || {};
    const t0 = Date.now();
    const lines = String(text || "").split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    const out = { lines: lines.length, added: 0, duplicates: 0, incomplete: 0, unparsed: 0, alerts: [] };
    lines.forEach((line, i) => {
      const o = parseBulkLine(line);
      if (!o) { out.unparsed++; const a = "سطر غير مفهوم: " + line.slice(0, 60); out.alerts.push(a); this.rejectedAlerts.push(a); return; }
      const r = this.add(o, { at: opts.at !== undefined ? opts.at + i : undefined });
      if (r.ok) out.added++;
      else if (r.type === "duplicate") { out.duplicates++; out.alerts.push(r.alert); }
      else { out.incomplete++; out.alerts.push(r.alert); }
    });
    out.elapsedMs = Date.now() - t0;
    // Manual baseline is a declared assumption, not a measured human time:
    // 45s per order to type 7 fields and check duplicates by eye.
    out.manualBaselineSec = lines.length * 45;
    out.bulkSec = Math.max(out.elapsedMs / 1000, 0.001);
    return out;
  };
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
    let r4 = new Registry(() => t0);
    const bulk = [
      "أم فهد (تجريبي), 0551112222, فستان أطفال, 2, 240, حي الياسمين",
      "خالد (تجريبي), 0533334444, حذاء رياضي, 1, 320, حي الروضة",
      "أم فهد (تجريبي), +966551112222, فستان أطفال, 2, 240, حي الياسمين",
      "نورة (تجريبي), 0566667777, حقيبة يد, 1, 150,",
      "سطر بلا فواصل كافية"
    ].join("\n");
    const imp = r4.importBulk(bulk, { at: t0 });
    check("11 لصق جماعي: يُسجل الصحيح ويحظر المكرر ويرفض الناقص وغير المفهوم", imp.added === 2 && imp.duplicates === 1 && imp.incomplete === 1 && imp.unparsed === 1 && r4.orders.length === 2);
    check("12 قياس زمن اللصق الجماعي مقابل أساس يدوي معلن 45ث/طلب", imp.elapsedMs >= 0 && imp.manualBaselineSec === 225 && imp.bulkSec < imp.manualBaselineSec);
    let r5 = new Registry(() => t0);
    const many = Array.from({ length: 20 }, (_, i) => "عميل تجريبي " + i + ", 05000000" + String(i).padStart(2, "0") + ", منتج تجريبي, 1, 100, حي تجريبي").join("\n");
    const imp20 = r5.importBulk(many, { at: t0 });
    check("13 استيراد 20 طلباً دفعة واحدة بلا فقد", imp20.added === 20 && r5.orders.length === 20);
    let r6 = new Registry(() => t0);
    r6.add(base, { at: t0 }); r6.add(base, { at: t0 + 60000 });
    r6.add(Object.assign({}, base, { phone: "0509998888", address: "" }), { at: t0 });
    const restored6 = Registry.deserialize(r6.serialize(), () => t0);
    check("14 حفظ واستعادة محلية: الطلبات والتنبيهات والتسلسل تبقى بعد إعادة الفتح", restored6.orders.length === 1 && restored6.visibleAlerts(t0).length === 2 && restored6.seq === r6.seq);
    const csv = r4.toCSV(); const restoredCsv = Registry.fromCSV(csv, () => t0);
    check("15 تصدير CSV واستعادة منه بلا فقد", restoredCsv.orders.length === 2 && restoredCsv.orders[0].name === r4.orders[0].name && restoredCsv.seq > 1002);
    const summary = r4.summaryText(t0);
    check("16 ملخص قابل للنسخ بأرقام متطابقة", summary.includes("طلبات مسجلة: 2") && summary.includes("JF-1001"));
    check("17 عدّاد التنبيهات = التنبيهات الظاهرة بلا ازدواج", r6.visibleAlerts(t0).length === r6.rejectedAlerts.length + r6.alerts(t0).length && r6.visibleAlerts(t0).length === 2);
    return results;
  }
  const api = { Registry, normalizePhone, normalizeText, keyOf, missingFields, parseBulkLine, parseCSV, runTests, STATUSES };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.JisrOrders = api;
})(typeof window !== "undefined" ? window : globalThis);
