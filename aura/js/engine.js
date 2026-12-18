/* AURA-VISION engine. Everything here is plain arithmetic on the client's rows: no guessing.
   Every number keeps a pointer to the rows behind it, so the dashboard can show its working. */
import { COUNTRIES } from "../data/countries.js";
import { L } from "./i18n.js";

/* ---------- the data each app needs, shared by templates, checks and analysis ---------- */
export const SCHEMAS = {
  customers: { title: "Customers", apps: ["sales", "accounting", "crm"], cols: [
    { key: "id", label: "Customer code", req: true, ex: "C0001" },
    { key: "name", label: "Customer name", req: true, ex: "Al Faisal Markets" },
    { key: "vat", label: "VAT / tax number", taxid: true, ex: "300000000000003" },
    { key: "city", label: "City", req: true, ex: "Riyadh" },
    { key: "terms", label: "Payment terms (days)", req: true, type: "int", list: [0, 15, 30, 45, 60, 90], ex: 30 },
    { key: "credit_limit", label: "Credit limit", type: "num", ex: 100000 }] },
  products: { title: "Products", apps: ["sales", "inventory"], cols: [
    { key: "sku", label: "Product code", req: true, ex: "P-0001" },
    { key: "name", label: "Product name", req: true, ex: "Basmati rice 5kg" },
    { key: "category", label: "Category", req: true, ex: "Rice and grains" },
    { key: "uom", label: "Unit of measure", req: true, list: ["Piece", "Carton", "Case", "Bag", "Kg", "Litre", "Hour"], ex: "Carton" },
    { key: "cost", label: "Unit cost", req: true, type: "num", ex: 42.5 },
    { key: "price", label: "Sale price", req: true, type: "num", ex: 55 }] },
  invoices: { title: "Sales invoices (12 months)", apps: ["sales", "accounting"], cols: [
    { key: "id", label: "Invoice number", req: true, ex: "INV-2600001" },
    { key: "date", label: "Invoice date", req: true, type: "date", ex: "2026-01-15" },
    { key: "customer", label: "Customer code", req: true, ref: "customers.id", ex: "C0001" },
    { key: "net", label: "Amount before tax", req: true, type: "num", ex: 1000 },
    { key: "vat", label: "Tax amount", req: true, type: "num", ex: 150 },
    { key: "total", label: "Total", req: true, type: "num", ex: 1150 },
    { key: "due", label: "Due date", req: true, type: "date", ex: "2026-02-14" },
    { key: "status", label: "Status", req: true, list: ["Open", "Paid"], ex: "Open" },
    { key: "paid_on", label: "Paid on", type: "date", ex: "" }] },
  lines: { title: "Invoice lines", nokey: true, apps: ["sales", "inventory"], cols: [
    { key: "invoice", label: "Invoice number", req: true, ref: "invoices.id", ex: "INV-2600001" },
    { key: "sku", label: "Product code", req: true, ref: "products.sku", ex: "P-0001" },
    { key: "qty", label: "Quantity", req: true, type: "num", ex: 10 },
    { key: "price", label: "Unit price", req: true, type: "num", ex: 55 },
    { key: "amount", label: "Line amount", req: true, type: "num", ex: 550 }] },
  stock: { title: "Stock on hand", nokey: true, apps: ["inventory"], cols: [
    { key: "sku", label: "Product code", req: true, ref: "products.sku", ex: "P-0001" },
    { key: "warehouse", label: "Warehouse", req: true, ex: "Main" },
    { key: "on_hand", label: "Quantity on hand", req: true, type: "num", ex: 120 },
    { key: "last_movement", label: "Last movement date", type: "date", ex: "2026-11-02" }] },
  trial: { title: "Trial balance", apps: ["accounting"], cols: [
    { key: "code", label: "Account code", req: true, ex: "1100" },
    { key: "name", label: "Account name", req: true, ex: "Cash and bank" },
    { key: "debit", label: "Debit", type: "num", ex: 1000 },
    { key: "credit", label: "Credit", type: "num", ex: 0 }] },
  leads: { title: "Leads and opportunities", apps: ["crm"], cols: [
    { key: "id", label: "Opportunity code", req: true, ex: "OP-001" },
    { key: "customer", label: "Customer or prospect", req: true, ex: "Al Faisal Markets" },
    { key: "stage", label: "Stage", req: true, list: ["New", "Qualified", "Proposal", "Negotiation", "Won", "Lost"], ex: "Proposal" },
    { key: "value", label: "Expected value", req: true, type: "num", ex: 250000 },
    { key: "close", label: "Expected close date", type: "date", ex: "2027-02-01" },
    { key: "owner", label: "Salesperson", req: true, ex: "Omar" }] },
  employees: { title: "Employees", apps: ["hr", "projects"], cols: [
    { key: "id", label: "Employee code", req: true, ex: "E001" },
    { key: "name", label: "Full name", req: true, ex: "Omar Saleh" },
    { key: "department", label: "Department", req: true, ex: "Sales" },
    { key: "nationality", label: "Nationality", req: true, ex: "Saudi" },
    { key: "start", label: "Start date", req: true, type: "date", ex: "2022-03-01" },
    { key: "salary", label: "Monthly gross salary", req: true, type: "num", ex: 9500 },
    { key: "leave", label: "Leave balance (days)", type: "num", ex: 12 }] },
  projects: { title: "Projects", apps: ["projects"], cols: [
    { key: "id", label: "Project code", req: true, ex: "PR-01" },
    { key: "name", label: "Project name", req: true, ex: "Warehouse fit-out" },
    { key: "customer", label: "Customer code", ref: "customers.id", ex: "C0001" },
    { key: "billing", label: "Billing model", req: true, list: ["Fixed price", "Time and materials", "Milestones"], ex: "Milestones" },
    { key: "budget", label: "Budget", req: true, type: "num", ex: 400000 },
    { key: "invoiced", label: "Invoiced to date", type: "num", ex: 150000 }] },
  timesheets: { title: "Timesheets", nokey: true, apps: ["projects", "hr"], cols: [
    { key: "employee", label: "Employee code", req: true, ref: "employees.id", ex: "E001" },
    { key: "project", label: "Project code", req: true, ref: "projects.id", ex: "PR-01" },
    { key: "date", label: "Date", req: true, type: "date", ex: "2026-11-02" },
    { key: "hours", label: "Hours", req: true, type: "num", ex: 7.5 }] }
};
const TITLES_AR = { customers: "العملاء", products: "المنتجات", invoices: "فواتير المبيعات (12 شهراً)", lines: "بنود الفواتير", stock: "المخزون المتوفر", trial: "ميزان المراجعة", leads: "العملاء المحتملون والفرص", employees: "الموظفون", projects: "المشاريع", timesheets: "سجلات الوقت" };
export const dsTitle = ds => L(SCHEMAS[ds]?.title || ds, TITLES_AR[ds]);
export const datasetsFor = apps => Object.keys(SCHEMAS).filter(k => SCHEMAS[k].apps.some(a => apps.has(a)));

