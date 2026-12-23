/* WAYPOINT: the journey. Route on the globe, the interview with Vega, files, the analysis, then the pathway. */
import { COUNTRIES, ORDER, SECTORS, SOURCES } from "./data.js";
import { readIdea, analyse, casesFor, fmtUSD, timeToOpen } from "./engine.js";
import { renderPlan } from "./dash.js";
import { readFile } from "./files.js";

const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const wait = ms => new Promise(r => setTimeout(r, ms));
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const STILL = new URLSearchParams(location.search).get("still");   // for screenshots: skip waits

const a = { origin: null, dests: [], files: [] };
window.__wp = a;

/* ---------- journey rail ---------- */
const STAGES = ["route", "idea", "ask", "files", "work", "plan"];
function stage(s) {
  const i = STAGES.indexOf(s);
  document.querySelectorAll(".rail li").forEach((li, k) => { li.classList.toggle("done", k < i); li.classList.toggle("now", k === i); li.setAttribute("aria-current", k === i ? "step" : "false"); });
  document.body.className = "at-" + s;
}
addEventListener("scroll", () => document.body.classList.toggle("scrolled", scrollY > 40), { passive: true });

/* ---------- 1. route ---------- */
let globe = null;
const tip = $("#globeTip");
import("./globe.js").then(({ createGlobe }) => {
  globe = createGlobe($("#globe"), {
    framing: (W, H) => W > 900 ? { x: 0.24, y: 0.02, scale: 1 } : { x: 0, y: -0.2, scale: 0.95 },
    onPick: k => pickCountry(k),
    onHover: (k, e) => { if (!k) { tip.classList.remove("on"); return; } tip.textContent = COUNTRIES[k].name; tip.style.left = e.clientX + "px"; tip.style.top = e.clientY + "px"; tip.classList.add("on"); }
  });
  if (globe) setTimeout(() => globe.focusMena(), STILL ? 0 : 2200);
});

const fromChips = $("#fromChips"), toChips = $("#toChips");
for (const k of [...ORDER, "XX"]) {
  const b = document.createElement("button"); b.type = "button"; b.className = "chip"; b.dataset.k = k; b.setAttribute("role", "radio"); b.setAttribute("aria-checked", "false");
  b.textContent = k === "XX" ? "Somewhere else" : COUNTRIES[k].name; b.onclick = () => setOrigin(k); fromChips.append(b);
}
for (const k of ORDER) {
  const b = document.createElement("button"); b.type = "button"; b.className = "chip"; b.dataset.k = k; b.setAttribute("aria-pressed", "false");
  b.textContent = COUNTRIES[k].name; b.onclick = () => toggleDest(k); toChips.append(b);
}
function pickCountry(k) { if (!a.origin) setOrigin(k); else toggleDest(k); }
function setOrigin(k) { a.origin = k; a.dests = a.dests.filter(d => d !== k); syncRoute(); }
function toggleDest(k) { if (k === a.origin) return; a.dests = a.dests.includes(k) ? a.dests.filter(d => d !== k) : [...a.dests, k]; syncRoute(); }
function syncRoute() {
  fromChips.querySelectorAll(".chip").forEach(b => b.setAttribute("aria-checked", String(b.dataset.k === a.origin)));
  toChips.querySelectorAll(".chip").forEach(b => { b.setAttribute("aria-pressed", String(a.dests.includes(b.dataset.k))); b.disabled = b.dataset.k === a.origin; });
  globe && globe.setRoute(COUNTRIES[a.origin] ? a.origin : null, a.dests);
  const from = a.origin ? (a.origin === "XX" ? "outside the region" : COUNTRIES[a.origin].name) : null;
  $("#routeLine").innerHTML = !from ? "Pick your country first." : !a.dests.length ? `From <b>${esc(from)}</b>. Now choose where to open, on the globe or in the list.` :
    `From <b>${esc(from)}</b> to <b>${a.dests.map(d => esc(COUNTRIES[d].name)).join("</b>, <b>")}</b>.`;
  $("#toIdea").disabled = !(a.origin && a.dests.length);
}
$("#toIdea").onclick = () => startInterview();

