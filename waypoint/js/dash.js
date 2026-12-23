/* WAYPOINT pathway: the answer first, then verdicts, the route, the feasibility case, the customer field,
   the rules with their sources, the risks, the real cases and the first 90 days. */
import { COUNTRIES, CHECKED, SECTORS, MARKET } from "./data.js";
import { analyse, casesFor, sensitivity, customerField, fmtUSD, RISK_LABELS } from "./engine.js";

const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const N = n => (Math.abs(n) < 0.5 ? 0 : Math.round(n)).toLocaleString("en-US");
const nm = d => COUNTRIES[d].name;
const VERDICT = { go: "Go", wait: "Wait", nogo: "No-go" };
const PAL = ["#1F3BFF", "#0A0A0B", "#E59A00", "#00A38C", "#6C8F00", "#5C6BFF", "#8A6A3D", "#0093C4"];
const ORD = ["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th"];
const dateTxt = new Date(CHECKED).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
let tabFeas = null, tabField = null;

function srcLine(list, est) {
  const items = (list || []).map(s => `<span class="k k-${s.k}">${s.k === "official" ? "Official" : "Adviser"}</span><a href="${esc(s.u)}" target="_blank" rel="noopener">${esc(s.t)}</a>`);
  if (est) items.push(`<span class="k k-estimate">Estimate</span>WAYPOINT working figure`);
  return items.length ? `<p class="src">${items.join("; ")}. Checked ${dateTxt}.</p>` : "";
}