/* ---------- checks ---------- */
const isDate = v => /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(new Date(v));
export function taxIdCheck(country, v) {
  const s = String(v ?? "").replace(/\s/g, "");
  if (!s) return { ok: false, msg: "missing", ar: "مفقود" };
  if (country === "SA") {
    if (!/^\d+$/.test(s)) return { ok: false, msg: "has characters that are not digits", ar: "يحتوي على رموز غير رقمية" };
    if (s.length !== 15) return { ok: false, msg: `has ${s.length} digits; Saudi VAT numbers have 15`, ar: `من ${s.length} خانة، والرقم الضريبي السعودي من 15 خانة` };
    if (s[0] !== "3" || s[14] !== "3") return { ok: false, msg: "should start and end with 3", ar: "يجب أن يبدأ وينتهي بالرقم 3" };
  } else if (country === "AE" && !/^\d{15}$/.test(s)) return { ok: false, msg: `has ${s.length} characters; UAE TRNs have 15 digits`, ar: `من ${s.length} خانة، ورقم التسجيل الضريبي الإماراتي من 15 خانة` };
  return { ok: true };
}

export function validate(data, country) {
  const issues = []; const add = (sev, ds, row, col, msg) => issues.push({ sev, ds, row, col, msg });
  const keys = {};
  for (const [ds, rows] of Object.entries(data)) {
    const sch = SCHEMAS[ds]; if (!sch || !Array.isArray(rows)) continue;
    keys[ds] = {};
    const first = sch.cols[0].key;
    rows.forEach((row, i) => {
      for (const c of sch.cols) {
        const v = row[c.key];
        const empty = v === undefined || v === null || v === "";
        if (empty) { if (c.req) add(c.key === "city" ? "warning" : "critical", ds, i, c.key, L(`${c.label} is empty`, `الحقل "${c.label}" فارغ`)); continue; }
        if ((c.type === "num" || c.type === "int") && isNaN(Number(v))) add("critical", ds, i, c.key, L(`${c.label} "${v}" is not a number`, `القيمة "${v}" في "${c.label}" ليست رقماً`));
        if (c.type === "date" && !isDate(v)) add("critical", ds, i, c.key, L(`${c.label} "${v}" is not a date (use YYYY-MM-DD)`, `القيمة "${v}" في "${c.label}" ليست تاريخاً (استخدم YYYY-MM-DD)`));
        if (c.list && !c.list.map(String).includes(String(v))) add("warning", ds, i, c.key, L(`${c.label} "${v}" is not one of the allowed values`, `القيمة "${v}" في "${c.label}" ليست من القيم المسموحة`));
      }
      const k = row[first]; if (!sch.nokey && k !== undefined && k !== "") { if (keys[ds][k] !== undefined) add("critical", ds, i, first, L(`${sch.cols[0].label} ${k} appears twice`, `الرمز ${k} مكرر`)); else keys[ds][k] = i; }
    });
  }
  // tax numbers and look-alike duplicates
  if (data.customers) {
    const byVat = {}, byName = {};
    data.customers.forEach((c, i) => {
      if (country && COUNTRIES[country]?.tax.type !== "none") {
        const t = taxIdCheck(country, c.vat);
        if (!t.ok) add(t.msg === "missing" ? "warning" : "critical", "customers", i, "vat", t.msg === "missing" ? L(`No VAT number for ${c.name}: their invoices can only be simplified invoices`, `لا يوجد رقم ضريبي للعميل ${c.name}: لا يمكن إصدار إلا فواتير مبسطة له`) : L(`VAT number for ${c.name} ${t.msg}`, `الرقم الضريبي للعميل ${c.name} ${t.ar}`));
      }
      if (c.vat) { if (byVat[c.vat] !== undefined && data.customers[byVat[c.vat]].id !== c.id) add("warning", "customers", i, "vat", L(`${c.id} has the same VAT number as ${data.customers[byVat[c.vat]].id}: likely the same customer twice`, `للعميل ${c.id} نفس الرقم الضريبي للعميل ${data.customers[byVat[c.vat]].id}: غالباً العميل نفسه مسجل مرتين`)); else byVat[c.vat] = i; }
      const nk = (c.name + "|" + c.city).toLowerCase();
      if (byName[nk] !== undefined && !(c.vat && data.customers[byName[nk]].vat === c.vat)) add("warning", "customers", i, "name", L(`${c.name} in ${c.city} looks like ${data.customers[byName[nk]].id}`, `العميل ${c.name} في ${c.city} يشبه ${data.customers[byName[nk]].id}`)); else byName[nk] = i;
    });
  }
  // references between files
  for (const [ds, rows] of Object.entries(data)) {
    const sch = SCHEMAS[ds]; if (!sch || !Array.isArray(rows)) continue;
    for (const c of sch.cols.filter(c => c.ref)) {
      const [tds, tkey] = c.ref.split("."); if (!data[tds]) continue;
      const set = new Set(data[tds].map(x => String(x[tkey])));
      const bad = rows.map((x, i) => [x, i]).filter(([x]) => x[c.key] && !set.has(String(x[c.key])));
      bad.forEach(([x, i]) => add("critical", ds, i, c.key, L(`${c.label} ${x[c.key]} is not in your ${SCHEMAS[tds].title.toLowerCase()} file`, `الرمز ${x[c.key]} غير موجود في ملف ${dsTitle(tds)}`)));
    }
  }
  // arithmetic and tax rate
  const rate = COUNTRIES[country]?.tax.standard;
  (data.invoices || []).forEach((v, i) => {
    if (Math.abs(+v.net + +v.vat - +v.total) > 0.05) add("critical", "invoices", i, "total", L(`Invoice ${v.id}: before-tax plus tax does not equal the total`, `الفاتورة ${v.id}: المبلغ قبل الضريبة مع الضريبة لا يساوي الإجمالي`));
    if (rate && +v.net > 0 && Math.abs(+v.vat / +v.net * 100 - rate) > 0.6) add("warning", "invoices", i, "vat", L(`Invoice ${v.id}: tax is ${(v.vat / v.net * 100).toFixed(1)}%, standard rate is ${rate}%`, `الفاتورة ${v.id}: الضريبة ${(v.vat / v.net * 100).toFixed(1)}% والنسبة الأساسية ${rate}%`));
  });
  (data.products || []).forEach((p, i) => { if (+p.price < +p.cost) add("warning", "products", i, "price", L(`${p.sku} sells at ${fmt(p.price, 2)} but costs ${fmt(p.cost, 2)}`, `المنتج ${p.sku} يُباع بـ ${fmt(p.price, 2)} وتكلفته ${fmt(p.cost, 2)}`)); });
  if (data.trial) {
    const d = sum(data.trial, "debit"), c = sum(data.trial, "credit");
    if (Math.abs(d - c) > 1) add("critical", "trial", -1, "debit", L(`Trial balance is out by ${fmt(Math.abs(d - c))}: debits ${fmt(d)}, credits ${fmt(c)}`, `ميزان المراجعة غير متوازن بفارق ${fmt(Math.abs(d - c))}: المدين ${fmt(d)} والدائن ${fmt(c)}`));
    const ar = data.trial.find(t => /receivable/i.test(t.name));
    if (ar && data.invoices) {
      const open = sum(data.invoices.filter(x => x.status === "Open"), "total");
      if (Math.abs(ar.debit - open) > 1000) add("warning", "trial", data.trial.indexOf(ar), "debit", L(`Receivables in the trial balance (${fmt(ar.debit)}) are ${fmt(ar.debit - open)} higher than your open invoices (${fmt(open)})`, `الذمم المدينة في ميزان المراجعة (${fmt(ar.debit)}) أعلى بـ ${fmt(ar.debit - open)} من فواتيرك المفتوحة (${fmt(open)})`));
    }
  }
  const rows = Object.values(data).filter(Array.isArray).reduce((a, x) => a + x.length, 0);
  const crit = issues.filter(x => x.sev === "critical").length, warn = issues.length - crit;
  const affected = new Set(issues.map(x => x.ds + ":" + x.row)).size;
  const critRows = new Set(issues.filter(x => x.sev === "critical").map(x => x.ds + ":" + x.row)).size;
  const weighted = (critRows + 0.4 * (affected - critRows)) / Math.max(rows, 1);
  const score = Math.max(0, Math.min(100, Math.round(100 - Math.min(60, crit * 2.2 + warn * 0.8) - 40 * Math.min(1, weighted))));
  return { issues, crit, warn, rows, score };
}