/* ---------- 2 to 4. the interview ---------- */
let vega = null;
const thread = $("#thread"), reply = $("#reply");
const cur = () => COUNTRIES[a.origin] ? COUNTRIES[a.origin] : { cur: "USD", fx: 1, name: "your country" };
const destNames = () => a.dests.map(d => COUNTRIES[d].name);
const listWords = xs => xs.length < 2 ? xs.join("") : xs.slice(0, -1).join(", ") + " and " + xs[xs.length - 1];

async function say(html, why) {
  const li = document.createElement("li"); li.className = "msg v"; li.innerHTML = `<div class="bub"><span class="typing" aria-label="Vega is typing"><i></i><i></i><i></i></span></div>`;
  thread.append(li); li.scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" });
  $("#vegaState").textContent = "Thinking";
  await wait(STILL ? 0 : Math.min(1600, 500 + html.length * 6));
  li.querySelector(".bub").innerHTML = html; if (why) li.insertAdjacentHTML("beforeend", `<p class="why"><b>Why I ask:</b> ${why}</p>`);
  vega && vega.talk(Math.min(4, 1 + html.length / 90)); $("#vegaState").textContent = "Listening";
  return li;
}
function you(html) { const li = document.createElement("li"); li.className = "msg u"; li.innerHTML = `<div class="bub">${html}</div>`; thread.append(li); }

async function startInterview() {
  stage("idea"); $("#route").hidden = true; $("#desk").hidden = false; scrollTo(0, 0);
  $("#routeMini").innerHTML = `Route: <b>${esc(a.origin === "XX" ? "Outside the region" : COUNTRIES[a.origin].name)}</b> to <b>${destNames().map(esc).join(", ")}</b>`;
  if (!vega) import("./vega.js").then(({ mountVega }) => { vega = mountVega($("#vega")); });
  await say(`Good choice of route. Before I touch a single number I need to understand the business. <strong>Describe it in your own words</strong>: what you sell, who buys it, how long you have been running it and what you want to open in ${esc(listWords(destNames()))}.`,
    "the same question in a form tells me less than how you describe it yourself. I read for the sector, the customer, your prices and your track record.");
  reply.innerHTML = `<label for="idea">Your business, your words</label>
    <textarea id="idea" placeholder="For example: We run three specialty coffee shops in Amman, open for four years. Average ticket is JD 4.5, mostly students and young professionals. We want one flagship in Riyadh and then the Gulf."></textarea>
    <div class="row"><span class="hint">English or Arabic. The more specific, the fewer questions I ask.</span><button class="btn solid" id="ideaGo" type="button">Send to Vega <i class="arrow"></i></button></div>`;
  const ta = $("#idea"); ta.focus();
  $("#ideaGo").onclick = async () => {
    const txt = ta.value.trim();
    if (txt.split(/\s+/).length < 8) { ta.setCustomValidity("Give me at least a couple of sentences."); ta.reportValidity(); ta.setCustomValidity(""); return; }
    a.desc = txt; you(esc(txt)); reply.innerHTML = ""; await understand();
  };
}

async function understand() {
  vega && vega.work(); $("#vegaState").textContent = "Reading";
  const r = a.idea = readIdea(a.desc);
  a.sector = r.sector; a.b2b = r.b2b; a.gov = r.gov;
  if (r.years != null) a.years = r.years >= 3 ? "3plus" : r.years >= 1 ? "1to3" : "under1";
  if (r.money.length) a.priceGuess = r.money[0];
  await wait(STILL ? 0 : 900); vega && vega.idle(); vega && vega.nod();
  const rows = [];
  rows.push(["Sector", r.sector ? SECTORS[r.sector].name : "Not clear yet"]);
  rows.push(["Who pays", r.b2b ? "Businesses" : "Consumers"]);
  if (r.years != null) rows.push(["Track record", `${r.years} year${r.years === 1 ? "" : "s"}`]);
  if (r.branches) rows.push(["Sites today", r.branches]);
  if (r.money.length) rows.push(["A price you mentioned", `${cur().cur} ${r.money[0]}`]);
  if (r.gov) rows.push(["Government work", "Yes"]);
  await say(`Here is what I took from that.<div class="understood"><dl>${rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl></div>
    ${r.words < 30 ? "That is a short description, so I will ask a few more questions than usual." : "Clear enough to start. I will only ask what you have not told me."}`);
  stage("ask"); await askAll();
}