export function renderPlan(root, a) {
  const R = a.result = analyse(a);
  const byD = Object.fromEntries(R.list.map(o => [o.d, o]));
  const go = R.route.map(r => byD[r.d]);
  const first = go[0];
  if (!tabFeas || !byD[tabFeas]) tabFeas = (first || R.order[0]).d;
  if (!tabField || !byD[tabField]) tabField = tabFeas;

  /* ---- the governing answer ---- */
  let head;
  if (!first) head = `Not yet. At these numbers none of ${listWords(a.dests.map(nm))} pays back. Fix the unit economics first.`;
  else {
    head = `Open in ${short(first.d)} first, ${modeShort(first.mode)}.`;
    const rest = go.slice(1);
    if (rest.length) {
      const groups = {}; rest.forEach(o => (groups[modeShort(o.mode)] ||= []).push(o));
      const bits = Object.entries(groups).map(([ms, os]) => `${listWords(os.map(o => short(o.d)))} ${ms.replace("a franchise partner", os.length > 1 ? "franchise partners" : "a franchise partner").replace("a local", os.length > 1 ? "local" : "a local")}`);
      head += ` Then ${listWords(bits)}, from month ${R.route[1].start}.`;
    }
    const wt = R.list.filter(o => o.verdict === "wait" && !R.route.some(r => r.d === o.d)).map(o => short(o.d)), no = R.list.filter(o => o.verdict === "nogo").map(o => short(o.d));
    if (no.length) head += ` Hold ${listWords(no)}.`;
  }
  const totalNPV = go.reduce((s, o) => s + o.m.npv, 0);
  const kpis = first ? [
    [fmtUSD(first.m.need), `Cash needed to get ${nm(first.d)} to break-even`],
    [`${first.t.weeks} weeks`, `Until your first doors open in ${nm(first.d)}`],
    [first.m.breakEven ? `Month ${first.m.breakEven}` : "Not reached", "First month in profit"],
    [fmtUSD(totalNPV), "Five-year value of the whole route at 15%"]
  ] : [[fmtUSD(Math.min(...R.list.map(o => o.m.need))), "Smallest cash need on the list"], ["None", "Markets that pass"], ["Not reached", "Break-even"], [fmtUSD(Math.max(...R.list.map(o => o.m.npv))), "Best five-year value"]];

  const late = first && a.timeline && first.t.weeks / 4.345 > a.timeline;
  root.innerHTML = `
  <section class="answer" aria-labelledby="ansH">
    <p class="kicker">Your pathway, ${esc(SECTORS[a.sector].name.toLowerCase())}${a.origin ? ` from ${esc(nm(a.origin))}` : ""}</p>
    <div class="ans-top"><h1 id="ansH">${esc(head)}</h1>${first ? stationsHTML(R, a) : ""}</div>
    <div class="kpis">${kpis.map(([b, s]) => `<div class="kpi"><b>${esc(b)}</b><span>${esc(s)}</span></div>`).join("")}</div>
    ${late ? `<p><b>Timing:</b> you asked for doors open within ${a.timeline} months; realistically it is ${Math.ceil(first.t.weeks / 4.345)}. The licence and fit-out stages below show where the time goes.</p>` : ""}
    <div class="acts"><button class="btn go" type="button" id="dlX">Download the Excel model</button><button class="btn" type="button" id="dlP">Save the investor PDF</button><a class="btn ghost-light" href="index.html">Plan another route</a></div>
  </section>

  <section class="panel" aria-labelledby="vH"><h2 id="vH">Verdict by country</h2>
    <p class="lede">Each market is scored on five-year value, payback, your budget, ownership and hiring rules, competition and what happened to similar entries.</p>
    <div class="body verdicts">${[...R.order].map(o => vcard(o, R, a)).join("")}</div></section>

  <section class="panel" aria-labelledby="rH"><h2 id="rH">The route, month by month</h2>
    <p class="lede">Each next market starts once the one before it is in profit, or after nine months, whichever is later. That keeps one opening on your desk at a time.</p>
    <div class="body route">${routeSVG(R, a)}</div>
    <div class="legend"><span><i style="background:#0A0A0B"></i>Entity and licence</span><span><i style="background:#9FB0FF"></i>Site and set-up</span><span><i style="background:#FFB020"></i>Hiring and visas</span><span><i style="background:#1F3BFF"></i>Trading</span><span><i style="background:#C8FF2E"></i>In profit</span></div></section>

  <section class="panel" aria-labelledby="fH"><h2 id="fH">Feasibility</h2>
    <p class="lede">Unit economics, the cash you need, five years of profit and what moves the result. Change any assumption and the whole pathway recalculates.</p>
    <div class="tabs" role="tablist" aria-label="Country">${R.order.map(o => `<button class="tab" role="tab" data-d="${o.d}" aria-selected="${o.d === tabFeas}">${esc(nm(o.d))}</button>`).join("")}</div>
    <div id="feas">${feas(byD[tabFeas], a)}</div></section>

  <section class="panel" aria-labelledby="cH"><h2 id="cH">Your customer field</h2>
    <p class="lede">From everyone in your first cities down to the customers the plan needs in year one. If the centre is a small share of the field, the plan does not depend on winning everyone.</p>
    <div class="tabs" role="tablist" aria-label="Country" id="fieldTabs">${R.order.map(o => `<button class="tab" role="tab" data-d="${o.d}" aria-selected="${o.d === tabField}">${esc(nm(o.d))}</button>`).join("")}</div>
    <div id="field">${field(byD[tabField], a)}</div></section>

  <section class="panel" aria-labelledby="ruH"><h2 id="ruH">The rules, country by country</h2>
    <p class="lede">What the law requires before you trade, with the source for each and the date it was checked.</p>
    <div class="body rules">${a.dests.map(d => ruleCard(d)).join("")}</div></section>

  <section class="panel" aria-labelledby="riH"><h2 id="riH">Risk radar</h2>
    <p class="lede">Further from the centre means more risk on that axis. Your entry mode is already taken into account: a franchise lowers ownership and cost risk, for example.</p>
    <div class="body radar-wrap">${radar(R.order)}<ul class="keyl">${R.order.map((o, i) => `<li><i style="background:${PAL[i]}"></i>${esc(nm(o.d))}</li>`).join("")}</ul></div></section>

  <section class="panel" aria-labelledby="caH"><h2 id="caH">Who did this before</h2>
    <p class="lede">Real companies that made a similar move, what happened and what to take from it. Each entry links to its source; where nothing close exists, nothing is shown.</p>
    <div class="body cases">${casesHTML(a)}</div></section>

  <section class="panel" aria-labelledby="pH"><h2 id="pH">Your first 90 days${first ? ` in ${esc(nm(first.d))}` : ""}</h2>
    <p class="lede">The work in order. Each step unlocks the next.</p>
    <ol class="body plan90">${first ? plan90(first, a) : `<li><span class="when">Now</span><b>Rework the unit economics</b><p>Raise the average ticket, cut the site size or move to a franchise model, then run WAYPOINT again.</p></li>`}</ol></section>

  <section class="panel" aria-labelledby="mH"><h2 id="mH">How the numbers were built</h2>
    <div class="body" style="display:grid;gap:8px;font-size:14.5px;color:var(--ink-2);max-width:90ch">
      <p>Prices move with each country's income: your price × (GDP per person there ÷ at home) to the power of ${a.sector === "trade" ? "0.12" : a.sector === "tech" ? "0.40" : a.sector === "retail" ? "0.25" : "0.32"}, so a Riyadh ticket is higher than an Amman one but not in proportion to income. Customer numbers are discounted for competition in each market.</p>
      <p>Wages and rents are country working figures (marked Estimate where no published figure was found), raised for local-hiring quotas. Revenue ramps up over ${a.sector === "tech" ? "about 16" : "9 to 12"} months after opening. Sites grow from one to three over five years${a.sector === "tech" ? " (teams for software and services)" : ""}.</p>
      <p>Value is the five-year cash flow discounted at 15% a year, plus a cautious exit value of half of 2.5 times year-five profit. Tax uses each country's corporate rate. Franchise routes earn a 7% royalty and a US$30,000 opening fee per site; distributor routes give up ${a.sector === "trade" ? "12%" : "30%"} of the price.</p>
      <p>This is a first view for a decision, not legal or tax advice. Confirm the rules with a licensed adviser in each country before you sign.</p>
    </div></section>`;

  root.querySelectorAll(".panel .tabs:not(#fieldTabs) .tab").forEach(b => b.onclick = () => { tabFeas = b.dataset.d; renderPlan(root, a); document.getElementById("fH").scrollIntoView({ block: "start" }); });
  root.querySelectorAll("#fieldTabs .tab").forEach(b => b.onclick = () => { tabField = b.dataset.d; root.querySelector("#field").innerHTML = field(byD[tabField], a); root.querySelectorAll("#fieldTabs .tab").forEach(x => x.setAttribute("aria-selected", String(x === b))); });
  root.querySelectorAll(".assume input").forEach(inp => inp.onchange = () => {
    const d = tabFeas, o = byD[d]; a.over ||= {}; const cur = { ...(a.over[d] || {}) };
    const v = parseFloat(inp.value); if (!(v >= 0)) return;
    cur[inp.name] = inp.name === "margin" ? v / 100 : v;
    a.over[d] = cur; const y = scrollY; renderPlan(root, a); scrollTo(0, y);
  });
  root.querySelector("#dlX").onclick = async e => { e.target.disabled = true; e.target.textContent = "Building the workbook"; try { const { downloadPack } = await import("./pack.js"); await downloadPack(a); } finally { e.target.disabled = false; e.target.textContent = "Download the Excel model"; } };
  root.querySelector("#dlP").onclick = () => print();
}