/* ---------- analysis ---------- */
const sum = (a, k) => a.reduce((s, x) => s + (+x[k] || 0), 0);
export const fmt = (n, d = 0) => Number(n).toLocaleString("en-US", { maximumFractionDigits: d, minimumFractionDigits: d });
const daysBetween = (a, b) => Math.round((new Date(b) - new Date(a)) / 864e5);

export function analyze(data, apps, country) {
  const cur = COUNTRIES[country]?.currency || "";
  const asOf = data.asOf || new Date().toISOString().slice(0, 10);
  const out = { cur, asOf, kpis: [], findings: [], series: {} };
  const custIds = new Set((data.customers || []).map(c => c.id));
  const custName = Object.fromEntries((data.customers || []).map(c => [c.id, c.name]));
  const inv = (data.invoices || []).filter(i => custIds.has(i.customer));

  // revenue
  const revenue = sum(inv, "net");
  const byMonth = {}; inv.forEach(i => { const m = i.date.slice(0, 7); byMonth[m] = (byMonth[m] || 0) + +i.net; });
  out.series.revenue = Object.entries(byMonth).sort();
  const byCust = {}; inv.forEach(i => byCust[i.customer] = (byCust[i.customer] || 0) + +i.net);
  const ranked = Object.entries(byCust).sort((a, b) => b[1] - a[1]);
  const top5 = ranked.slice(0, 5).map(x => x[0]); const top5Share = ranked.slice(0, 5).reduce((a, x) => a + x[1], 0) / revenue;
  out.revenue = revenue; out.top5Share = top5Share;

  // receivables
  const open = inv.filter(i => i.status === "Open");
  const ar = sum(open, "total");
  const buckets = [[L("Not due", "لم يستحق"), -1e9, 0], [L("1 to 30", "1 إلى 30"), 1, 30], [L("31 to 60", "31 إلى 60"), 31, 60], [L("61 to 90", "61 إلى 90"), 61, 90], [L("Over 90", "أكثر من 90"), 91, 1e9]].map(([label, lo, hi]) => {
    const rows = open.filter(i => { const late = daysBetween(i.due, asOf); return late >= lo && late <= hi; });
    return { label, amount: sum(rows, "total"), count: rows.length };
  });
  const overdueRows = open.filter(i => i.due < asOf); const overdue = sum(overdueRows, "total");
  const dso = revenue ? ar / (revenue * (1 + (COUNTRIES[country]?.tax.standard || 0) / 100)) * 365 : 0;
  const odByCust = {}; overdueRows.forEach(i => odByCust[i.customer] = (odByCust[i.customer] || 0) + +i.total);
  const odRanked = Object.entries(odByCust).sort((a, b) => b[1] - a[1]);
  const topOverdue = odRanked.filter(([c]) => top5.includes(c)).reduce((a, x) => a + x[1], 0);
  const billed = sum(inv, "total"), paid = sum(inv.filter(i => i.status === "Paid"), "total");
  out.flow = { billed, paid, notDue: ar - overdue, overdue, overdueTop5: topOverdue, overdueRest: overdue - topOverdue, top5: top5.map(id => ({ name: custName[id], amount: odByCust[id] || 0, revenue: byCust[id] })) };
  out.ar = { ar, overdue, dso, buckets, odRanked: odRanked.slice(0, 8).map(([c, a]) => ({ id: c, name: custName[c], amount: a, revenue: byCust[c] || 0 })) };

  // products, margin, stock
  const prod = Object.fromEntries((data.products || []).map(p => [p.sku, p]));
  const invIds = new Set(inv.map(i => i.id));
  const lines = (data.lines || []).filter(l => invIds.has(l.invoice) && prod[l.sku]);
  const skuRev = {}, skuQty = {}; lines.forEach(l => { skuRev[l.sku] = (skuRev[l.sku] || 0) + +l.amount; skuQty[l.sku] = (skuQty[l.sku] || 0) + +l.qty; });
  const cogs = lines.reduce((a, l) => a + l.qty * prod[l.sku].cost, 0);
  out.grossMargin = revenue ? (revenue - cogs) / revenue : 0;
  const belowCost = (data.products || []).filter(p => +p.price < +p.cost);
  const belowLoss = belowCost.reduce((a, p) => a + (skuQty[p.sku] || 0) * (p.cost - p.price), 0);
  const stock = (data.stock || []).filter(s => prod[s.sku]);
  const stockValue = stock.reduce((a, s) => a + s.on_hand * prod[s.sku].cost, 0);
  const dead = stock.filter(s => s.on_hand > 0 && s.last_movement && daysBetween(s.last_movement, asOf) > 180);
  const deadValue = dead.reduce((a, s) => a + s.on_hand * prod[s.sku].cost, 0);
  const skuRank = Object.entries(skuRev).sort((a, b) => b[1] - a[1]).map(x => x[0]);
  const top20 = new Set(skuRank.slice(0, 20));
  const outs = stock.filter(s => top20.has(s.sku) && s.on_hand <= 0);
  const outMonthly = outs.reduce((a, s) => a + (skuRev[s.sku] || 0) / 12, 0);
  const daysStock = cogs ? stockValue / (cogs / 365) : 0;
  out.stock = { value: stockValue, deadValue, deadCount: dead.length, outs: outs.map(s => ({ sku: s.sku, name: prod[s.sku].name, monthly: (skuRev[s.sku] || 0) / 12, rank: skuRank.indexOf(s.sku) + 1 })), outMonthly, daysStock };
  out.belowCost = { count: belowCost.length, loss: belowLoss, items: belowCost.map(p => ({ sku: p.sku, name: p.name, cost: p.cost, price: p.price, qty: skuQty[p.sku] || 0 })) };
  // cash in stock by category
  const cat = {}; stock.forEach(s => { const p = prod[s.sku]; cat[p.category] = cat[p.category] || { value: 0, dead: 0 }; cat[p.category].value += s.on_hand * p.cost; if (dead.includes(s)) cat[p.category].dead += s.on_hand * p.cost; });
  out.series.stockByCat = Object.entries(cat).sort((a, b) => b[1].value - a[1].value);

  // compliance: B2B invoices to customers without a valid tax number
  const badVat = new Set((data.customers || []).filter(c => !taxIdCheck(country, c.vat).ok).map(c => c.id));
  const exposed = inv.filter(i => badVat.has(i.customer));
  out.compliance = { customers: badVat.size, invoices: exposed.length, value: sum(exposed, "total") };

  // ---- findings, each a conclusion with its money, its evidence and the tool that solves it ----
  const F = out.findings; const has = a => apps.has(a);
  if (has("sales") && has("accounting") && overdue) {
    const share = topOverdue / overdue;
    F.push({ id: "cash", apps: ["sales", "accounting"], impact: overdue,
      title: share > 0.4 ? L(`Cash is trapped in your biggest customers: ${Math.round(share * 100)}% of overdue money sits with your top 5`, `النقد محبوس لدى أكبر عملائك: ${Math.round(share * 100)}% من المبالغ المتأخرة لدى أكبر 5 عملاء`) : L(`${cur} ${fmt(overdue)} of invoices are overdue`, `فواتير بقيمة ${fmt(overdue)} ${cur} متأخرة السداد`),
      body: L(`You are owed ${cur} ${fmt(ar)}, of which ${cur} ${fmt(overdue)} is past due. It takes you ${Math.round(dso)} days on average to turn a sale into cash.`, `لك لدى العملاء ${fmt(ar)} ${cur}، منها ${fmt(overdue)} ${cur} تجاوزت موعد الاستحقاق. تحتاج في المتوسط إلى ${Math.round(dso)} يوماً لتحويل البيع إلى نقد.`),
      tool: L("ICE scoring", "تقييم ICE"), screen: "ice-eisenhower", tool_why: L("Ranks every overdue account by impact, confidence and ease, so collectors start where the money comes back fastest.", "يرتب كل حساب متأخر حسب الأثر والثقة وسهولة التحصيل، ليبدأ فريق التحصيل حيث يعود المال أسرع."),
      evidence: { cols: [L("Invoice", "الفاتورة"), L("Customer", "العميل"), L("Due", "الاستحقاق"), L("Days late", "أيام التأخير"), L("Amount", "المبلغ")], rows: overdueRows.sort((a, b) => a.due < b.due ? -1 : 1).slice(0, 200).map(i => [i.id, custName[i.customer], i.due, daysBetween(i.due, asOf), fmt(i.total, 2)]) },
      actions: [L("Call the two largest overdue accounts this week with a dated payment plan", "اتصل بأكبر حسابين متأخرين هذا الأسبوع واتفق على خطة سداد بتواريخ محددة"), L("Stop new credit above limit for accounts over 60 days late", "أوقف الائتمان الجديد فوق الحد للحسابات المتأخرة أكثر من 60 يوماً"), L("Send statements automatically on day 1, 15 and 30 past due", "أرسل كشوف الحساب تلقائياً في اليوم 1 و15 و30 بعد الاستحقاق")] });
  }
  if (has("sales") && has("inventory") && outs.length) {
    F.push({ id: "outs", apps: ["sales", "inventory"], impact: outMonthly * 3,
      title: L(`${outs.length} of your 20 best sellers are out of stock`, `${outs.length} من أكثر 20 منتجاً مبيعاً نفدت من المخزون`),
      body: L(`They brought in ${cur} ${fmt(outMonthly)} a month. Every month without them risks that revenue and the customers who buy them.`, `كانت تحقق ${fmt(outMonthly)} ${cur} شهرياً. كل شهر بدونها يعرّض هذه الإيرادات والعملاء الذين يشترونها للخطر.`),
      tool: L("80/20 analysis", "تحليل 80/20"), screen: "pareto", tool_why: L("Splits products into A, B and C by sales. A items get automatic reorder, C items stop tying up cash.", "يقسم المنتجات إلى A وB وC حسب المبيعات. منتجات A تُعاد طلبها تلقائياً، ومنتجات C تتوقف عن حبس النقد."),
      evidence: { cols: [L("Rank", "الترتيب"), L("Product", "المنتج"), L("Name", "الاسم"), L("Monthly sales", "المبيعات الشهرية"), L("On hand", "المتوفر")], rows: out.stock.outs.map(o => [o.rank, o.sku, o.name, fmt(o.monthly), 0]) },
      actions: [L("Raise purchase orders for the out-of-stock A items today", "أصدر أوامر شراء لمنتجات A النافدة اليوم"), L("Set minimum stock for the top 20 at 3 weeks of sales", "حدد حداً أدنى للمخزون لأفضل 20 منتجاً يغطي 3 أسابيع من المبيعات"), L("Review A items weekly, B monthly, C quarterly", "راجع منتجات A أسبوعياً وB شهرياً وC كل ربع سنة")] });
  }
  if (has("inventory") && deadValue) {
    F.push({ id: "dead", apps: has("accounting") ? ["inventory", "accounting"] : ["inventory"], impact: deadValue,
      title: L(`${cur} ${fmt(Math.round(deadValue / 1000) * 1000)} is sitting in stock that has not moved for six months`, `${fmt(Math.round(deadValue / 1000) * 1000)} ${cur} محبوسة في مخزون لم يتحرك منذ ستة أشهر`),
      body: L(`${dead.length} products have not sold in over 180 days. You hold ${Math.round(daysStock)} days of stock overall.`, `${dead.length} منتجاً لم يُبع منذ أكثر من 180 يوماً. لديك مخزون يكفي ${Math.round(daysStock)} يوماً إجمالاً.`),
      tool: L("BCG matrix", "مصفوفة BCG"), screen: "bcg", tool_why: L("Separates categories worth investing in from the ones to clear.", "يفصل الفئات التي تستحق الاستثمار عن تلك التي يجب تصفيتها."),
      evidence: { cols: [L("Product", "المنتج"), L("Category", "الفئة"), L("On hand", "المتوفر"), L("Last moved", "آخر حركة"), L("Value at cost", "القيمة بالتكلفة")], rows: dead.map(s => [s.sku, prod[s.sku].category, s.on_hand, s.last_movement, fmt(s.on_hand * prod[s.sku].cost)]) },
      actions: [L("Bundle or discount dead stock to recover cash before it expires", "اعرض المخزون الراكد في حزم أو بخصم لاسترداد النقد قبل انتهاء صلاحيته"), L("Freeze purchasing on the dead items", "أوقف شراء المنتجات الراكدة"), L("Agree returns with the two biggest suppliers of these lines", "اتفق على إرجاعات مع أكبر موردَين لهذه الأصناف")] });
  }
  if (has("sales") && belowCost.length) {
    F.push({ id: "margin", apps: ["sales", "inventory"].filter(has), impact: belowLoss,
      title: L(`${belowCost.length} products are sold below cost`, `${belowCost.length} منتجات تُباع بأقل من تكلفتها`), stakeLabel: L("Lost in 12 months", "الخسارة خلال 12 شهراً"),
      body: L(`You lost ${cur} ${fmt(belowLoss)} on them over 12 months, before any overhead.`, `خسرت عليها ${fmt(belowLoss)} ${cur} خلال 12 شهراً، قبل احتساب أي مصاريف عامة.`),
      tool: L("Value chain", "سلسلة القيمة"), screen: "value-chain", tool_why: L("Shows where price and cost are set, so the leak is fixed at the source.", "يبين أين يُحدد السعر والتكلفة، فيُعالج التسرب من مصدره."),
      evidence: { cols: [L("Product", "المنتج"), L("Name", "الاسم"), L("Cost", "التكلفة"), L("Price", "السعر"), L("Units sold", "الكمية المباعة")], rows: out.belowCost.items.map(p => [p.sku, p.name, fmt(p.cost, 2), fmt(p.price, 2), fmt(p.qty)]) },
      actions: [L("Reprice or delist the below-cost items", "أعد تسعير المنتجات التي تُباع بأقل من تكلفتها أو أوقفها"), L("Lock price lists so sales cannot go under cost without approval", "اقفل قوائم الأسعار كي لا يُباع بأقل من التكلفة دون موافقة")] });
  }
  if (country === "SA" && out.compliance.customers) {
    F.push({ id: "zatca", apps: ["sales", "accounting"].filter(has), impact: out.compliance.value * 0.05,
      title: L(`${out.compliance.customers} customers would fail ZATCA Phase 2 checks today`, `${out.compliance.customers} عملاء لن يجتازوا فحوصات المرحلة الثانية من زاتكا اليوم`), stake: out.compliance.value, stakeLabel: L("Invoices that would be rejected", "فواتير سترفض"),
      body: L(`Their VAT numbers are missing or wrong, on ${out.compliance.invoices} invoices worth ${cur} ${fmt(out.compliance.value)}. Standard tax invoices need a valid buyer VAT number.`, `أرقامهم الضريبية مفقودة أو خاطئة، على ${out.compliance.invoices} فاتورة بقيمة ${fmt(out.compliance.value)} ${cur}. الفاتورة الضريبية القياسية تتطلب رقماً ضريبياً صحيحاً للمشتري.`),
      tool: L("Kotter's 8 steps", "خطوات كوتر الثماني"), screen: "kotter", tool_why: L("Plans the change so sales, finance and customers are ready before integration, not after.", "يخطط للتغيير بحيث تكون المبيعات والمالية والعملاء جاهزين قبل الربط، لا بعده."),
      evidence: { cols: [L("Customer", "العميل"), L("Name", "الاسم"), L("VAT number", "الرقم الضريبي"), L("Problem", "المشكلة")], rows: (data.customers || []).filter(c => badVat.has(c.id)).map(c => { const t = taxIdCheck(country, c.vat); return [c.id, c.name, c.vat || L("(empty)", "(فارغ)"), L(t.msg, t.ar)]; }) },
      actions: [L("Collect and verify the missing VAT numbers before integration", "اجمع الأرقام الضريبية الناقصة وتحقق منها قبل الربط"), L("Block saving a B2B customer without a valid VAT number", "امنع حفظ عميل منشأة دون رقم ضريبي صحيح")], deadline: "2027-02-01" });
  }
  F.sort((a, b) => b.impact - a.impact);

  out.kpis = [
    has("sales") && { id: "rev", label: L("Revenue, 12 months", "الإيرادات، 12 شهراً"), value: revenue, money: true },
    has("accounting") && { label: L("Owed to you", "مستحق لك"), value: ar, money: true, sub: L(`${cur} ${fmt(overdue)} overdue`, `منها ${fmt(overdue)} ${cur} متأخرة`) },
    has("accounting") && { label: L("Days to get paid", "أيام التحصيل"), value: Math.round(dso), sub: L("Average, all customers", "المتوسط لجميع العملاء") },
    has("inventory") && { label: L("Cash in stock", "النقد في المخزون"), value: stockValue, money: true, sub: L(`${Math.round(daysStock)} days of stock`, `مخزون يكفي ${Math.round(daysStock)} يوماً`) },
    has("sales") && { label: L("Gross margin", "هامش الربح الإجمالي"), value: Math.round(out.grossMargin * 1000) / 10, pct: true, sub: L("On goods sold", "على البضاعة المباعة") }
  ].filter(Boolean);

  // the three-line answer, written from the top findings
  out.answer = F.slice(0, 3).map(f => f.title);
  out.unlock = F.reduce((a, f) => a + f.impact, 0);
  return out;
}

/* what-if: money back from three levers */
export function simulate(a, { collect = 0.3, clear = 0.5, recovery = 0.7, restock = 1 } = {}) {
  const cash = a.ar.overdue * collect;
  const stock = a.stock.deadValue * clear * recovery;
  const sales = a.stock.outMonthly * restock * 3;
  return { cash, stock, sales, total: cash + stock + sales };
}