/* The questions an analyst asks before a market-entry decision. Each one changes the model. */
function questions() {
  const C = cur(), first = destNames()[0], b2b = () => a.segment === "business";
  const site = () => a.sector === "tech" ? "team" : a.sector === "trade" ? "operation" : "site";
  return [
    { id: "sector", when: () => !a.sector, ask: "Which of these is closest to your business?", why: "each sector has its own licences, fit-out time and cost structure.",
      type: "opts", opts: Object.entries(SECTORS).map(([k, s]) => [k, s.name]), set: v => a.sector = v },
    { id: "segment", ask: "Who pays you?", why: "it decides how I size your customer field and which competitors matter.",
      type: "opts", pre: () => a.b2b ? "business" : null,
      opts: [["all", "Everyone", "a mass-market product"], ["young", "Young adults", "students and young professionals"], ["families", "Families", "households and parents"], ["affluent", "High earners", "premium buyers"], ["business", "Businesses or government", "you sell B2B"]],
      set: v => a.segment = v },
    { id: "years", when: () => !a.years, ask: "How proven is the business today?", why: "franchise partners, distributors and landlords in the Gulf ask for a track record first; an untested idea carries more risk.",
      type: "opts", opts: [["idea", "Still an idea"], ["under1", "Under a year"], ["1to3", "1 to 3 years"], ["3plus", "Over 3 years, profitable"]], set: v => a.years = v },
    { id: "price", ask: () => b2b() ? `What does one client pay you a month, on average? <small>(in ${C.cur})</small>` : a.sector === "trade" ? `What is one order worth, on average? <small>(in ${C.cur})</small>` : `What does a customer spend per visit or order, on average? <small>(in ${C.cur})</small>`,
      why: "price is the first lever in your unit economics. I adjust it for each country's purchasing power and show you the adjustment.",
      type: "money", pre: () => a.priceGuess, set: v => a.price = v / C.fx },
    { id: "volume", ask: () => b2b() ? `At full speed, how many paying clients can one ${site()} serve at the same time?` : `${a.years === "idea" ? "How many sales a month do you expect" : "How many sales a month does one busy " + site() + " make today"}?`,
      why: "with price, this sets revenue. I discount it for competition in each market.", type: "num", min: 1, set: v => a.volume = v },
    { id: "margin", ask: "After the direct cost of what you sell, what share of the price is left?", why: "gross margin decides whether rent and salaries can be carried, and whether a distributor's cut still leaves you profit.",
      type: "opts", opts: [["0.2", "About 20%", "trading, distribution"], ["0.35", "About 35%", "retail goods"], ["0.5", "About 50%"], ["0.65", "About 65%", "most cafés and restaurants"], ["0.75", "75% or more", "software, services"]], set: v => a.margin = +v },
    { id: "staff", ask: () => `How many people does one ${site()} need?`, why: "salaries are usually the largest cost in the Gulf, and local-hiring quotas grow with headcount.",
      type: "num", min: 1, set: v => a.staff = v },
    { id: "sqm", ask: () => a.sector === "tech" ? "How much office space do you need, in square metres?" : a.sector === "trade" ? "How much warehouse and office space, in square metres?" : `How big is one ${site()}, in square metres?`,
      why: "rent per square metre is very different between Riyadh, Dubai, Muscat and Cairo.", type: "num", min: 5,
      hint: () => a.sector === "food" ? "A kiosk is about 25, a café about 100 to 150, a restaurant 200 or more." : a.sector === "tech" ? "Roughly 8 to 10 per person." : "", set: v => a.sqm = v },
    { id: "budget", ask: () => `How much can you put into this expansion in total? <small>(in ${C.cur})</small>`, why: "I test whether your money covers the worst point of the cash curve, not just the opening cost.",
      type: "money", set: v => a.budget = v / C.fx },
    { id: "own", ask: "How do you feel about partners?", why: "Kuwait defaults to a 51% local partner, Jordan caps foreign retail at 50%, and Saudi trading licences need SAR 30m. Your answer changes the entry mode.",
      type: "opts", opts: [["full", "I must own 100%"], ["open", "Open to a local partner"], ["franchise", "Open to franchising or a distributor"]], set: v => a.own = v },
    { id: "gov", when: () => a.segment === "business" && !a.gov, ask: "Will government bodies be among your clients?", why: "selling to government usually needs a mainland company, not a free-zone one.",
      type: "opts", opts: [["yes", "Yes"], ["no", "No"]], set: v => a.gov = v === "yes" },
    { id: "edge", ask: () => `Why would a customer in ${esc(first)} choose you over what they already buy?`, why: "every market here already has strong local players. If the answer is weak, the numbers do not matter.",
      type: "text", set: v => a.edge = v },
    { id: "timeline", ask: "When do you want the first doors open?", why: "I compare it with how long licences, fit-out and hiring really take.",
      type: "opts", opts: [["3", "Within 3 months"], ["6", "Within 6 months"], ["12", "Within a year"]], set: v => a.timeline = +v }
  ];
}