function stationsHTML(R, a) {
  const st = [`<li class="home"><b>${esc(a.origin ? nm(a.origin) : "Home market")}</b><span>Where you are today</span></li>`]
    .concat(R.route.map((r, i) => `<li><b>${esc(nm(r.d))}</b><span>Doors open month ${r.openM}${r.breakM ? `, in profit month ${r.breakM}` : ""}</span></li>`));
  return `<ol class="stations" aria-label="Your route">${st.join("")}</ol>`;
}
const short = d => ({ AE: "the UAE", SA: "Saudi Arabia" })[d] || nm(d);
const listWords = xs => xs.length < 2 ? xs.join("") : xs.slice(0, -1).join(", ") + " and " + xs[xs.length - 1];
function modeShort(m) { return ({ franchise: "through a franchise partner", distributor: "through a local distributor", partner: "with a local partner", freezone: "with a free-zone company", qfc: "with a QFC company", kdipa: "with a KDIPA licence", owned: "with your own company" })[m.id]; }

function vcard(o, R, a) {
  const pos = R.route.findIndex(r => r.d === o.d);
  return `<article class="vcard">
    <div class="top"><div><p class="order">${pos >= 0 ? ORD[pos] + " on the route" : "Not on the route now"}</p><h3>${esc(nm(o.d))}</h3></div><span class="badge ${o.verdict}">${VERDICT[o.verdict]}</span></div>
    <p class="mode">${esc(o.mode.name)}</p>
    <div class="score"><span>Score</span><i style="--s:${o.score}%"></i><span class="num">${o.score}</span></div>
    <div class="facts">
      <div><b class="num">${o.t.weeks} wk</b><span>to open</span></div>
      <div><b class="num">${o.m.payback ? "Month " + o.m.payback : "None"}</b><span>payback</span></div>
      <div><b class="num">${fmtUSD(o.m.need)}</b><span>cash needed</span></div>
      <div><b class="num">${fmtUSD(o.m.npv)}</b><span>5-year value</span></div>
    </div>
    <ul>${o.why.slice(0, 4).map(w => `<li>${esc(w)}</li>`).join("")}</ul>
    <p class="src" style="margin-top:0">${esc(o.mode.why)}</p>
  </article>`;
}

