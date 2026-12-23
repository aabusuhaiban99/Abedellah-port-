/* WAYPOINT engine. Turns the client's answers into a feasibility case for each destination:
   unit economics, a 60-month cash model, break-even, payback, NPV, sensitivity, entry mode, time to open,
   risk, a verdict and an order of entry. Every assumption it makes is returned so the page can show it. */
import { COUNTRIES, SECTORS, CASES } from "./data.js";

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const avg = r => (r[0] + r[1]) / 2;
// share of a country's people living in the cities a new business would open in first (working figures)
const CITY_SHARE = { SA: 0.33, AE: 0.62, QA: 0.9, KW: 0.8, BH: 0.9, OM: 0.36, JO: 0.45, EG: 0.21 };
const SEGMENT = { all: 0.55, young: 0.32, families: 0.4, affluent: 0.14, business: 1 };
const RENT_FACTOR = { food: 1, retail: 1, tech: 0.42, trade: 0.16 };
const FIT_PER_SQM = { food: 1100, retail: 650, tech: 160, trade: 240 };
const RAMP = { food: 9, retail: 10, tech: 16, trade: 12 };   // months to reach mature volume

/* Detect what the client described, in English or Arabic. */
export function readIdea(text = "") {
  const t = " " + text.toLowerCase() + " ";
  const score = {}; for (const [k, s] of Object.entries(SECTORS)) score[k] = s.words.reduce((n, w) => n + (t.includes(w) ? 1 : 0), 0);
  const sector = Object.entries(score).sort((a, b) => b[1] - a[1])[0];
  const b2b = /\b(b2b|businesses|companies|clients|corporate|enterprise|government|شركات|مؤسسات|حكوم)/.test(t);
  const money = [...t.matchAll(/(?:\$|usd|jd|jod|sar|aed|qar|kwd|bhd|omr|egp|دينار|ريال|درهم|جنيه)\s?([\d.,]+)|([\d.,]+)\s?(?:\$|usd|jd|jod|sar|aed|qar|kwd|bhd|omr|egp|dinar|riyal|dirham|دينار|ريال|درهم|جنيه)/g)]
    .map(m => parseFloat((m[1] || m[2]).replace(/,/g, ""))).filter(x => x > 0);
  const W = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, "واحد": 1, "سنتين": 2, "ثلاث": 3, "أربع": 4, "اربع": 4, "خمس": 5, "ست": 6, "سبع": 7, "ثماني": 8, "تسع": 9, "عشر": 10 };
  const nw = "(\\d+|" + Object.keys(W).join("|") + ")";
  const yM = t.match(new RegExp(nw + "\\s?(?:years?|yrs|سنوات|سنين|سنة)")), bM = t.match(new RegExp(nw + "\\s?(?:[a-z\u0600-\u06ff]+\\s){0,2}(?:branches|stores|shops|coffee shops|cafes|cafés|restaurants|locations|outlets|فروع|فرع|محلات)"));
  const toN = s => s == null ? null : /\d/.test(s) ? +s : W[s];
  const years = yM ? toN(yM[1]) : null;
  const branches = bM ? toN(bM[1]) : null;
  const gov = /government|ministry|tender|حكوم|وزار|مناقص/.test(t);
  return { sector: sector[1] > 0 ? sector[0] : null, confidence: sector[1], b2b, money, years, branches, gov, words: text.trim().split(/\s+/).filter(Boolean).length };
}

