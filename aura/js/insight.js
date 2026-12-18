/* AURA-VISION: the deeper reads behind the war room. Each function applies one method that ERP vendors and
   strategy firms use with clients, to the rows the client uploaded. Nothing here is written by hand: if the
   data for a method is missing, that method returns null and its scene is skipped. */
import { COUNTRIES } from "../data/countries.js";

const sum = (a, f) => a.reduce((s, x) => s + (typeof f === "function" ? f(x) : +x[f] || 0), 0);
const days = (a, b) => Math.round((new Date(b) - new Date(a)) / 864e5);
const by = (a, key, val) => { const o = {}; a.forEach(x => { const k = key(x); o[k] = (o[k] || 0) + val(x); }); return o; };

export function insights(data, apps, country, a) {
  const asOf = a.asOf, cur = a.cur;
  const cust = Object.fromEntries((data.customers || []).map(c => [c.id, c]));
  const prod = Object.fromEntries((data.products || []).map(p => [p.sku, p]));
  const inv = (data.invoices || []).filter(i => cust[i.customer]);
  const invById = Object.fromEntries(inv.map(i => [i.id, i]));
  const lines = (data.lines || []).filter(l => invById[l.invoice] && prod[l.sku]);
  const stock = (data.stock || []).filter(s => prod[s.sku]);
  const trial = data.trial || [];
  const has = x => apps.has(x);
  const out = { cur, asOf };

  /* ---- cash conversion cycle (working-capital cockpit, as in Oracle and SAP finance analytics) ---- */
  const cogs = sum(lines, l => l.qty * prod[l.sku].cost);
  const acct = re => trial.filter(t => re.test(t.name || "") || re.test(String(t.code)));
  const ap = sum(acct(/payable/i).filter(t => !/vat|tax|ضريب/i.test(t.name)), t => (+t.credit || 0) - (+t.debit || 0));
  const cash = sum(trial.filter(t => /cash|bank|نقد|بنك/i.test(t.name || "") && !/loan|overdraft|قرض/i.test(t.name || "") && (+t.debit || 0) > 0), t => (+t.debit || 0) - (+t.credit || 0));
  const dio = cogs ? a.stock.value / (cogs / 365) : null;
  const dpo = cogs && ap > 0 ? ap / (cogs / 365) : null;
  if (has("accounting") || has("inventory")) out.ccc = {
    dso: has("accounting") ? a.ar.dso : null, dio: has("inventory") ? dio : null, dpo,
    days: (has("accounting") ? a.ar.dso : 0) + (has("inventory") ? dio || 0 : 0) - (dpo || 0),
    locked: (has("accounting") ? a.ar.ar : 0) + (has("inventory") ? a.stock.value : 0) - (ap || 0), ar: a.ar.ar, stock: a.stock.value, ap, cash: cash || null
  };

  /* ---- order-to-cash process map (process mining, as in SAP Signavio or Celonis) ---- */
  if (has("accounting") && inv.length) {
    const paid = inv.filter(i => i.status === "Paid"), open = inv.filter(i => i.status !== "Paid");
    const withDate = paid.filter(i => i.paid_on);
    const onTime = withDate.filter(i => i.paid_on <= i.due), late = withDate.filter(i => i.paid_on > i.due);
    const noDate = paid.length - withDate.length;
    const od = open.filter(i => i.due < asOf), nd = open.filter(i => i.due >= asOf);
    const od90 = od.filter(i => days(i.due, asOf) > 90), od30 = od.filter(i => days(i.due, asOf) <= 30), odMid = od.filter(i => { const d = days(i.due, asOf); return d > 30 && d <= 90; });
    const avg = (rows, f) => rows.length ? sum(rows, f) / rows.length : 0;
    const node = (rows, extra = {}) => ({ n: rows.length, v: sum(rows, "total"), ...extra });
    out.process = {
      issued: node(inv), onTime: node(onTime, { d: avg(onTime, i => days(i.date, i.paid_on)) }), late: node(late, { d: avg(late, i => days(i.date, i.paid_on)), lateBy: avg(late, i => days(i.due, i.paid_on)) }),
      paidUnknown: noDate, notDue: node(nd), od30: node(od30), odMid: node(odMid), od90: node(od90),
      terms: avg(inv, i => days(i.date, i.due)), happy: withDate.length ? onTime.length / (withDate.length + od.length) : null,
      // the variant every invoice should follow, and the share that actually did
      variants: [["happy", onTime.length], ["late", late.length], ["overdue", od.length], ["open", nd.length]]
    };
  }

  /* ---- decomposition tree of overdue money (as in Power BI's decomposition tree) ---- */
  if (has("accounting")) {
    const od = inv.filter(i => i.status !== "Paid" && i.due < asOf);
    const city = by(od, i => cust[i.customer].city || "(no city)", i => +i.total);
    const tree = Object.entries(city).sort((x, y) => y[1] - x[1]).map(([c, v]) => {
      const kids = by(od.filter(i => (cust[i.customer].city || "(no city)") === c), i => i.customer, i => +i.total);
      return { name: c, v, kids: Object.entries(kids).sort((x, y) => y[1] - x[1]).slice(0, 6).map(([id, v]) => ({ id, name: cust[id].name, v })) , count: Object.keys(kids).length };
    });
    if (tree.length) out.decomp = { total: sum(od, "total"), tree: tree.slice(0, 6), rest: tree.slice(6).reduce((s, x) => s + x.v, 0) };
  }

  /* ---- collection priority matrix (Eisenhower and ICE scoring) ---- */
  if (has("accounting")) {
    const od = inv.filter(i => i.status !== "Paid" && i.due < asOf);
    const g = {}; od.forEach(i => { const x = g[i.customer] || (g[i.customer] = { id: i.customer, name: cust[i.customer].name, v: 0, n: 0, maxLate: 0 }); x.v += +i.total; x.n++; x.maxLate = Math.max(x.maxLate, days(i.due, asOf)); });
    const rev = by(inv, i => i.customer, i => +i.net);
    const pts = Object.values(g).map(x => ({ ...x, rev: rev[x.id] || 0, limit: +cust[x.id].credit_limit || 0 }));
    if (pts.length >= 3) {
      const vs = pts.map(p => p.v).sort((x, y) => x - y); const vMid = vs[Math.floor(vs.length * 0.75)] || vs[vs.length - 1];
      pts.forEach(p => { const big = p.v >= vMid, old = p.maxLate > 60; p.q = big && old ? "escalate" : big ? "call" : old ? "provision" : "automate"; });
      const q = k => pts.filter(p => p.q === k);
      out.matrix = { pts, vMid, quads: Object.fromEntries(["escalate", "call", "provision", "automate"].map(k => [k, { n: q(k).length, v: sum(q(k), "v") }])) };
    }
  }

  /* ---- whale curves: cumulative profit by customer and by product (cost-to-serve analysis) ---- */
  if (has("sales") && lines.length) {
    const gp = l => +l.amount - l.qty * prod[l.sku].cost;
    const curve = obj => {
      const arr = Object.entries(obj).sort((x, y) => y[1] - x[1]); const total = sum(arr, x => x[1]);
      let c = 0; const pts = arr.map(([k, v]) => { c += v; return c / total; });
      const peak = Math.max(...pts); const peakAt = pts.indexOf(peak) + 1;
      const top20 = pts[Math.max(0, Math.ceil(arr.length * 0.2) - 1)];
      return { pts, peak, peakAt, n: arr.length, total, top20, losers: arr.filter(x => x[1] < 0).map(([k, v]) => ({ k, v })), lossSum: -sum(arr.filter(x => x[1] < 0), x => x[1]) };
    };
    const custGP = by(lines, l => invById[l.invoice].customer, gp), skuGP = by(lines, l => l.sku, gp);
    out.whale = { cust: curve(custGP), sku: curve(skuGP), names: { cust: Object.fromEntries(Object.entries(cust).map(([k, c]) => [k, c.name])), sku: Object.fromEntries(Object.entries(prod).map(([k, p]) => [k, p.name])) } };
  }

  /* ---- growth-share matrix by category (BCG) ---- */
  if (has("sales") && lines.length) {
    const months = [...new Set(inv.map(i => i.date.slice(0, 7)))].sort();
    if (months.length >= 6) {
      const half = months[Math.floor(months.length / 2)];
      const g = {};
      lines.forEach(l => { const p = prod[l.sku], d = invById[l.invoice].date; const x = g[p.category] || (g[p.category] = { name: p.category, h1: 0, h2: 0, rev: 0, gp: 0, dead: 0, stock: 0 });
        x.rev += +l.amount; x.gp += +l.amount - l.qty * p.cost; if (d.slice(0, 7) < half) x.h1 += +l.amount; else x.h2 += +l.amount; });
      stock.forEach(s => { const p = prod[s.sku], x = g[p.category]; if (!x) return; const v = s.on_hand * p.cost; x.stock += v; if (s.on_hand > 0 && s.last_movement && days(s.last_movement, asOf) > 180) x.dead += v; });
      const cats = Object.values(g).filter(x => x.h1 > 0);
      const lead = Math.max(...cats.map(x => x.rev));
      // growth against the company's own trend, so a seasonal half-year does not paint every category red
      const tg = sum(cats, "h2") / sum(cats, "h1") - 1;
      cats.forEach(x => { x.growth = x.h2 / x.h1 - 1 - tg; x.share = x.rev / lead; x.margin = x.rev ? x.gp / x.rev : 0; });
      const gMid = 0;
      cats.forEach(x => { x.q = x.share >= 0.5 ? (x.growth >= gMid ? "star" : "cow") : (x.growth >= gMid ? "question" : "dog"); });
      out.bcg = { cats: cats.sort((p, q) => q.rev - p.rev), gMid, total: tg };
    }
  }

  /* ---- stock skyline: every product by ABC class and days of cover ---- */
  if (has("inventory") && stock.length) {
    const qty = by(lines, l => l.sku, l => +l.qty), rev = by(lines, l => l.sku, l => +l.amount);
    const total = sum(Object.values(rev), x => x); let c = 0;
    const ranked = Object.keys(prod).sort((x, y) => (rev[y] || 0) - (rev[x] || 0));
    const cls = {}; ranked.forEach(k => { c += rev[k] || 0; cls[k] = c / (total || 1) <= 0.8 ? "A" : c / (total || 1) <= 0.95 ? "B" : "C"; });
    const st = by(stock, s => s.sku, s => +s.on_hand), last = {}; stock.forEach(s => { if (s.last_movement && (!last[s.sku] || s.last_movement > last[s.sku])) last[s.sku] = s.last_movement; });
    const bars = ranked.map(k => { const daily = (qty[k] || 0) / 365, oh = st[k] || 0; const cover = daily ? oh / daily : (oh > 0 ? 999 : 0);
      const dead = oh > 0 && last[k] && days(last[k], asOf) > 180;
      return { sku: k, name: prod[k].name, cls: cls[k], cover, oh, value: oh * prod[k].cost, status: oh <= 0 && (qty[k] || 0) > 0 ? "out" : dead ? "dead" : cover > 120 ? "over" : "ok" }; });
    const cnt = s => bars.filter(b => b.status === s);
    out.sky = { bars, out: cnt("out").length, outA: bars.filter(b => b.status === "out" && b.cls === "A").length, dead: cnt("dead").length, over: cnt("over").length, ok: cnt("ok").length,
      deadV: sum(cnt("dead"), "value"), overV: sum(cnt("over"), "value"), A: bars.filter(b => b.cls === "A").length };
  }

  /* ---- profit tree and full-potential bridge (issue tree and full-potential plan) ---- */
  const lv = {
    collect: has("accounting") ? a.ar.overdue : 0,
    clear: has("inventory") ? a.stock.deadValue : 0,
    restock: has("sales") && has("inventory") ? a.stock.outMonthly * 3 * (a.grossMargin || 0.2) : 0,
    reprice: has("sales") ? a.belowCost.loss / 4 : 0
  };
  out.levers = lv;
  out.tree = {
    root: lv.collect + lv.clear + lv.restock * 0 + a.stock.outMonthly * 3 + lv.reprice,
    branches: [
      { k: "cash", t: ["Free trapped cash", "تحرير النقد المحبوس"], kids: [has("accounting") && { t: ["Collect overdue invoices", "تحصيل الفواتير المتأخرة"], v: a.ar.overdue }, has("inventory") && { t: ["Turn dead stock back into cash", "تحويل المخزون الراكد إلى نقد"], v: a.stock.deadValue }].filter(Boolean) },
      { k: "growth", t: ["Win back lost sales", "استعادة المبيعات الضائعة"], kids: [has("inventory") && a.stock.outs.length && { t: ["Refill best sellers that ran out", "إعادة تخزين الأكثر مبيعاً"], v: a.stock.outMonthly * 3 }].filter(Boolean) },
      { k: "margin", t: ["Stop margin leaks", "إيقاف تسرب الهامش"], kids: [a.belowCost.count && { t: ["Reprice items sold below cost", "إعادة تسعير ما يُباع تحت التكلفة"], v: a.belowCost.loss / 4 }].filter(Boolean) },
      { k: "risk", t: ["Remove compliance risk", "إزالة مخاطر الامتثال"], kids: [a.compliance.customers && COUNTRIES[country]?.einvoicing && { t: ["Fix buyer tax numbers before e-invoicing", "تصحيح أرقام المشترين الضريبية قبل الفوترة الإلكترونية"], v: a.compliance.value, risk: true }].filter(Boolean) }
    ].filter(b => b.kids.length)
  };
  return out;
}

/* the 90-day value, from lever settings (shares between 0 and 1) */
export function bridge(ins, a, s) {
  const steps = [
    { k: "collect", t: ["Collections", "التحصيل"], v: ins.levers.collect * s.collect },
    { k: "clear", t: ["Dead stock sold", "تصفية الراكد"], v: ins.levers.clear * s.clear * 0.7 },
    { k: "restock", t: ["Margin on refilled sales", "هامش المبيعات المستعادة"], v: ins.levers.restock * s.restock },
    { k: "reprice", t: ["Losses stopped", "خسائر متوقفة"], v: ins.levers.reprice * s.reprice }
  ].filter(x => ins.levers[x.k] > 0);
  return { steps, total: steps.reduce((t, x) => t + x.v, 0), start: ins.ccc?.cash ?? null };
}