function routeSVG(R, a) {
  const rows = R.route.length ? R.route : [], W = 980, rowH = 62, top = 40, left = 150;
  const span = Math.max(24, ...rows.map(r => (r.breakM || r.openM + 12) + 4));
  const H = top + rows.length * rowH + 30, x = m => left + (m / span) * (W - left - 20);
  let s = `<svg viewBox="0 0 ${W} ${Math.max(H, 120)}" role="img" aria-label="Timeline of the route">`;
  for (let m = 0; m <= span; m += 3) s += `<line x1="${x(m)}" x2="${x(m)}" y1="${top - 14}" y2="${H - 24}" stroke="rgba(10,10,11,.1)"/><text x="${x(m)}" y="${top - 20}" font-size="12" text-anchor="middle" fill="#6D6B66" font-weight="600">${m ? "M" + m : "Now"}</text>`;
  if (a.timeline) s += `<line x1="${x(a.timeline)}" x2="${x(a.timeline)}" y1="${top - 10}" y2="${H - 24}" stroke="#E59A00" stroke-width="2" stroke-dasharray="5 4"/><text x="${x(a.timeline) + 6}" y="${H - 10}" font-size="12" fill="#8a5c00" font-weight="700">Your target</text>`;
  rows.forEach((r, i) => {
    const o = R.list.find(z => z.d === r.d), y = top + i * rowH + 10;
    s += `<text x="0" y="${y + 18}" font-size="16" font-weight="800" fill="#0A0A0B" font-family="Bricolage">${esc(nm(r.d))}</text><text x="0" y="${y + 36}" font-size="12" fill="#6D6B66" font-weight="600">${esc(modeShort(o.mode).replace(/^(through|with) /, ""))}</text>`;
    let cursor = r.start; const wk = w => w / 4.345;
    const st = o.t.stages, legal = wk(st[0].weeks), site = wk(st[1].weeks), team = wk(st[2].weeks);
    s += `<rect x="${x(cursor)}" y="${y}" width="${Math.max(2, x(cursor + legal) - x(cursor))}" height="22" rx="4" fill="#0A0A0B"/>`;
    cursor += legal;
    s += `<rect x="${x(cursor)}" y="${y}" width="${Math.max(2, x(cursor + site) - x(cursor))}" height="22" rx="4" fill="#9FB0FF"/>`;
    const hs = cursor + Math.max(0, site - team);
    s += `<rect x="${x(hs)}" y="${y + 24}" width="${Math.max(2, x(hs + team) - x(hs))}" height="8" rx="3" fill="#FFB020"/>`;
    const open = r.openM, be = r.breakM || span;
    s += `<rect x="${x(open)}" y="${y}" width="${Math.max(2, x(be) - x(open))}" height="22" rx="4" fill="#1F3BFF"/>`;
    if (r.breakM) s += `<rect x="${x(be)}" y="${y}" width="${Math.max(2, x(span) - x(be))}" height="22" rx="4" fill="#C8FF2E" stroke="#0A0A0B" stroke-width="1.5"/>`;
    s += `<circle cx="${x(open)}" cy="${y + 11}" r="7" fill="#fff" stroke="#0A0A0B" stroke-width="2.5"/><text x="${x(open)}" y="${y + 50}" font-size="12" font-weight="800" text-anchor="middle" fill="#0A0A0B">Open M${open}</text>`;
    if (r.breakM) s += `<text x="${x(be) + 6}" y="${y + 16}" font-size="12" font-weight="800" fill="#0A0A0B">Profit M${r.breakM}</text>`;
    if (i > 0) { const prev = R.route[i - 1]; s += `<path d="M${x(r.start)} ${y - rowH + 34} L${x(r.start)} ${y - 2}" stroke="#0A0A0B" stroke-width="1.5" stroke-dasharray="3 3"/>`; }
  });
  if (!rows.length) s += `<text x="${left}" y="${top + 52}" font-size="15" fill="#6D6B66">No market passes at these numbers, so there is no route yet.</text>`;
  return s + "</svg>";
}