/* The model for one destination. a = answers in US dollars. */
export function model(dest, a, over = {}) {
  const C = COUNTRIES[dest], S = SECTORS[a.sector], O = COUNTRIES[a.origin] || null;
  const oG = O ? O.gdppc : 12000;
  const elastic = { tech: 0.4, food: 0.32, retail: 0.25, trade: 0.12 }[a.sector];
  const mode = entryMode(dest, a);
  const priceIdx = clamp(Math.pow(C.gdppc / oG, elastic), 0.45, 2.2);
  const comp = C.risk.comp + (a.sector === "food" ? 0.08 : 0);
  const demandIdx = clamp(1.08 - comp * 0.3, 0.6, 1.2);
  const A = {
    price: over.price ?? +(a.price * priceIdx).toFixed(2),
    volume: over.volume ?? Math.round(a.volume * demandIdx),
    margin: over.margin ?? a.margin,
    staff: over.staff ?? a.staff,
    wage: over.wage ?? Math.round((a.sector === "tech" ? C.wage.pro : a.sector === "trade" ? (C.wage.front + C.wage.pro) / 2 : C.wage.front) * (1 + C.local.burden * 0.12)),
    sqm: over.sqm ?? a.sqm,
    rent: over.rent ?? Math.round(C.rentPsmUSD * RENT_FACTOR[a.sector]),
    otherPct: over.otherPct ?? (a.sector === "food" ? 0.14 : a.sector === "retail" ? 0.11 : 0.09),
    ramp: RAMP[a.sector]
  };
  const sites = [1, 1, 2, 2, 3].map(x => a.sector === "tech" ? 1 + (x - 1) * 0.5 : x);
  const setupUSD = avg(C.setup.costUSD);
  const fit = FIT_PER_SQM[a.sector] * A.sqm * clamp(C.rentPsmUSD / 600, 0.45, 1.5);
  const visas = C.fx && ["SA", "AE", "QA", "KW", "BH", "OM"].includes(dest) ? A.staff * 2200 : A.staff * 600;
  const monthlyFixed = s => A.staff * A.wage * s + (A.rent * A.sqm / 12) * s + 1500 * clamp(C.rentPsmUSD / 600, 0.4, 1.4);
  const capexOne = setupUSD + fit + visas + (A.rent * A.sqm / 12) * 3;
  /* How the money flows depends on the entry mode:
     owned: you run the sites. partner: you run them but keep only your share.
     franchise: the operator runs the sites; you earn an opening fee and a royalty on their sales and fund a small support team.
     distributor: the distributor buys from you at a discount and sells; you fund a market manager and stock. */
  const M = { owned: 1, freezone: 1, qfc: 1, kdipa: 1, partner: dest === "JO" ? 0.5 : 0.49, franchise: 0, distributor: 0 }[mode.id] ?? 1;
  const months = [], cfg = { open: Math.round(timeToOpen(dest, a).weeks / 4.345), mode: mode.id, share: M };
  let cum = 0, cumE = 0, breakEven = null, payback = null, peakNeed = 0;
  if (mode.id === "franchise" || mode.id === "distributor") return licensed(dest, a, A, C, mode, cfg, sites, setupUSD, priceIdx, demandIdx);
  for (let m = 1; m <= 60; m++) {
    const y = Math.ceil(m / 12) - 1, s = sites[y], prevS = m > 12 ? sites[Math.ceil((m - 12) / 12) - 1] : 1;
    let capex = m === 1 ? capexOne : 0;
    if (m > 1 && (m - 1) % 12 === 0 && s > prevS) capex += (fit + visas * 0.5 + setupUSD * 0.15) * (s - prevS);
    const age = m - cfg.open;   // months since the doors opened
    const ramp = age <= 0 ? 0 : 1 / (1 + Math.exp(-(age - A.ramp * 0.55) / (A.ramp * 0.18)));
    const rev = A.price * A.volume * ramp * s * (1 + 0.03 * y);
    const gp = rev * A.margin;
    // before opening: rent on the site, a core team and admin
    const opex = age <= 0 ? (A.rent * A.sqm / 12) + A.staff * A.wage * 0.35 + 1500 : monthlyFixed(s) + rev * A.otherPct;
    const ebitda = gp - opex;
    cumE += ebitda; const tax = Math.max(0, Math.min(ebitda, cumE)) * C.tax.cit / 100;   // losses carried forward
    const cf = (ebitda - tax - capex) * M;
    cum += cf; peakNeed = Math.min(peakNeed, cum);
    if (breakEven === null && ebitda > 0 && m > 2) breakEven = m;
    if (payback === null && cum > 0 && m > 2) payback = m;
    months.push({ m, rev, gp, opex, ebitda, tax, capex, cf, cum, sites: s });
  }
  const years = [0, 1, 2, 3, 4].map(y => { const ms = months.slice(y * 12, y * 12 + 12); const sum = k => ms.reduce((n, r) => n + r[k], 0);
    return { y: y + 1, rev: sum("rev"), gp: sum("gp"), opex: sum("opex"), ebitda: sum("ebitda"), tax: sum("tax"), capex: sum("capex"), cf: sum("cf"), sites: ms[0].sites }; });
  const r = Math.pow(1.15, 1 / 12) - 1;
  const npv = months.reduce((n, x) => n + x.cf / Math.pow(1 + r, x.m), 0) + months[59].ebitda * 12 * 2.5 / Math.pow(1.15, 5) * 0.5;
  const irr = irrOf(months.map(x => x.cf));
  return { dest, A, priceIdx, demandIdx, share: M, capex: capexOne * M, capexParts: { setup: setupUSD, fit, visas, deposit: (A.rent * A.sqm / 12) * 3 }, need: -peakNeed, months, years, breakEven, payback, npv, irr, cfg };
}

