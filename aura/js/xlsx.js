/* Excel templates and uploads. ExcelJS is loaded only when the data step needs it. */
import { SCHEMAS } from "./engine.js";
import { COUNTRIES } from "../data/countries.js";

let lib;
async function X() {
  if (lib) return lib;
  await new Promise((res, rej) => { const s = document.createElement("script"); s.src = new URL("../vendor/exceljs.min.js", import.meta.url); s.onload = res; s.onerror = rej; document.head.append(s); });
  return (lib = window.ExcelJS);
}

const GOLD = "FFC9974A", INK = "FF14100A", BONE = "FFF4EFE6", MIST = "FF8A7F6E";

export async function templateFor(ds, country) {
  const ExcelJS = await X();
  const sch = SCHEMAS[ds], c = COUNTRIES[country];
  const wb = new ExcelJS.Workbook(); wb.creator = "AURA-VISION"; wb.created = new Date();

  const info = wb.addWorksheet("Instructions", { views: [{ showGridLines: false }] });
  info.columns = [{ width: 4 }, { width: 34 }, { width: 70 }];
  const line = (a, b, style) => { const r = info.addRow(["", a, b]); if (style) r.eachCell(cl => Object.assign(cl, style)); return r; };
  info.addRow([]);
  const t = info.addRow(["", `AURA-VISION template: ${sch.title}`]); t.font = { bold: true, size: 16, color: { argb: GOLD } };
  line("", `${c ? c.name + ", " + c.currency : ""}`).font = { color: { argb: MIST } };
  info.addRow([]);
  line("How to fill it", "One row per record on the sheet named Data. Delete the grey example row before you upload.");
  line("Required columns", "Headers in gold must be filled. The others help the analysis but can be left empty.");
  line("Dates", "Use YYYY-MM-DD, for example 2026-11-30.");
  line("Numbers", "Plain numbers, no currency symbol or thousands separator.");
  if (c && c.tax.type !== "none") line("Tax", `${c.tax.type} standard rate ${c.tax.standard}%${c.tax.reduced ? ", reduced " + c.tax.reduced.join("%, ") + "%" : ""}.`);
  if (country === "SA") line("VAT numbers", "15 digits, starting and ending with 3. Needed for standard tax invoices under ZATCA.");
  info.addRow([]);
  const ar = info.addRow(["", "طريقة التعبئة", "سطر واحد لكل سجل في ورقة Data. الأعمدة الذهبية إلزامية. احذف سطر المثال الرمادي قبل الرفع. التواريخ بصيغة YYYY-MM-DD."]);
  ar.alignment = { horizontal: "right", readingOrder: "rtl", wrapText: true };
  info.getColumn(3).alignment = { wrapText: true, vertical: "top" };
  info.eachRow(r => { r.getCell(2).font = { ...(r.getCell(2).font || {}), bold: true }; });

  const ws = wb.addWorksheet("Data", { views: [{ state: "frozen", ySplit: 1 }] });
  ws.columns = sch.cols.map(col => ({ header: col.label, key: col.key, width: Math.max(16, col.label.length + 6) }));
  const head = ws.getRow(1); head.height = 26;
  sch.cols.forEach((col, i) => {
    const cell = head.getCell(i + 1);
    cell.font = { bold: true, color: { argb: col.req ? INK : BONE } };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: col.req ? GOLD : "FF2A241C" } };
    cell.alignment = { vertical: "middle" };
    cell.note = [col.req ? "Required." : "Optional.", col.type === "date" ? "Date, YYYY-MM-DD." : col.type ? "Number." : "", col.list ? "Pick from the list." : "", col.ref ? `Must match a ${col.ref.replace(".", " ")} value.` : ""].filter(Boolean).join(" ");
  });
  const ex = ws.addRow(Object.fromEntries(sch.cols.map(col => [col.key, col.key === "vat" && country !== "SA" ? "" : col.ex])));
  ex.font = { italic: true, color: { argb: MIST } };
  sch.cols.forEach((col, i) => {
    const L = String.fromCharCode(65 + i), range = `${L}2:${L}5000`;
    if (col.list) ws.dataValidations.add(range, { type: "list", allowBlank: !col.req, formulae: [`"${col.list.join(",")}"`], showErrorMessage: true, errorTitle: col.label, error: `Pick one of: ${col.list.join(", ")}` });
    else if (col.type === "num" || col.type === "int") ws.dataValidations.add(range, { type: "decimal", operator: "greaterThanOrEqual", allowBlank: !col.req, formulae: [-1e12], showErrorMessage: true, error: "Numbers only" });
  });
  ws.autoFilter = { from: "A1", to: { row: 1, column: sch.cols.length } };
  const buf = await wb.xlsx.writeBuffer();
  return new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
}