function feas(o, a) {
  const m = o.m, A = m.A, lic = m.licensed, C = COUNTRIES[o.d], cur = C.cur, fx = C.fx;
  const local = v => `${cur} ${N(v * fx)}`;
  const parts = Object.entries(m.capexParts).filter(([, v]) => v > 0);
  const maxP = Math.max(...parts.map(p => p[1]));
  const label = { setup: "Company and licences", fit: "Fit-out and equipment", visas: "Visas and hiring", deposit: "Rent deposit (3 months)", stock: "Opening stock" };
  const mature = m.months.slice(-12), mRev = mature.reduce((s, r) => s + r.rev, 0) / 12, mE = mature.reduce((s, r) => s + r.ebitda, 0) / 12;
  const sens = sensitivity(o.d, a, m), sMax = Math.max(1, ...sens.map(s => Math.max(Math.abs(s.lo), Math.abs(s.hi))));
  const assume = lic ? [] : [
    ["price", "Average price (US$)", A.price], ["volume", "Sales a month per site", A.volume], ["margin", "Gross margin (%)", Math.round(A.margin * 100)],
    ["staff", "Staff per site", A.staff], ["wage", "Cost per employee a month (US$)", A.wage], ["sqm", "Square metres", A.sqm], ["rent", "Rent per sqm a year (US$)", A.rent]];
  return `<div class="feas">
    <div class="box third"><h3>Unit economics</h3>
      <div class="bars" style="gap:10px">
        <p><b>${fmtUSD(A.price)}</b> average price <span class="src" style="display:inline">(${local(A.price)}; your price ×${m.priceIdx.toFixed(2)} for local income)</span></p>
        <p><b>${N(A.volume)}</b> ${a.segment === "business" ? "paying clients per team" : "sales a month per site"} at full speed</p>
        <p><b>${Math.round(A.margin * 100)}%</b> gross margin</p>
        ${lic ? `<p><b>${lic.fr ? "7% royalty" : Math.round(lic.distCut * 100) + "% to the distributor"}</b> ${lic.fr ? "on your partner's sales, plus $30k per new site" : "of the selling price"}</p>` : `<p><b>${fmtUSD(A.staff * A.wage)}</b> payroll and <b>${fmtUSD(A.rent * A.sqm / 12)}</b> rent a month per site</p>`}
        <p><b>${fmtUSD(mRev)}</b> revenue and <b>${fmtUSD(mE)}</b> profit a month in year five${m.share < 1 ? `, of which your share is ${Math.round(m.share * 100)}%` : ""}</p>
      </div></div>
    <div class="box third"><h3>Capital to open</h3>
      <div class="bars">${parts.map(([k, v]) => `<div class="b"><span>${esc(label[k] || k)}</span><i style="width:${Math.max(3, v / maxP * 100)}%"></i><em>${fmtUSD(v)}</em></div>`).join("")}</div>
      <p class="note">Opening cost <b>${fmtUSD(m.capex)}</b>${m.share < 1 ? " (your share)" : ""}. Lowest cash point <b>${fmtUSD(-m.need)}</b>: that is what you need in the bank, including losses until profit.${a.budget ? ` Your budget covers <b>${Math.round(o.fund * 100)}%</b> of it.` : ""}</p></div>
    <div class="box third"><h3>Does it pay?</h3>
      <div class="bars" style="gap:10px">
        <p><b>${m.breakEven ? "Month " + m.breakEven : "Not within 5 years"}</b> first month in profit</p>
        <p><b>${m.payback ? "Month " + m.payback : "Not within 5 years"}</b> all money back</p>
        <p><b>${fmtUSD(m.npv)}</b> five-year value at 15%</p>
        <p><b>${m.irr != null ? Math.round(m.irr * 100) + "%" : "n/a"}</b> internal rate of return</p>
        <p><b>${C.tax.cit}%</b> corporate tax, <b>${C.tax.vat}%</b> VAT</p>
      </div></div>
    <div class="box wide"><h3>Cash over five years</h3>${cashSVG(m, a)}<p class="note">Bars show each month's cash in or out; the line is the running total. Where the line crosses zero, you have your money back.</p></div>
    <div class="box"><h3>Five-year profit and loss</h3>${plTable(m)}</div>
    <div class="box"><h3>What moves the result</h3><div class="tornado">${sens.map(s => {
      const w = v => Math.abs(v) / sMax * 50;
      return `<div class="t"><span>${esc(s.label)}<br><small>${esc(s.d)}</small></span><div class="tbar"><i class="lo" style="left:${s.lo < 0 ? 50 - w(s.lo) : 50}%;width:${w(s.lo)}%"></i><i class="hi" style="left:${s.hi < 0 ? 50 - w(s.hi) : 50}%;width:${w(s.hi)}%"></i></div></div>`; }).join("")}</div>
      <p class="note">Change in five-year value when each lever moves. Amber is the lever going down, cobalt going up. The longest bar is where to spend your management time.</p></div>
    ${assume.length ? `<div class="box wide no-print"><h3>Your assumptions for ${esc(nm(o.d))}</h3><div class="assume">${assume.map(([k, l, v]) => `<label>${esc(l)}<input name="${k}" type="number" step="any" min="0" value="${+(+v).toFixed(2)}"></label>`).join("")}</div>
      <p class="note">${C.rentEst ? `Wage and rent start from WAYPOINT working figures for ${esc(nm(o.d))}; replace them with real quotes when you have them.` : `Rent starts from a published figure: ${esc(C.rentNote)} Wages are a WAYPOINT working figure.`}</p>${srcLine(C.rentSrc, true)}</div>` : ""}
  </div>`;
}