/* Franchise and distributor routes: little capital, a share of someone else's sales. */
function licensed(dest, a, A, C, mode, cfg, sites, setupUSD, priceIdx, demandIdx) {
  const fr = mode.id === "franchise";
  const fee = fr ? 30000 : 0, royalty = fr ? 0.07 : 0, distCut = fr ? 0 : a.sector === "trade" ? 0.12 : 0.3;
  const team = fr ? 1 : 1, wage = C.wage.pro;
  const capexOne = (fr ? 25000 : 8000) + (fr ? 0 : A.price * A.volume * (1 - A.margin) * 2) + team * 2200;
  const months = []; let cum = 0, cumE = 0, peak = 0, breakEven = null, payback = null;
  const partnerSites = sites.map(s => s * (fr ? 1.5 : 1));
  for (let m = 1; m <= 60; m++) {
    const y = Math.ceil(m / 12) - 1, s = partnerSites[y], prevS = m > 12 ? partnerSites[Math.ceil((m - 12) / 12) - 1] : 0;
    const age = m - cfg.open, ramp = age <= 0 ? 0 : 1 / (1 + Math.exp(-(age - A.ramp * 0.55) / (A.ramp * 0.18)));
    const sales = A.price * A.volume * ramp * s * (1 + 0.03 * y);
    const rev = fr ? sales * royalty + ((m === cfg.open + 1 ? s : (m > 1 && (m - 1) % 12 === 0 && s > prevS ? s - prevS : 0)) * fee) : sales * (1 - distCut);
    const gp = fr ? rev : rev - sales * (1 - A.margin);
    const opex = team * wage * 1.25 + 1200 + (fr ? 0 : rev * 0.04);
    const ebitda = gp - opex; cumE += ebitda; const tax = Math.max(0, Math.min(ebitda, cumE)) * C.tax.cit / 100, capex = m === 1 ? capexOne : 0;
    const cf = ebitda - tax - capex; cum += cf; peak = Math.min(peak, cum);
    if (breakEven === null && ebitda > 0 && m > 2) breakEven = m;
    if (payback === null && cum > 0 && m > 2) payback = m;
    months.push({ m, rev, gp, opex, ebitda, tax, capex, cf, cum, sites: s, sales });
  }
  const years = [0, 1, 2, 3, 4].map(y => { const ms = months.slice(y * 12, y * 12 + 12); const sum = k => ms.reduce((n, r) => n + r[k], 0);
    return { y: y + 1, rev: sum("rev"), gp: sum("gp"), opex: sum("opex"), ebitda: sum("ebitda"), tax: sum("tax"), capex: sum("capex"), cf: sum("cf"), sites: ms[0].sites, sales: sum("sales") }; });
  const r = Math.pow(1.15, 1 / 12) - 1;
  const npv = months.reduce((n, x) => n + x.cf / Math.pow(1 + r, x.m), 0) + months[59].ebitda * 12 * 2.5 / Math.pow(1.15, 5) * 0.5;
  return { dest, A, priceIdx, demandIdx, share: 1, licensed: { fr, fee, royalty, distCut, team }, capex: capexOne, capexParts: fr ? { setup: 25000, visas: team * 2200 } : { setup: 8000, stock: capexOne - 8000 - team * 2200, visas: team * 2200 },
    need: -peak, months, years, breakEven, payback, npv, irr: irrOf(months.map(x => x.cf)), cfg };
}