async function askAll() {
  const Q = questions(); let n = 0;
  for (const q of Q) {
    if (q.when && !q.when()) continue;
    n++;
    await say(typeof q.ask === "function" ? q.ask() : q.ask, q.why);
    await answer(q);
    if (q.id === "volume" && a.price && a.volume) {
      const mo = a.price * a.volume;
      await say(`That is about <strong>${fmtUSD(mo * cur().fx).replace("$", cur().cur + " ")}</strong> a month for one ${a.sector === "tech" ? "team" : "site"} at full speed. I will check that against your files if you have them.`);
    }
    if (q.id === "edge" && (!a.edge || a.edge.split(/\s+/).length < 5)) await say("I will mark your edge as unproven in the plan. It is the first thing a partner or investor will ask.");
  }
  stage("files"); await askFiles();
}

function answer(q) {
  return new Promise(done => {
    const finish = (v, label) => { you(esc(label)); q.set(v); reply.innerHTML = ""; done(); };
    if (q.type === "opts") {
      const pre = q.pre && q.pre();
      reply.innerHTML = `<div class="opts">${q.opts.map(([v, l, s]) => `<button class="opt" type="button" data-v="${esc(v)}" aria-pressed="${pre === v}">${esc(l)}${s ? `<small>${esc(s)}</small>` : ""}</button>`).join("")}</div>`;
      reply.querySelectorAll(".opt").forEach(b => b.onclick = () => finish(b.dataset.v, b.firstChild.textContent));
      reply.querySelector(".opt").focus();
    } else if (q.type === "text") {
      reply.innerHTML = `<textarea id="ans" style="min-height:96px" placeholder="Your strongest reason, in a sentence or two"></textarea><div class="row"><button class="btn small" type="button" id="skipQ">I am not sure yet</button><button class="btn solid" type="button" id="ok">Answer <i class="arrow"></i></button></div>`;
      $("#ans").focus();
      $("#ok").onclick = () => { const v = $("#ans").value.trim(); if (!v) return $("#ans").focus(); finish(v, v); };
      $("#skipQ").onclick = () => finish("", "Not sure yet");
    } else {
      const money = q.type === "money", pre = q.pre && q.pre();
      reply.innerHTML = `${money ? `<div class="money"><span>${esc(cur().cur)}</span><input id="ans" type="number" inputmode="decimal" min="0" step="any" value="${pre ?? ""}"></div>` : `<input id="ans" type="number" inputmode="numeric" min="${q.min || 0}" step="1" value="${pre ?? ""}">`}
        ${q.hint && q.hint() ? `<p class="hint">${esc(q.hint())}</p>` : ""}<div class="row"><span></span><button class="btn solid" type="button" id="ok">Answer <i class="arrow"></i></button></div>`;
      const inp = $("#ans"); inp.focus();
      const go = () => { const v = parseFloat(inp.value); if (!(v > 0)) { inp.setCustomValidity("Enter a number above zero."); inp.reportValidity(); inp.setCustomValidity(""); return; }
        if (q.id === "budget" && v / cur().fx < 5000) { inp.setCustomValidity(`That is under US$5,000, too low to open abroad. Enter the full amount, for example ${Math.round(150000 * cur().fx).toLocaleString("en-US")}.`); inp.reportValidity(); inp.setCustomValidity(""); return; }
        finish(v, money ? `${cur().cur} ${v.toLocaleString("en-US")}` : v.toLocaleString("en-US")); };
      $("#ok").onclick = go; inp.onkeydown = e => { if (e.key === "Enter") go(); };
    }
  });
}

