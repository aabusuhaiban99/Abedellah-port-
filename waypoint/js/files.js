/* Reads the client's files in the browser. CSV and Excel are parsed for monthly sales and margin;
   other files are listed for the pack. Nothing leaves the browser. */
let X;
async function excel() {
  if (X) return X;
  await new Promise((res, rej) => { const s = document.createElement("script"); s.src = new URL("../../aura/vendor/exceljs.min.js", import.meta.url); s.onload = res; s.onerror = rej; document.head.append(s); });
  return (X = window.ExcelJS);
}
const REV = /(net\s*)?(revenue|sales|turnover|amount|total|income|مبيعات|إيراد|ايراد|المبلغ)/i;
const COST = /(cogs|cost of|cost|direct|تكلفة|كلفة)/i;
const DATE = /(date|month|period|day|تاريخ|شهر)/i;
const SITE = /(branch|store|site|location|outlet|فرع)/i;

function parseCSV(text) {
  const rows = []; let row = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c; }
    else if (c === '"') q = true; else if (c === "," || c === ";" || c === "\t") { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(cell); rows.push(row); row = []; cell = ""; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.filter(r => r.some(x => String(x).trim()));
}
const num = v => { if (v == null) return NaN; if (typeof v === "number") return v; if (typeof v === "object" && v.result != null) return num(v.result); return parseFloat(String(v).replace(/[^\d.\-]/g, "")); };
const toDate = v => { if (v instanceof Date) return v; if (typeof v === "number" && v > 20000 && v < 80000) return new Date(Date.UTC(1899, 11, 30) + v * 864e5); const d = new Date(String(v)); return isNaN(d) ? null : d; };

/* Find the header row, the date, revenue and cost columns, then total by month. */
function analyseTable(rows) {
  const hi = rows.findIndex(r => r.some(c => REV.test(String(c))));
  if (hi < 0) return null;
  const head = rows[hi].map(c => String(c ?? "").trim());
  const ri = head.findIndex(h => REV.test(h) && !COST.test(h)), ci = head.findIndex(h => COST.test(h)), di = head.findIndex(h => DATE.test(h)), si = head.findIndex(h => SITE.test(h));
  if (ri < 0) return null;
  const by = new Map(), sites = new Set(); let rev = 0, cost = 0, n = 0;
  for (const r of rows.slice(hi + 1)) {
    const v = num(r[ri]); if (!isFinite(v)) continue; n++; rev += v;
    if (ci >= 0 && isFinite(num(r[ci]))) cost += num(r[ci]);
    if (si >= 0 && r[si]) sites.add(String(r[si]));
    const d = di >= 0 ? toDate(r[di]) : null; if (d) { const k = d.getUTCFullYear() * 100 + d.getUTCMonth(); by.set(k, (by.get(k) || 0) + v); }
  }
  if (!n) return null;
  const months = [...by.keys()].sort(), vals = months.map(k => by.get(k));
  const monthly = vals.length ? vals.reduce((s, x) => s + x, 0) / vals.length : rev / 12;
  const half = Math.floor(vals.length / 2), growth = vals.length >= 6 ? (vals.slice(half).reduce((s, x) => s + x, 0) / (vals.length - half)) / (vals.slice(0, half).reduce((s, x) => s + x, 0) / half) - 1 : null;
  const margin = cost > 0 && cost < rev ? +(1 - cost / rev).toFixed(3) : null;
  return { rows: n, months: vals.length, monthly, growth, margin, sites: sites.size || null, revCol: head[ri], costCol: ci >= 0 ? head[ci] : null };
}

export async function readFile(file) {
  const ext = (file.name.split(".").pop() || "").toLowerCase();
  try {
    if (ext === "csv") {
      const facts = analyseTable(parseCSV(await file.text()));
      return { name: file.name, kind: "CSV", facts, note: describe(facts) };
    }
    if (ext === "xlsx") {
      const ExcelJS = await excel(); const wb = new ExcelJS.Workbook(); await wb.xlsx.load(await file.arrayBuffer());
      let best = null;
      wb.eachSheet(ws => { const rows = []; ws.eachRow({ includeEmpty: false }, r => rows.push(r.values.slice(1))); const f = analyseTable(rows); if (f && (!best || f.rows > best.rows)) best = f; });
      return { name: file.name, kind: "XLSX", facts: best, note: describe(best) };
    }
    if (ext === "xls") return { name: file.name, kind: "XLS", note: "Old Excel format. Save it as .xlsx or .csv and I can read it." };
    return { name: file.name, kind: ext.toUpperCase() || "FILE", note: "Listed in your pack. I cannot read inside this format in the browser." };
  } catch (e) {
    return { name: file.name, kind: ext.toUpperCase(), note: "I could not read this file. Check it opens in Excel, then try again." };
  }
}
function describe(f) {
  if (!f) return "No sales or revenue column found. Name a column Sales or Revenue and try again.";
  const parts = [`${f.rows} rows read from "${f.revCol}"`];
  if (f.months) parts.push(`${f.months} months, about ${Math.round(f.monthly).toLocaleString("en-US")} a month`);
  if (f.growth != null) parts.push(`${f.growth >= 0 ? "up" : "down"} ${Math.abs(Math.round(f.growth * 100))}% in the later half`);
  if (f.margin) parts.push(`gross margin ${Math.round(f.margin * 100)}% from "${f.costCol}"`);
  return parts.join(", ") + ".";
}