function irrOf(cfs) {
  let lo = -0.99, hi = 1.5;
  const f = r => cfs.reduce((n, c, i) => n + c / Math.pow(1 + r, (i + 1) / 12), 0);
  if (f(lo) * f(hi) > 0) return null;
  for (let i = 0; i < 80; i++) { const mid = (lo + hi) / 2; if (f(lo) * f(mid) <= 0) hi = mid; else lo = mid; }
  return (lo + hi) / 2;
}

/* How long until the doors open, by stage. */
export function timeToOpen(dest, a) {
  const C = COUNTRIES[dest], S = SECTORS[a.sector];
  let setup = avg(C.setup.weeks), fit = avg(S.fitWeeks), hire = 4 + (C.local.burden > 0.6 ? 2 : 0);
  const mode = entryMode(dest, a);
  if (mode.id === "franchise" || mode.id === "distributor") { setup = 3; hire = 2; }
  if (mode.id === "kdipa") setup = 22;
  const stages = [
    { k: "legal", label: "Entity and licence", weeks: setup },
    { k: "site", label: a.sector === "tech" ? "Office and systems" : a.sector === "trade" ? "Warehouse and import registration" : "Site, fit-out and permits", weeks: fit },
    { k: "team", label: "Hiring and visas", weeks: hire }
  ];
  // site work and hiring overlap: hiring runs in the last part of the fit-out
  const weeks = Math.round(setup + fit + Math.max(0, hire - fit * 0.5));
  return { weeks, stages, mode };
}

/* The entry-mode decision tree. Returns the route and the reason in plain words. */
export function entryMode(dest, a) {
  const C = COUNTRIES[dest], own = a.own || "open", big = a.budget >= 8000000;
  const R = (id, name, why) => ({ id, name, why });
  if (dest === "SA" && (a.sector === "retail" || a.sector === "trade") && !big)
    return own === "full"
      ? R("distributor", "Sell through a Saudi distributor or marketplace first", "A foreign-owned trading licence in Saudi Arabia needs SAR 30m of capital and presence in three markets. Start with a licensed distributor or a marketplace seller account, then convert when volume justifies it.")
      : a.sector === "trade" ? R("distributor", "Appoint a Saudi distributor", "A foreign-owned trading licence needs SAR 30m (or a Saudi partner at 25% and about SAR 26.7m). A licensed Saudi distributor imports and sells for you while you test demand.")
      : R("franchise", "Franchise or partner with a Saudi operator", "Foreign-owned retail and wholesale needs SAR 30m (or a Saudi partner at 25% and about SAR 26.7m). A Saudi franchisee or operator holds the licence and the sites; you hold the brand and the system.");
  if (dest === "KW") {
    if (own === "full") return R("kdipa", "Apply for a KDIPA licence (100% owned)", "The default is 49% foreign with a 51% Kuwaiti partner. KDIPA allows up to 100% but scores your application, so plan for a longer licence stage.");
    return a.sector === "food" || a.sector === "retail"
      ? R("franchise", "Franchise to a Kuwaiti operator", "Kuwait requires a 51% Kuwaiti partner by default. For consumer brands a franchise agreement gives the partner the licence while you keep the brand and royalties.")
      : R("partner", "WLL with a Kuwaiti partner, rights protected", "Standard route is a WLL with 51% Kuwaiti ownership. Protect yourself with a shareholder agreement covering profit split, management control and exit.");
  }
  if (dest === "JO" && (a.sector === "retail" || a.sector === "trade"))
    return R("partner", "Joint venture with a Jordanian partner (50/50)", "Jordan caps foreign ownership of retail and wholesale trade at 50%. A Jordanian partner holds the other half.");
  if (dest === "EG" && a.sector === "trade")
    return R("distributor", "Import through an Egyptian-registered importer", "Importing for trade is restricted for foreign-owned companies in Egypt. Appoint an Egyptian importer-distributor, or set up the company for services and manufacturing.");
  if (a.sector === "food" && own !== "full" && (C.risk.comp > 0.7 || a.budget < 250000))
    return R("franchise", "Master franchise with a local operator", "Food in this market is crowded and capital-heavy. A master franchisee funds the sites and holds the licences; you earn fees and royalties while the brand proves itself.");
  if (dest === "AE" && (a.sector === "tech" || a.sector === "trade") && !a.gov)
    return R("freezone", "Free-zone company (100% owned)", "You serve businesses and export markets, not walk-in UAE consumers, so a free zone gives 100% ownership, lighter setup and 0% on qualifying income.");
  if (dest === "QA" && a.sector === "tech" && !a.gov)
    return R("qfc", "QFC company (100% owned)", "Qatar Financial Centre gives 100% ownership, common law and a 10% tax rate for consulting and tech services.");
  return R("owned", `${C.entity.split(" (")[0]} (100% owned)`, C.own.text.split(". ")[0].replace(/\.$/, "") + ".");
}

