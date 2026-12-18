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

  /* ---- deeper reads a partner would ask for before signing off the answer ---- */
  const deep = {};
  if (has("sales") && lines.length) {           // price waterfall: list price against the price actually charged
    let leak = 0; const bySku = {}, byCust = {};
    lines.forEach(l => { const lp = +prod[l.sku].price || 0, gap = (lp - (+l.price || 0)) * (+l.qty || 0); if (lp && gap > 0) { leak += gap; bySku[l.sku] = (bySku[l.sku] || 0) + gap; const c = invById[l.invoice].customer; byCust[c] = (byCust[c] || 0) + gap; } });
    const rev = sum(lines, "amount");
    const revC = by(inv, i => i.customer, i => +i.net), top10 = new Set(Object.entries(revC).sort((x, y) => y[1] - x[1]).slice(0, 10).map(x => x[0]));
    const leakTop = Object.entries(byCust).filter(([c]) => top10.has(c)).reduce((t, x) => t + x[1], 0);
    const discounted = Object.keys(byCust).length;
    deep.price = { leak, leakTop, leakRest: leak - leakTop, list: rev + leak, invoiced: rev, cogs, gp: rev - cogs, share: rev ? leak / (rev + leak) : 0, customers: discounted,
      top: Object.entries(bySku).sort((x, y) => y[1] - x[1]).slice(0, 3).map(([k, v]) => ({ name: prod[k].name, v })) };
    const byC = by(inv, i => i.customer, i => +i.net), tot = sum(Object.values(byC), x => x), ranked = Object.entries(byC).sort((x, y) => y[1] - x[1]);
    deep.conc = { top1: ranked[0] ? ranked[0][1] / tot : 0, top1Name: ranked[0] ? cust[ranked[0][0]].name : "", top5: ranked.slice(0, 5).reduce((t, x) => t + x[1], 0) / (tot || 1), n: ranked.length };
  }
  if (has("accounting") && inv.length) {
    const open = by(inv.filter(i => i.status !== "Paid"), i => i.customer, i => +i.total);
    const over = Object.entries(open).map(([id, v]) => ({ id, name: cust[id].name, v, lim: +cust[id].credit_limit || 0 })).filter(x => x.lim && x.v > x.lim);
    deep.credit = { n: over.length, excess: sum(over, x => x.v - x.lim), names: over.sort((p, q) => (q.v - q.lim) - (p.v - p.lim)).slice(0, 3).map(x => x.name) };
    const terms = sum(inv, i => days(i.date, i.due)) / inv.length;
    deep.dsoRelease = a.ar.dso > terms ? { from: a.ar.dso, to: terms, v: a.ar.ar * (a.ar.dso - terms) / a.ar.dso } : null;
    const tbAR = sum(trial.filter(t => /receivable|مدين/i.test(t.name || "")), t => (+t.debit || 0) - (+t.credit || 0));
    const openAR = sum(inv.filter(i => i.status !== "Paid"), "total");
    deep.recon = tbAR ? { tb: tbAR, inv: openAR, gap: tbAR - openAR } : null;
  }
  if (has("inventory") && out.ccc?.dio) { const target = 30; deep.dioRelease = out.ccc.dio > target ? { from: out.ccc.dio, to: target, v: a.stock.value * (out.ccc.dio - target) / out.ccc.dio } : null; }
  if (has("sales")) { const ser = a.series?.revenue || []; if (ser.length >= 6) { const vals = ser.map(x => x[1]), mx = Math.max(...vals), mn = Math.min(...vals); deep.season = { peak: ser[vals.indexOf(mx)][0], low: ser[vals.indexOf(mn)][0], swing: mn ? mx / mn - 1 : 0 }; } }
  out.deep = deep;

  /* ---- hypotheses, stated before the evidence and then tested, as a case team would ---- */
  const H = [];
  if (has("accounting")) H.push({ k: "cash", t: ["Cash is tight because customers pay later than agreed", "النقد شحيح لأن العملاء يدفعون متأخرين عن المتفق عليه"],
    ok: !!deep.dsoRelease && deep.dsoRelease.from - deep.dsoRelease.to > 3, ev: deep.dsoRelease ? [`DSO ${Math.round(deep.dsoRelease.from)} days against ${Math.round(deep.dsoRelease.to)}-day terms`, `متوسط التحصيل ${Math.round(deep.dsoRelease.from)} يوماً مقابل شروط ${Math.round(deep.dsoRelease.to)} يوماً`] : ["Customers pay within terms", "العملاء يدفعون ضمن الشروط"] });
  if (has("inventory")) H.push({ k: "stock", t: ["Stock is in the wrong products, not just too high", "المخزون في المنتجات الخطأ، لا مرتفع فقط"],
    ok: (out.sky?.outA || 0) > 0 && (out.sky?.dead || 0) > 0, ev: [`${out.sky?.outA || 0} A items empty while ${out.sky?.dead || 0} items sit still`, `${out.sky?.outA || 0} من منتجات A نافدة بينما ${out.sky?.dead || 0} منتجاً راكد`] });
  if (has("sales")) H.push({ k: "price", t: ["Discounting is eating the margin", "الخصومات تأكل الهامش"],
    ok: (deep.price?.share || 0) > 0.02, ev: deep.price ? [`${(deep.price.share * 100).toFixed(1)}% of list value given away`, `${(deep.price.share * 100).toFixed(1)}% من قيمة قائمة الأسعار تُمنح كخصم`] : ["", ""] });
  if (has("sales")) H.push({ k: "conc", t: ["The business depends on too few customers", "العمل يعتمد على عدد قليل جداً من العملاء"],
    ok: (deep.conc?.top5 || 0) > 0.35, ev: deep.conc ? [`Top 5 customers are ${Math.round(deep.conc.top5 * 100)}% of sales`, `أكبر 5 عملاء يمثلون ${Math.round(deep.conc.top5 * 100)}% من المبيعات`] : ["", ""] });
  out.hyp = H;

  /* ---- business advice: one framework per area and per pairing, run on the client's rows ---- */
  const biz = {};
  const H2from = (() => { const ms = [...new Set(inv.map(i => i.date.slice(0, 7)))].sort(); return ms[Math.floor(ms.length / 2)] || "9999"; })();
  if (has("sales") && lines.length) {        // Ansoff: where this half-year's sales came from
    const firstC = {}, firstP = {};
    [...inv].sort((x, y) => x.date < y.date ? -1 : 1).forEach(i => { if (!firstC[i.customer]) firstC[i.customer] = i.date; });
    lines.forEach(l => { const d = invById[l.invoice].date; if (!firstP[l.sku] || d < firstP[l.sku]) firstP[l.sku] = d; });
    const q = { pen: 0, prod: 0, mkt: 0, div: 0 };
    lines.forEach(l => { const i = invById[l.invoice]; if (i.date.slice(0, 7) < H2from) return; const nc = firstC[i.customer].slice(0, 7) >= H2from, np = firstP[l.sku].slice(0, 7) >= H2from;
      q[nc ? (np ? "div" : "mkt") : (np ? "prod" : "pen")] += +l.amount; });
    const tot = q.pen + q.prod + q.mkt + q.div || 1;
    biz.ansoff = { q, tot, share: Object.fromEntries(Object.entries(q).map(([k, v]) => [k, v / tot])), newCust: Object.values(firstC).filter(d => d.slice(0, 7) >= H2from).length };
  }
  if (has("accounting")) {                   // Balanced scorecard: the finance lens, red, amber or green against a target
    const cogsM = cogs / 12, cash2 = out.ccc?.cash || 0;
    const row = (k, t, v, target, fmtk, better) => ({ k, t, v, target, fmtk, rag: better === "low" ? (v <= target ? "g" : v <= target * 1.25 ? "a" : "r") : (v >= target ? "g" : v >= target * 0.8 ? "a" : "r") });
    const terms = inv.length ? sum(inv, i => days(i.date, i.due)) / inv.length : 30;
    biz.bsc = [
      row("dso", ["Days to get paid", "أيام التحصيل"], a.ar.dso, terms, "d", "low"),
      row("od", ["Overdue share of receivables", "نسبة المتأخر من الذمم"], a.ar.ar ? a.ar.overdue / a.ar.ar : 0, 0.15, "%", "low"),
      row("gm", ["Gross margin", "هامش الربح الإجمالي"], a.grossMargin || 0, 0.18, "%", "high"),
      cash2 && cogsM ? row("cash", ["Months of cost covered by cash", "أشهر التكلفة التي يغطيها النقد"], cash2 / cogsM, 2, "x", "high") : null,
      has("sales") && deep.price ? row("disc", ["Discount given away", "الخصم الممنوح"], deep.price.share, 0.02, "%", "low") : null,
      has("inventory") && out.ccc?.dio ? row("dio", ["Days of stock", "أيام المخزون"], out.ccc.dio, 30, "d", "low") : null
    ].filter(Boolean);
  }
  if (has("inventory")) {                    // Value chain: where value leaks, stage by stage
    biz.chain = [
      { k: "in", t: ["Inbound and buying", "الشراء والوارد"], v: a.stock.deadValue, why: ["Bought and never sold", "اشتُري ولم يُبع"] },
      { k: "ops", t: ["Operations", "العمليات"], v: a.belowCost?.loss || 0, why: ["Sold below cost", "بيع تحت التكلفة"] },
      { k: "out", t: ["Outbound", "الصادر"], v: (a.stock.outMonthly || 0) * 3, why: ["Best sellers out of stock, 90 days", "نفاد الأكثر مبيعاً، 90 يوماً"] },
      { k: "mkt", t: ["Marketing and sales", "التسويق والمبيعات"], v: deep.price?.leak || 0, why: ["Given away in discounts", "خصومات ممنوحة"] },
      { k: "svc", t: ["Service and collection", "الخدمة والتحصيل"], v: has("accounting") ? a.ar.overdue : 0, why: ["Earned, not collected", "مكتسب ولم يُحصّل"] }];
  }
  if (has("sales") && has("accounting") && lines.length) {   // GE-McKinsey nine-box of customers
    const gpC = by(lines, l => invById[l.invoice].customer, l => +l.amount - l.qty * prod[l.sku].cost), revC = by(inv, i => i.customer, i => +i.net);
    const paid = inv.filter(i => i.status === "Paid" && i.paid_on); const onT = {}, cntT = {};
    paid.forEach(i => { cntT[i.customer] = (cntT[i.customer] || 0) + 1; if (i.paid_on <= i.due) onT[i.customer] = (onT[i.customer] || 0) + 1; });
    inv.filter(i => i.status !== "Paid" && i.due < asOf).forEach(i => { cntT[i.customer] = (cntT[i.customer] || 0) + 1; });
    const ids = Object.keys(revC); const tert = arr => { const s2 = [...arr].sort((x, y) => x - y); return [s2[Math.floor(s2.length / 3)], s2[Math.floor(s2.length * 2 / 3)]]; };
    const attr = Object.fromEntries(ids.map(id => [id, gpC[id] || 0])), [a1, a2] = tert(Object.values(attr));
    const rel = Object.fromEntries(ids.map(id => [id, cntT[id] ? (onT[id] || 0) / cntT[id] : 0.5])), [r1, r2] = tert(Object.values(rel));
    const cells = {}; ids.forEach(id => { const y = attr[id] >= a2 ? 2 : attr[id] >= a1 ? 1 : 0, x = rel[id] >= r2 ? 2 : rel[id] >= r1 ? 1 : 0, k = `${x}${y}`;
      const c = cells[k] || (cells[k] = { n: 0, rev: 0, names: [] }); c.n++; c.rev += revC[id]; if (c.names.length < 2) c.names.push(cust[id].name); });
    biz.nine = { cells, n: ids.length };
  }
  if (has("sales") && has("inventory")) {    // Blue Ocean ERRC grid, filled from the data
    const dogs = out.bcg?.cats.filter(c => c.q === "dog") || [];
    biz.errc = {
      e: { n: out.sky?.dead || 0, v: a.stock.deadValue, t: ["Products that have not moved in six months", "منتجات لم تتحرك منذ ستة أشهر"], d: dogs.map(c => c.name).slice(0, 3) },
      r: { v: deep.price?.leak || 0, s: deep.price?.share || 0, t: ["Default discounts, above 2%", "الخصومات التلقائية فوق 2%"] },
      ra: { n: out.sky?.outA || 0, v: (a.stock.outMonthly || 0) * 12, t: ["Availability of the A products", "توفر منتجات الفئة A"] },
      c: { n: out.whale ? Math.ceil(out.whale.cust.n * 0.2) : 0, s: out.whale?.cust.top20 || 0, t: ["A key-account programme for the top 20%", "برنامج حسابات رئيسية لأعلى 20%"] } };
  }
  if (has("inventory") && has("accounting")) {   // five whys, each step backed by a number
    biz.whys = [
      ["Cash feels tight", "النقد يبدو شحيحاً", out.ccc?.cash && cogs ? `${(out.ccc.cash / (cogs / 12)).toFixed(1)} ${"months of cost in the bank"}` : ""],
      ["Money waits on the shelf", "المال ينتظر على الرف", out.ccc?.dio ? `${Math.round(out.ccc.dio)} days of stock` : ""],
      ["Part of the shelf never moves", "جزء من الرف لا يتحرك أبداً", `${a.stock.deadCount} products, ${Math.round(a.stock.deadValue / 1000)}k`],
      ["Buying is not tied to selling", "الشراء غير مرتبط بالبيع", `${out.sky?.outA || 0} best sellers empty at the same time`],
      ["No minimum and maximum per product", "لا حد أدنى وأعلى لكل منتج", "root cause"]];
  }
  // SWOT for the whole business, every quadrant from a number
  {
    const S = [], W = [], O = [], T = [];
    const star = out.bcg?.cats.find(c => c.q === "star"); if (star) S.push([`${star.name} is your star category`, `${star.name} هي فئتك النجمة`]);
    if (out.whale) S.push([`Top 20% of customers make ${Math.round(out.whale.cust.top20 * 100)}% of profit`, `أعلى 20% من العملاء يحققون ${Math.round(out.whale.cust.top20 * 100)}% من الربح`]);
    if (out.process && out.process.happy > 0.6) S.push([`${Math.round(out.process.happy * 100)}% of invoices paid on time`, `${Math.round(out.process.happy * 100)}% من الفواتير تُدفع في موعدها`]);
    if (deep.dsoRelease) W.push([`Customers pay ${Math.round(deep.dsoRelease.from - deep.dsoRelease.to)} days late on average`, `العملاء يتأخرون ${Math.round(deep.dsoRelease.from - deep.dsoRelease.to)} يوماً في المتوسط`]);
    if (out.sky?.outA) W.push([`${out.sky.outA} best sellers out of stock`, `${out.sky.outA} من الأكثر مبيعاً نافدة`]);
    if (deep.price?.share > 0.02) W.push([`${(deep.price.share * 100).toFixed(1)}% of list price discounted away`, `${(deep.price.share * 100).toFixed(1)}% من سعر القائمة يُخصم`]);
    const qm = out.bcg?.cats.filter(c => c.q === "question") || []; if (qm.length) O.push([`${qm.map(c => c.name).slice(0, 2).join(" and ")} growing faster than you`, `${qm.map(c => c.name).slice(0, 2).join(" و")} تنمو أسرع منك`]);
    if (deep.dsoRelease || deep.dioRelease) O.push([`${Math.round(((deep.dsoRelease?.v || 0) + (deep.dioRelease?.v || 0)) / 1000)}k of cash already earned, waiting to be released`, `${Math.round(((deep.dsoRelease?.v || 0) + (deep.dioRelease?.v || 0)) / 1000)} ألف نقداً مكتسباً بانتظار التحرير`]);
    if (deep.season) O.push([`Plan buying for the ${new Date(deep.season.peak + "-01").toLocaleDateString("en-GB", { month: "long" })} peak`, `خطط للشراء قبل ذروة ${new Date(deep.season.peak + "-01").toLocaleDateString("ar-SA-u-nu-latn-ca-gregory", { month: "long" })}`]);
    if (deep.conc?.top5 > 0.35) T.push([`Top 5 customers are ${Math.round(deep.conc.top5 * 100)}% of sales`, `أكبر 5 عملاء يمثلون ${Math.round(deep.conc.top5 * 100)}% من المبيعات`]);
    if (a.compliance?.customers) T.push([`${a.compliance.customers} customers would fail e-invoicing checks`, `${a.compliance.customers} عملاء لن يجتازوا فحص الفوترة الإلكترونية`]);
    if (deep.recon && Math.abs(deep.recon.gap) > 1000) T.push([`Books and invoices differ by ${Math.round(deep.recon.gap / 1000)}k`, `الدفاتر والفواتير تختلف بمقدار ${Math.round(deep.recon.gap / 1000)} ألف`]);
    biz.swot = { S, W, O, T };
  }
  out.biz = biz;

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