function cashSVG(m, a) {
  const W = 960, H = 260, L = 64, B = 30, T = 14, ms = m.months;
  const lo = Math.min(0, ...ms.map(r => r.cum), ...ms.map(r => r.cf), a.budget ? -a.budget : 0), hi = Math.max(0, ...ms.map(r => r.cum), ...ms.map(r => r.cf));
  const y = v => T + (hi - v) / (hi - lo || 1) * (H - T - B), x = i => L + i * (W - L - 10) / 60;
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Cumulative cash over 60 months" style="width:100%;height:auto">`;
  const ticks = 4; for (let k = 0; k <= ticks; k++) { const v = lo + (hi - lo) * k / ticks; s += `<line x1="${L}" x2="${W - 10}" y1="${y(v)}" y2="${y(v)}" stroke="rgba(10,10,11,.08)"/><text x="${L - 8}" y="${y(v) + 4}" font-size="11" text-anchor="end" fill="#6D6B66">${fmtUSD(v)}</text>`; }
  ms.forEach((r, i) => { const h = y(Math.min(0, r.cf)) - y(Math.max(0, r.cf)); s += `<rect x="${x(i) + 1}" y="${y(Math.max(0, r.cf))}" width="${(W - L - 10) / 60 - 2}" height="${Math.max(1, h)}" fill="${r.cf >= 0 ? "#9FB0FF" : "#FFB020"}"/>`; });
  s += `<line x1="${L}" x2="${W - 10}" y1="${y(0)}" y2="${y(0)}" stroke="#0A0A0B" stroke-width="1.5"/>`;
  if (a.budget) s += `<line x1="${L}" x2="${W - 10}" y1="${y(-a.budget)}" y2="${y(-a.budget)}" stroke="#0A0A0B" stroke-dasharray="6 5"/><text x="${W - 12}" y="${y(-a.budget) - 6}" font-size="11.5" text-anchor="end" font-weight="700">Your budget</text>`;
  s += `<path d="${ms.map((r, i) => (i ? "L" : "M") + x(i + 0.5) + " " + y(r.cum)).join(" ")}" fill="none" stroke="#1F3BFF" stroke-width="3" stroke-linejoin="round"/>`;
  if (m.payback) s += `<circle cx="${x(m.payback - 0.5)}" cy="${y(0)}" r="6" fill="#C8FF2E" stroke="#0A0A0B" stroke-width="2"/><text x="${x(m.payback - 0.5)}" y="${y(0) - 12}" font-size="12" font-weight="800" text-anchor="middle">Money back, M${m.payback}</text>`;
  for (let k = 0; k <= 60; k += 12) s += `<text x="${x(k)}" y="${H - 8}" font-size="11.5" text-anchor="middle" fill="#6D6B66" font-weight="600">${k ? "Year " + k / 12 : "Start"}</text>`;
  return s + "</svg>";
}

function plTable(m) {
  const rows = [["Revenue", "rev"], ["Gross profit", "gp"], ["Operating costs", "opex", true], ["Profit before tax", "ebitda", false, true], ["Tax", "tax", true], ["Opening and expansion spend", "capex", true], ["Cash to you", "cf", false, true]];
  return `<table class="pl"><thead><tr><th>US$</th>${m.years.map(y => `<th>Year ${y.y}</th>`).join("")}</tr></thead><tbody>${rows.map(([l, k, neg, strong]) => `<tr class="${strong ? "strong" : ""}"><td>${l}</td>${m.years.map(y => { const v = (neg ? -1 : 1) * y[k] * (k === "cf" ? 1 : 1); return `<td class="${v < 0 && strong ? "neg" : ""}">${v < 0 ? "(" + N(-v) + ")" : N(v)}</td>`; }).join("")}</tr>`).join("")}
    <tr><td>Sites or teams</td>${m.years.map(y => `<td>${y.sites}</td>`).join("")}</tr></tbody></table>${m.share < 1 ? `<p class="note">Cash to you is your ${Math.round(m.share * 100)}% share.</p>` : ""}`;
}