/* Risk radar: country base adjusted for the sector and the entry mode. */
export function risks(dest, a, mode) {
  const r = { ...COUNTRIES[dest].risk };
  if (a.sector === "food") r.comp = clamp(r.comp + 0.1, 0, 1);
  if (a.sector === "tech") { r.local = clamp(r.local - 0.15, 0, 1); r.cost = clamp(r.cost - 0.1, 0, 1); }
  if (mode.id === "franchise" || mode.id === "distributor") { r.own = clamp(r.own - 0.25, 0, 1); r.cost = clamp(r.cost - 0.2, 0, 1); }
  if (mode.id === "partner") r.own = clamp(r.own + 0.1, 0, 1);
  return r;
}
export const RISK_LABELS = { reg: "Rules and licences", own: "Ownership", local: "Local hiring", comp: "Competition", cost: "Cost to operate", tax: "Tax", fx: "Currency" };

/* Cases that teach something for this route. */
export function casesFor(dests, a) {
  const hits = CASES.map(c => {
    let s = 0; if (c.sector === a.sector) s += 3; const inter = c.to.filter(d => dests.includes(d)).length; s += inter * 2; if (c.from && c.from === a.origin) s += 2;
    return { c, s, inter };
  }).filter(x => (x.c.sector === a.sector && (x.inter > 0 || x.c.from === a.origin)) || (x.c.from && x.c.from === a.origin && x.inter > 0)).sort((x, y) => y.s - x.s);
  return hits.slice(0, 6).map(x => x.c);
}

/* Sensitivity: what each lever does to five-year value. */
export function sensitivity(dest, a, base) {
  const levers = [
    ["price", "Price", 0.1], ["volume", "Customers", 0.2], ["margin", "Gross margin", 0.05, true], ["rent", "Rent", 0.2], ["wage", "Wages", 0.15]
  ];
  return levers.map(([k, label, d, abs]) => {
    const v = base.A[k];
    const lo = model(dest, a, { ...base.A, [k]: abs ? v - d : v * (1 - d) }).npv, hi = model(dest, a, { ...base.A, [k]: abs ? v + d : v * (1 + d) }).npv;
    return { k, label, d: abs ? `±${Math.round(d * 100)} pts` : `±${Math.round(d * 100)}%`, lo: lo - base.npv, hi: hi - base.npv };
  }).filter(s => Math.abs(s.hi - s.lo) > 1).sort((x, y) => (Math.abs(y.hi - y.lo)) - (Math.abs(x.hi - x.lo)));
}

/* Customer field: from people in the first cities to first-year customers. */
export function customerField(dest, a, m) {
  const C = COUNTRIES[dest];
  if (a.segment === "business") {
    const firms = Math.round(C.pop * 1e6 * CITY_SHARE[dest] * 0.028);
    const fit = Math.round(firms * (a.sector === "tech" ? 0.06 : 0.04));
    const reach = Math.round(fit * 0.25);
    const won = Math.round((m.years[0].sales ?? m.years[0].rev) / (m.A.price * 12) * 1.6);
    return { unit: "businesses", steps: [
      { label: "Registered businesses in the first cities", n: firms, est: true },
      { label: "That fit your offer", n: fit, est: true },
      { label: "You can reach in year one", n: reach, est: true },
      { label: "Clients the plan needs in year one", n: Math.max(1, Math.min(reach, won)) }] };
  }
  const people = Math.round(C.pop * 1e6 * CITY_SHARE[dest]);
  const seg = Math.round(people * (SEGMENT[a.segment] || 0.4));
  const reach = Math.round(seg * (a.sector === "retail" ? 0.12 : 0.08));
  const visits = a.sector === "food" ? 5 : 2.2;
  const need = Math.round((m.years[0].sales ?? m.years[0].rev) / m.A.price / visits);
  return { unit: "people", steps: [
    { label: `People living in ${C.cities.slice(0, CITY_SHARE[dest] > 0.5 ? 1 : 2).join(" and ")}`, n: people, est: true },
    { label: "In your customer group", n: seg, est: true },
    { label: "Within reach of one site and your marketing", n: reach, est: true },
    { label: "Regular customers the plan needs in year one", n: Math.max(1, need) }] };
}

