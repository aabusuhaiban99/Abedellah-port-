/* The investor workbook: summary, one live model per country (assumptions drive formulas), rules with sources and the cases. */
import { COUNTRIES, CHECKED, SECTORS } from "./data.js";
import { casesFor } from "./engine.js";

let X;
async function excel() {
  if (X) return X;
  await new Promise((res, rej) => { const s = document.createElement("script"); s.src = new URL("../../aura/vendor/exceljs.min.js", import.meta.url); s.onload = res; s.onerror = rej; document.head.append(s); });
  return (X = window.ExcelJS);
}
const COB = "FF1F3BFF", INK = "FF0A0A0B", LIME = "FFC8FF2E", CREAM = "FFF2EEE4", AMB = "FFFFB020", MUTE = "FF6D6B66";
const money = '#,##0;(#,##0)';

export async function downloadPack(a) {
  const ExcelJS = await excel(), R = a.result;
  const wb = new ExcelJS.Workbook(); wb.creator = "WAYPOINT by Abedellah Abusuhaiban"; wb.created = new Date();
  const title = (ws, t, sub) => { ws.addRow([]); const r = ws.addRow(["", t]); r.font = { bold: true, size: 18, color: { argb: COB } }; if (sub) ws.addRow(["", sub]).font = { color: { argb: MUTE } }; ws.addRow([]); };
  const header = (row) => row.eachCell((c, i) => { if (i > 1) { c.font = { bold: true, color: { argb: "FFFFFFFF" } }; c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: INK } }; } });

  /* Summary */
  const s = wb.addWorksheet("Summary", { views: [{ showGridLines: false }] });
  s.columns = [{ width: 3 }, { width: 22 }, { width: 10 }, { width: 8 }, { width: 44 }, { width: 12 }, { width: 14 }, { width: 14 }, { width: 14 }, { width: 14 }];
  title(s, "WAYPOINT market-entry case", `${SECTORS[a.sector].name}${a.origin ? ", from " + COUNTRIES[a.origin].name : ""}. Rules checked ${CHECKED}. US dollars.`);
  header(s.addRow(["", "Country", "Verdict", "Score", "Entry mode", "Weeks to open", "Cash needed", "Break-even month", "Payback month", "5-year value"]));
  for (const o of R.order) {
    const r = s.addRow(["", COUNTRIES[o.d].name, { go: "Go", wait: "Wait", nogo: "No-go" }[o.verdict], o.score, o.mode.name, o.t.weeks, Math.round(o.m.need), o.m.breakEven || "None", o.m.payback || "None", Math.round(o.m.npv)]);
    r.getCell(3).fill = { type: "pattern", pattern: "solid", fgColor: { argb: o.verdict === "go" ? LIME : o.verdict === "wait" ? AMB : INK } };
    if (o.verdict === "nogo") r.getCell(3).font = { color: { argb: "FFFFFFFF" }, bold: true };
    [7, 10].forEach(i => r.getCell(i).numFmt = money);
  }
  s.addRow([]); s.addRow(["", "Route"]).font = { bold: true };
  R.route.forEach((r, i) => s.addRow(["", `${i + 1}. ${COUNTRIES[r.d].name}`, "", "", `Start month ${r.start}, open month ${r.openM}${r.breakM ? ", in profit month " + r.breakM : ""}`]));
  s.addRow([]); s.addRow(["", "This is a first view for a decision, not legal or tax advice. Confirm rules with a licensed adviser."]).font = { italic: true, color: { argb: MUTE } };

  /* One live model per country */
  for (const o of R.order) {
    const C = COUNTRIES[o.d], m = o.m, A = m.A, ws = wb.addWorksheet(C.name.slice(0, 28), { views: [{ showGridLines: false }] });
    ws.columns = [{ width: 3 }, { width: 34 }, ...Array(60).fill({ width: 11 })];
    title(ws, `${C.name}: ${o.mode.name}`, "Change the cobalt cells; the monthly model and totals recalculate.");
    const inp = [["Average price (US$)", A.price], ["Sales a month per site at full speed", A.volume], ["Gross margin", A.margin], ["Staff per site", A.staff], ["Cost per employee a month (US$)", A.wage],
      ["Square metres", A.sqm], ["Rent per sqm a year (US$)", A.rent], ["Other costs, share of revenue", A.otherPct], ["Months to full speed", A.ramp], ["Months until open", m.cfg.open], ["Corporate tax", C.tax.cit / 100], ["Opening cost (US$)", Math.round(m.capex / (m.share || 1))], ["Your share of profit", m.share]];
    const at = {};
    inp.forEach(([l, v], i) => { const r = ws.addRow(["", l, v]); const c = r.getCell(3); c.font = { bold: true, color: { argb: COB } }; c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: CREAM } };
      if (/margin|share|tax|Other/.test(l)) c.numFmt = "0%"; else if (/US\$/.test(l)) c.numFmt = money; at[i] = `$C$${r.number}`; });
    if (m.licensed) ws.addRow(["", m.licensed.fr ? "Franchise route: the sheet shows the operator's economics; your income is the royalty below." : "Distributor route: the sheet shows sales at full price; the distributor's discount is applied in revenue."]).font = { italic: true, color: { argb: MUTE } };
    ws.addRow([]);
    const sites = [1, 1, 2, 2, 3].map(x => a.sector === "tech" ? 1 + (x - 1) * 0.5 : x);
    const hm = ws.addRow(["", "Month", ...Array.from({ length: 60 }, (_, i) => i + 1)]); header(hm);
    const rn = hm.number, col = i => ws.getColumn(i + 3).letter;
    const line = (label, f) => { const r = ws.addRow(["", label]); for (let i = 0; i < 60; i++) { r.getCell(i + 3).value = { formula: f(i, col(i)) }; r.getCell(i + 3).numFmt = money; } return r.number; };
    const P = at[0], V = at[1], GM = at[2], ST = at[3], WG = at[4], SQ = at[5], RT = at[6], OT = at[7], RP = at[8], OP = at[9], TX = at[10], CX = at[11], SH = at[12];
    const rS = ws.addRow(["", "Sites"]); for (let i = 0; i < 60; i++) rS.getCell(i + 3).value = sites[Math.floor(i / 12)];
    const S = c => `${c}${rS.number}`;
    const rRamp = line("Share of full speed", (i, c) => `IF(${c}$${rn}<=${OP},0,1/(1+EXP(-((${c}$${rn}-${OP})-${RP}*0.55)/(${RP}*0.18))))`);
    ws.getRow(rRamp).eachCell((cl, k) => { if (k > 2) cl.numFmt = "0%"; });
    const disc = m.licensed && !m.licensed.fr ? 1 - m.licensed.distCut : 1;
    const rRev = line("Revenue", (i, c) => `${P}*${V}*${c}${rRamp}*${S(c)}*(1+0.03*${Math.floor(i / 12)})*${disc}`);
    const rGP = line("Gross profit", (i, c) => m.licensed && !m.licensed.fr ? `${c}${rRev}-${P}*${V}*${c}${rRamp}*${S(c)}*(1+0.03*${Math.floor(i / 12)})*(1-${GM})` : `${c}${rRev}*${GM}`);
    const rOp = line("Operating costs", (i, c) => `IF(${c}$${rn}<=${OP},${RT}*${SQ}/12+${ST}*${WG}*0.35+1500,${ST}*${WG}*${S(c)}+${RT}*${SQ}/12*${S(c)}+1500+${c}${rRev}*${OT})`);
    const rE = line("Profit before tax", (i, c) => `${c}${rGP}-${c}${rOp}`);
    const rT = line("Tax", (i, c) => `MAX(0,${c}${rE})*${TX}`);
    const rC = line("Opening spend", (i, c) => i === 0 ? `${CX}` : "0");
    const rF = line("Cash flow to you", (i, c) => `(${c}${rE}-${c}${rT}-${c}${rC})*${SH}`);
    const rCum = line("Cumulative cash", (i, c) => i === 0 ? `${c}${rF}` : `${col(i - 1)}${ws.lastRow.number + 0}+${c}${rF}`);
    // fix cumulative references (previous cell in the same row)
    const cumRow = ws.getRow(rCum); for (let i = 1; i < 60; i++) cumRow.getCell(i + 3).value = { formula: `${col(i - 1)}${rCum}+${col(i)}${rF}` };
    [rE, rF, rCum].forEach(n => ws.getRow(n).font = { bold: true });
    if (m.licensed && m.licensed.fr) {
      ws.addRow([]);
      line("Your royalty income (7%)", (i, c) => `${c}${rRev}*0.07`);
    }
    ws.addRow([]);
    ws.addRow(["", "WAYPOINT's own result (with franchise, partner and expansion effects)"]).font = { bold: true };
    [["Cash needed", Math.round(m.need)], ["Break-even month", m.breakEven || "None"], ["Payback month", m.payback || "None"], ["Five-year value at 15%", Math.round(m.npv)]].forEach(([l, v]) => { const r = ws.addRow(["", l, v]); if (typeof v === "number" && v > 1000) r.getCell(3).numFmt = money; });
  }

  /* Rules */
  const ru = wb.addWorksheet("Rules and sources", { views: [{ showGridLines: false }] });
  ru.columns = [{ width: 3 }, { width: 18 }, { width: 20 }, { width: 90 }, { width: 60 }];
  title(ru, "Rules by country", `Checked ${CHECKED}. Confirm with a licensed adviser before you commit.`);
  header(ru.addRow(["", "Country", "Topic", "Rule", "Source"]));
  for (const d of a.dests) {
    const C = COUNTRIES[d];
    [["Ownership", C.own.text, C.own.src], ["Set-up", C.setup.text, C.setup.src], ["Tax", C.tax.citText + ` VAT ${C.tax.vat}%.`, C.tax.src], ["Local hiring", C.local.text, C.local.src], ["Zones", C.free, []]]
      .forEach(([t, txt, src]) => { const r = ru.addRow(["", C.name, t, txt, src.map(s => s.t + " " + s.u).join("\n")]); r.alignment = { wrapText: true, vertical: "top" }; });
  }

  /* Cases */
  const ca = wb.addWorksheet("Cases", { views: [{ showGridLines: false }] });
  ca.columns = [{ width: 3 }, { width: 24 }, { width: 12 }, { width: 70 }, { width: 60 }, { width: 60 }];
  title(ca, "Who did this before", "Real entries with sources. No match means none is shown.");
  header(ca.addRow(["", "Company", "Outcome", "What happened", "Lesson", "Source"]));
  for (const c of casesFor(a.dests, a)) { const r = ca.addRow(["", c.name, c.outcome, c.what, c.lesson, c.src.map(s => s.u).join("\n")]); r.alignment = { wrapText: true, vertical: "top" }; }

  const buf = await wb.xlsx.writeBuffer();
  const url = URL.createObjectURL(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }));
  const link = document.createElement("a"); link.href = url; link.download = `WAYPOINT-${a.dests.join("-")}.xlsx`; document.body.append(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
}