function field(o, a) {
  const f = customerField(o.d, a, o.m), st = f.steps, C = COUNTRIES[o.d];
  const W = 520, H = 400, cx = W / 2, cy = H / 2 + 6, Rmax = 185;
  const lg = st.map(s => Math.log10(Math.max(1, s.n)));
  const r = lg.map(v => Math.max(16, Rmax * Math.sqrt(v / lg[0])));
  const fills = ["#E4E0D5", "#9FB0FF", "#1F3BFF", "#C8FF2E"];
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Customer field for ${esc(C.name)}"><defs>`;
  fills.forEach((c, i) => { s += `<pattern id="dp${i}" width="${9 - i}" height="${9 - i}" patternUnits="userSpaceOnUse"><circle cx="${(9 - i) / 2}" cy="${(9 - i) / 2}" r="${1.3 + i * 0.25}" fill="${i === 0 ? "#B9B3A4" : i === 1 ? "#5C6BFF" : i === 2 ? "#C9D3FF" : "#0A0A0B"}"/></pattern>`; });
  s += `</defs>`;
  r.forEach((R, i) => { s += `<circle cx="${cx}" cy="${cy + (r[0] - R) * 0.35}" r="${R}" fill="${fills[i]}" stroke="#0A0A0B" stroke-width="1.5"/><circle cx="${cx}" cy="${cy + (r[0] - R) * 0.35}" r="${R}" fill="url(#dp${i})"/>`; });
  s += `<text x="${cx}" y="${cy + (r[0] - r[3]) * 0.35 + 5}" text-anchor="middle" font-size="14" font-weight="800">${N(st[3].n)}</text></svg>`;
  const share = st[3].n / st[1].n;
  return `<div class="body field">${s}<div><ul class="funnel">${st.map((x, i) => `<li><i style="background:${fills[i]}"></i><span>${esc(x.label)}${x.est ? "<small>Estimate from population and your answers</small>" : "<small>From your feasibility model</small>"}</span><b>${N(x.n)}</b></li>`).join("")}</ul>
    <p class="src" style="font-size:14px;color:var(--ink-2)">The plan needs <b>${share < 0.001 ? "under 0.1%" : (share * 100).toFixed(share < 0.01 ? 2 : 1) + "%"}</b> of your customer group in ${esc(C.name)}. ${share > 0.05 ? "That is a big share for year one: plan for heavy marketing or a smaller start." : "That is a realistic share if the product is right."}</p>
    ${marketLines(o.d)}
    ${srcLine([{ t: "GCC-Stat population via Argaam; IMF GDP per person", u: "https://www.argaam.com/en/article/articledetail/id/1827299", k: "practice" }], true)}</div></div>`;
}
function marketLines(d) {
  const L = MARKET[d] || [];
  return L.map(x => `<p class="src" style="font-size:14px;color:var(--ink-2)">${esc(x.t)} <a href="${esc(x.s.u)}" target="_blank" rel="noopener">${esc(x.s.t)}</a></p>`).join("");
}

function ruleCard(d) {
  const C = COUNTRIES[d];
  return `<article class="rule"><h3>${esc(C.name)}</h3><dl>
    <dt>Ownership</dt><dd>${esc(C.own.text)}${srcLine(C.own.src)}</dd>
    <dt>Company to set up</dt><dd>${esc(C.entity)}</dd>
    <dt>Time and cost to set up</dt><dd>${esc(C.setup.text)} WAYPOINT plans ${C.setup.weeks[0]} to ${C.setup.weeks[1]} weeks and ${fmtUSD(C.setup.costUSD[0])} to ${fmtUSD(C.setup.costUSD[1])} for the company itself.${srcLine(C.setup.src, C.setup.est)}</dd>
    <dt>Tax</dt><dd>${esc(C.tax.citText)} VAT ${C.tax.vat ? C.tax.vat + "%" : "none"}.${srcLine(C.tax.src)}</dd>
    <dt>Local hiring</dt><dd>${esc(C.local.text)}${srcLine(C.local.src)}</dd>
    <dt>Zones and incentives</dt><dd>${esc(C.free)}</dd>
    ${C.fxFloat ? `<dt>Currency</dt><dd>The Egyptian pound floats: WAYPOINT models in US dollars at about ${C.fx} to the dollar, so check the rate on the day you commit.</dd>` : ""}
  </dl></article>`;
}

function radar(list) {
  const keys = Object.keys(RISK_LABELS), W = 520, H = 440, cx = W / 2, cy = H / 2 + 6, R = 160;
  const pt = (i, v) => { const ang = -Math.PI / 2 + i * 2 * Math.PI / keys.length; return [cx + Math.cos(ang) * R * v, cy + Math.sin(ang) * R * v]; };
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Risk radar">`;
  [0.25, 0.5, 0.75, 1].forEach(k => { s += `<polygon points="${keys.map((_, i) => pt(i, k).join(",")).join(" ")}" fill="none" stroke="rgba(10,10,11,${k === 1 ? .35 : .12})"/>`; });
  keys.forEach((k, i) => { const [x, y] = pt(i, 1), [lx, ly] = pt(i, 1.17); s += `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="rgba(10,10,11,.12)"/><text x="${lx}" y="${ly + 4}" font-size="13" font-weight="700" text-anchor="${Math.abs(lx - cx) < 10 ? "middle" : lx > cx ? "start" : "end"}">${RISK_LABELS[k]}</text>`; });
  list.forEach((o, j) => { s += `<polygon points="${keys.map((k, i) => pt(i, Math.max(0.05, o.rk[k])).join(",")).join(" ")}" fill="${PAL[j]}" fill-opacity=".08" stroke="${PAL[j]}" stroke-width="2.5"/>`; });
  return s + "</svg>";
}