/* Score and verdict per destination, then the order of entry. */
export function analyse(a) {
  const out = a.dests.map(d => {
    const t = timeToOpen(d, a), m = model(d, a, (a.over && a.over[d]) || {}), mode = t.mode, rk = risks(d, a, mode);
    const riskAvg = Object.values(rk).reduce((n, x) => n + x, 0) / 7;
    const fund = a.budget ? a.budget / Math.max(1, m.need) : 1;
    let score = 50;
    score += clamp(m.npv / Math.max(1, m.need) * 25, -30, 25);
    score += m.payback ? clamp((36 - m.payback) * 0.6, -15, 12) : -18;
    score += (0.5 - riskAvg) * 30;
    score += clamp((fund - 1) * 8, -15, 6);
    score -= t.weeks > 26 ? 6 : 0;
    const cs = casesFor([d], a).filter(c => c.to.includes(d));
    const exits = cs.filter(c => c.outcome === "exited" && c.sector === a.sector).length; score -= exits * 4;
    score = Math.round(clamp(score, 3, 97));
    let verdict = score >= 64 && m.npv > 0 && fund >= 0.9 ? "go" : score >= 42 && m.npv > -m.need * 0.3 ? "wait" : "nogo";
    if (verdict === "go" && !m.payback) verdict = "wait";
    const why = [];
    if (m.payback) why.push(`Pays back in month ${m.payback}`); else why.push("Does not pay back within five years at these numbers");
    if (fund < 0.9) why.push(`Needs ${fmtUSD(m.need)}; your budget covers ${Math.round(fund * 100)}%`);
    if (exits) why.push(`${exits} similar ${exits > 1 ? "entries have" : "entry has"} exited this market`);
    if (rk.own > 0.6) why.push("Ownership rules force a partner or a special licence");
    if (rk.local > 0.7) why.push("Heavy local-hiring quotas");
    if (m.npv > 0) why.push(`Five-year value ${fmtUSD(m.npv)} at a 15% cost of capital`);
    return { d, t, m, mode, rk, score, verdict, why, fund };
  });
  const order = [...out].sort((x, y) => (y.verdict !== "nogo") - (x.verdict !== "nogo") || y.score - x.score || x.t.weeks - y.t.weeks);
  // the route: the first market opens first; each next market starts once the one before breaks even (or month 9, whichever is later)
  let start = 0; const route = [];
  for (const o of order) {
    if (o.verdict === "nogo") continue;
    const openM = start + Math.ceil(o.t.weeks / 4.345);
    route.push({ d: o.d, start, openM, breakM: o.m.breakEven ? start + o.m.breakEven : null, weeks: o.t.weeks });
    start = Math.max(start + 9, o.m.breakEven ? start + o.m.breakEven : start + 12);
  }
  return { list: out, order, route };
}

export function fmtUSD(n, short = true) {
  const s = n < 0 ? "-" : ""; n = Math.abs(n);
  if (!short) return s + "$" + Math.round(n).toLocaleString("en-US");
  if (n >= 1e9) return s + "$" + (n / 1e9).toFixed(1) + "bn";
  if (n >= 1e6) return s + "$" + (n / 1e6).toFixed(n >= 1e7 ? 0 : 1) + "m";
  if (n >= 1e3) return s + "$" + Math.round(n / 1e3) + "k";
  return s + "$" + Math.round(n);
}