async function askFiles() {
  await say(`Last thing before I start. <strong>Do you have numbers I can read?</strong> A sales export, a P&amp;L or a price list in Excel or CSV lets me replace my estimates with your real figures. Decks and PDFs go into your pack.`,
    "an analyst trusts your books over your memory. If your files disagree with your answers, I will tell you which one I used.");
  reply.innerHTML = `<label class="drop" id="drop" tabindex="0"><b>Drop files here or choose them</b><span class="hint">Excel or CSV are read here in your browser and never uploaded. PDF and Word are listed in your pack.</span>
    <input type="file" id="file" multiple accept=".csv,.xlsx,.xls,.pdf,.docx,.pptx" hidden></label>
    <ul class="files" id="fileList"></ul>
    <div class="row"><span class="hint" id="fileNote">Optional, but it makes the case stronger.</span><button class="btn go" type="button" id="run">Run the analysis <i class="arrow"></i></button></div>`;
  const drop = $("#drop"), input = $("#file");
  drop.onclick = e => { if (e.target !== input) input.click(); };
  drop.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); input.click(); } };
  drop.ondragover = e => { e.preventDefault(); drop.classList.add("over"); }; drop.ondragleave = () => drop.classList.remove("over");
  drop.ondrop = e => { e.preventDefault(); drop.classList.remove("over"); take([...e.dataTransfer.files]); };
  input.onchange = () => take([...input.files]);
  $("#run").onclick = () => { you(a.files.length ? `${a.files.length} file${a.files.length > 1 ? "s" : ""} shared. Run it.` : "No files. Run it."); reply.innerHTML = ""; runAnalysis(); };
}
async function take(list) {
  for (const f of list) {
    const li = document.createElement("li"); li.innerHTML = `<span class="tag">…</span><b>${esc(f.name)}</b><span class="hint">Reading</span>`; $("#fileList").append(li);
    const r = await readFile(f); a.files.push(r);
    li.classList.toggle("ok", !!r.facts);
    li.querySelector(".tag").textContent = r.kind; li.querySelector(".hint").textContent = r.note;
    if (r.facts) {
      if (r.facts.margin) a.margin = r.facts.margin;
      if (r.facts.monthly && a.price && a.volume) {
        const said = a.price * a.volume * cur().fx, gap = r.facts.monthly / said - 1;
        if (Math.abs(gap) > 0.3) await say(`Your file shows about <strong>${cur().cur} ${Math.round(r.facts.monthly).toLocaleString("en-US")}</strong> a month, ${gap > 0 ? "higher" : "lower"} than your answers suggest (${cur().cur} ${Math.round(said).toLocaleString("en-US")}). I will use the file: it is what actually happened.`);
        a.volume = Math.max(1, Math.round(r.facts.monthly / cur().fx / a.price / Math.max(1, r.facts.sites || 1)));
      }
    }
  }
}