/* Read an uploaded file. Works out which template it is from its headers. */
export async function readUpload(file) {
  let rows = [];
  if (/\.csv$/i.test(file.name)) {
    const text = await file.text();
    rows = parseCSV(text);
  } else {
    const ExcelJS = await X(); const wb = new ExcelJS.Workbook(); await wb.xlsx.load(await file.arrayBuffer());
    const ws = wb.getWorksheet("Data") || wb.worksheets.find(w => w.rowCount > 1) || wb.worksheets[0];
    ws.eachRow({ includeEmpty: false }, r => rows.push(r.values.slice(1).map(v => v && typeof v === "object" ? (v instanceof Date ? v.toISOString().slice(0, 10) : v.result ?? v.text ?? "") : v ?? "")));
  }
  if (!rows.length) return { ds: null, rows: [], name: file.name };
  const head = rows[0].map(h => String(h).trim().toLowerCase());
  let best = null, score = 0;
  for (const [ds, sch] of Object.entries(SCHEMAS)) {
    const hit = sch.cols.filter(c => head.includes(c.label.toLowerCase()) || head.includes(c.key)).length / sch.cols.length;
    if (hit > score) { score = hit; best = ds; }
  }
  if (!best || score < 0.5) return { ds: null, rows: [], name: file.name };
  const sch = SCHEMAS[best];
  const idx = sch.cols.map(c => head.findIndex(h => h === c.label.toLowerCase() || h === c.key));
  const out = rows.slice(1).map(r => Object.fromEntries(sch.cols.map((c, i) => [c.key, idx[i] >= 0 ? norm(r[idx[i]], c) : ""])))
    .filter(o => Object.values(o).some(v => v !== "" && v !== null))
    .filter(o => !sch.cols.every(c => String(o[c.key] ?? "") === String(c.ex ?? "")));   // drop the example row
  return { ds: best, rows: out, name: file.name };
}
function norm(v, c) {
  if (v === undefined || v === null) return "";
  if (c.type === "num" || c.type === "int") { const n = Number(String(v).replace(/[, ]/g, "")); return isNaN(n) ? String(v) : n; }
  if (c.type === "date" && typeof v === "number") return new Date(Math.round((v - 25569) * 864e5)).toISOString().slice(0, 10);
  return typeof v === "string" ? v.trim() : v;
}
function parseCSV(t) {
  const out = []; let row = [], f = "", q = false;
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (q) { if (ch === '"') { if (t[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += ch; }
    else if (ch === '"') q = true; else if (ch === ",") { row.push(f); f = ""; }
    else if (ch === "\n" || ch === "\r") { if (ch === "\r" && t[i + 1] === "\n") i++; row.push(f); out.push(row); row = []; f = ""; }
    else f += ch;
  }
  if (f || row.length) { row.push(f); out.push(row); }
  return out.filter(r => r.some(x => x !== ""));
}

/* The list of fixes, as a workbook the client can work through. */
export async function fixesWorkbook(issues) {
  const ExcelJS = await X(); const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Fixes", { views: [{ state: "frozen", ySplit: 1 }] });
  ws.columns = [{ header: "Priority", key: "sev", width: 12 }, { header: "File", key: "ds", width: 24 }, { header: "Row", key: "row", width: 8 }, { header: "Column", key: "col", width: 20 }, { header: "What to fix", key: "msg", width: 90 }];
  ws.getRow(1).eachCell(c => { c.font = { bold: true, color: { argb: INK } }; c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: GOLD } }; });
  issues.forEach(i => ws.addRow({ sev: i.sev === "critical" ? "Critical" : "Warning", ds: SCHEMAS[i.ds]?.title || i.ds, row: i.row >= 0 ? i.row + 2 : "", col: SCHEMAS[i.ds]?.cols.find(c => c.key === i.col)?.label || i.col, msg: i.msg }));
  return new Blob([await wb.xlsx.writeBuffer()], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
}

export function save(blob, name) { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