function casesHTML(a) {
  const cs = casesFor(a.dests, a);
  if (!cs.length) return `<p class="empty">No close match in the library for this sector and route. WAYPOINT does not invent cases.</p>`;
  const oc = { won: "Worked", mixed: "Mixed", exited: "Exited", early: "Too early to judge" };
  return cs.map(c => `<article class="case"><div class="top"><h3>${esc(c.name)}</h3><span class="oc ${c.outcome}">${oc[c.outcome]}</span></div>
    <p class="path">${c.from ? esc(nm(c.from)) + " to " : "Into "}${esc(c.to.map(nm).join(", "))}, ${esc(c.years)}</p>
    <p>${esc(c.what)}</p><p class="lesson">${esc(c.lesson)}</p>
    <p class="src">${c.src.map(s => `<a href="${esc(s.u)}" target="_blank" rel="noopener">${esc(s.t)}</a>`).join("; ")}</p></article>`).join("");
}

function plan90(o, a) {
  const d = o.d, C = COUNTRIES[d], mode = o.mode.id, w = o.t.stages.map(s => Math.round(s.weeks));
  const steps = [];
  const add = (when, title, text) => steps.push(`<li><span class="when">${when}</span><b>${esc(title)}</b><p>${esc(text)}</p></li>`);
  if (!a.edge || a.edge.split(/\s+/).length < 5) add("Weeks 1 to 2", "Prove your edge before you sign anything", `Run a pop-up, a delivery-only test or pre-sales with 20 target customers in ${C.cities[0]}. Investors and partners will ask why customers will switch.`);
  if (mode === "franchise") {
    add("Weeks 1 to 3", "Package the franchise", "Operations manual, brand book, supplier list, training plan and unit economics from your best site. This is what a partner buys.");
    add("Weeks 3 to 8", `Shortlist three operators in ${C.name}`, "Look for groups already running 10 or more sites. Ask for their store openings in the last two years and visit one.");
    add("Weeks 8 to 12", "Sign a development agreement", "Fix the number of sites, opening dates, the opening fee and the royalty. Register the trademark in the country before signing.");
  } else if (mode === "distributor") {
    add("Weeks 1 to 4", `Find two licensed distributors in ${C.name}`, "Check their current brands, warehouse, credit terms and who they sell to. Agree a trial order, not exclusivity.");
    add("Weeks 4 to 8", "Register the products", "Product registration, labelling in Arabic and the importer's paperwork come before the first shipment.");
    add("Weeks 8 to 12", "Ship a first order and measure sell-through", "Track weekly sales by channel. Switch to your own company only when volume pays for it.");
  } else {
    add(`Weeks 1 to ${Math.max(2, w[0])}`, d === "KW" && mode === "partner" ? "Choose the Kuwaiti partner and sign a shareholder agreement" : "Set up the company", d === "SA" ? "Apply for the MISA licence, then the commercial registration. Register for VAT and zakat with ZATCA in the same week: a late tax set-up sank Fetchr." : d === "AE" ? (mode === "freezone" ? "Pick the free zone that fits your activity and apply online." : "Apply to the Department of Economy and secure the office lease the licence needs.") : `${C.entity}. ${C.setup.text}`);
    add(`Weeks ${Math.max(2, w[0])} to ${Math.max(4, w[0] + 3)}`, "Open the bank account and register for tax", `Corporate tax ${C.tax.cit}%, VAT ${C.tax.vat}%. Banks ask for the licence, the lease and proof of the owners' funds.`);
    if (a.sector !== "tech") add(`Weeks ${w[0]} to ${w[0] + w[1]}`, a.sector === "trade" ? "Lease the warehouse and register as importer" : "Secure the site and fit it out", d === "SA" && a.sector === "food" ? "Lease, then municipal (Balady), Civil Defense and food-safety approvals, in that order." : `Budget ${fmtUSD(o.m.capexParts.fit || 0)} for fit-out. Negotiate a rent-free fit-out period of two to three months.`);
    add(`Weeks ${Math.max(1, w[0] + w[1] - w[2])} to ${w[0] + w[1]}`, "Hire to the quota", C.local.text);
  }
  add(`Week ${o.t.weeks}`, "Open, then watch the first 90 days", `Track daily sales against ${N(o.m.A.volume)} a month at full speed. If month three is under half of it, act on price or location before you spend more.`);
  return steps.join("");
}