/* ---------- 5. the analysis ---------- */
async function runAnalysis() {
  a.origin === "XX" && (a.origin = null);
  a.sector ||= "retail"; a.segment ||= "all"; a.margin ||= 0.5; a.staff ||= 4; a.sqm ||= 100; a.budget ||= 200000; a.own ||= "open";
  const res = analyse(a); a.result = res;
  stage("work"); $("#desk").hidden = true; $("#work").hidden = false; scrollTo(0, 0);
  vega && vega.work();
  let g2 = null;
  import("./globe.js").then(({ createGlobe }) => { g2 = createGlobe($("#globe2"), { framing: (W, H) => W > 900 ? { x: 0.22, y: 0, scale: 1.25 } : { x: 0, y: -0.22, scale: 1 } });
    if (g2) { g2.focusMena(true); setTimeout(() => g2.setRoute(a.origin, a.dests), 600); } });
  const steps = [
    ["Reading your answers and files", 2200, () => `Price <b>${fmtUSD(a.price)}</b>, ${a.volume.toLocaleString("en-US")} sales a month, ${Math.round(a.margin * 100)}% gross margin, ${a.staff} staff, budget <b>${fmtUSD(a.budget)}</b>.`],
    ...a.dests.map(d => [`Checking the rules in ${COUNTRIES[d].name}`, 2600, () => { const C = COUNTRIES[d]; return `<b>${esc(C.name)}:</b> ${esc(C.own.text.split(". ")[0].replace(/\.$/, ""))}. Corporate tax ${C.tax.cit}%, VAT ${C.tax.vat}%. <i>Source: ${esc(C.own.src[0].t)}</i>`; }]),
    ["Screening real companies that made this move", 3000, () => { const cs = casesFor(a.dests, a); return cs.length ? cs.slice(0, 4).map(c => `<b>${esc(c.name)}</b> (${({ won: "worked", mixed: "mixed", exited: "exited", early: "too early" })[c.outcome]})`).join(", ") : "No close match in the library. I will not invent one."; }],
    ["Sizing your customer field", 2400, () => `Adjusting your price for purchasing power: ${res.list.map(o => `${esc(COUNTRIES[o.d].name)} ×${o.m.priceIdx.toFixed(2)}`).join(", ")}.`],
    ["Building a 60-month cash model per country", 3200, () => res.list.map(o => `${esc(COUNTRIES[o.d].name)}: opening cost <b>${fmtUSD(o.m.capex)}</b>`).join(", ") + "."],
    ["Stress-testing price, customers, rent and wages", 2600, () => `Running ${res.list.length * 10} scenarios at ±10% to ±20%.`],
    ["Choosing the entry mode and the order", 2400, () => res.order.map((o, i) => `${i + 1}. ${esc(COUNTRIES[o.d].name)}: ${esc(o.mode.name)}`).join(" · ")],
    ["Writing your pathway", 1800, () => "Putting the answer first, then the evidence."]
  ];
  const ol = $("#steps"); ol.innerHTML = steps.map(([t]) => `<li><i></i><span>${esc(t)}</span><small></small></li>`).join("");
  const tick = $("#ticker"); let skipped = false; const skip = $("#skip");
  setTimeout(() => { skip.hidden = false; }, STILL ? 0 : 14000);
  skip.onclick = () => { skipped = true; };
  for (let i = 0; i < steps.length; i++) {
    const li = ol.children[i]; li.classList.add("on");
    tick.innerHTML = steps[i][2]();
    const t0 = performance.now(); while (!skipped && !STILL && performance.now() - t0 < steps[i][1]) await wait(100);
    li.classList.remove("on"); li.classList.add("done");
  }
  if (!STILL) await wait(skipped ? 100 : 500);
  g2 && g2.destroy();
  showPlan();
}

function showPlan() {
  stage("plan"); $("#work").hidden = true; $("#route").hidden = true; $("#desk").hidden = true; const plan = $("#plan"); plan.hidden = false; scrollTo(0, 0);
  renderPlan(plan, a);
}

/* screenshots and tests: ?still=plan runs a sample straight through */
if (STILL === "plan" || STILL === "work") {
  Object.assign(a, { origin: "JO", dests: ["SA", "AE", "OM", "KW"], desc: "We run three specialty coffee shops in Amman for four years.", sector: "food", segment: "young", years: "3plus", price: 6.3, volume: 5200, margin: 0.65, staff: 9, sqm: 130, budget: 450000, own: "open", edge: "Specialty roasting in house and a loyal student following.", timeline: 6 });
  if (STILL === "plan") { a.result = analyse(a); showPlan(); } else runAnalysis();
}
