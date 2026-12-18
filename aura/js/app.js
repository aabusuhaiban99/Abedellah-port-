/* AURA-VISION flow: profile, apps, data, answer. One state object, one render per step. */
import { APPS, LINKS, COUNTRIES, INDUSTRIES, HEADCOUNT, SYSTEMS, DRIVERS, obligations, appName, countryName } from "./model.js";
import { SCHEMAS, datasetsFor, validate, fmt, dsTitle } from "./engine.js";
import { L, tr, onLang } from "./i18n.js";

export const state = {
  step: "profile",
  profile: { company: "", country: "", industry: "", revenue: "", headcount: "", systems: "", drivers: [] },
  apps: new Set(),
  path: null,
  data: {}, files: {}, check: null, asOf: null, demo: false, scratch: {}
};

const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const STEPS = [["profile", ["Profile", "الملف"]], ["apps", ["Apps", "المجالات"]], ["data", ["Data", "البيانات"]], ["answer", ["Answer", "الإجابة"]]];

const VEGA = {
  profile: () => L("Start with the basics. Country and revenue tell me which tax and e-invoicing rules apply to you.", "لنبدأ بالأساسيات. الدولة والإيرادات تخبرانني بقواعد الضريبة والفوترة الإلكترونية التي تنطبق عليك."),
  apps: () => L("Pick the areas you want me to read. Two or more, and I can connect them.", "اختر المجالات التي تريدني أن أقرأها. باختيار مجالين أو أكثر أستطيع الربط بينها."),
  data: () => L("Do you already have data, or are we designing from scratch?", "هل لديك بيانات جاهزة، أم سنصمم من الصفر؟"),
  dataHave: () => L("Download the templates, fill them in and drop them back here. I'll tell you exactly what to fix.", "حمّل القوالب واملأها ثم أعدها إلى هنا. سأخبرك بالضبط بما يحتاج إلى تصحيح."),
  dataIssues: n => L(`${n} rows need attention. Fix the critical ones and drop the file again, or continue and I'll leave them out.`, `هناك ${n} صفاً تحتاج إلى مراجعة. صحّح الحرجة منها وأعد رفع الملف، أو تابع وسأستبعدها.`),
  dataClean: () => L("Clean. I have what I need.", "البيانات سليمة. لديّ ما أحتاجه."),
  scratch: () => L("Answer what you can. Every question here is one a consultant would ask in the first workshop.", "أجب عمّا تعرفه. كل سؤال هنا يطرحه المستشار في ورشة العمل الأولى."),
  answer: () => L("Three things matter most. Start with number one: it is where the money is.", "ثلاثة أمور هي الأهم. ابدأ بالأول: هناك يكمن المال.")
};

let onVega = () => {}, mounted = false;
export function mount(root, { vega } = {}) {
  if (vega) onVega = vega;
  root.innerHTML = `
    <aside class="side">
      <ol class="steps">${STEPS.map(([id]) => `<li data-s="${id}"><b></b></li>`).join("")}</ol>
      <div class="vega-box"><span class="who"></span><p id="vegaSays"></p></div>
    </aside>
    <section class="view" id="view" tabindex="-1"></section>`;
  if (!mounted) { onLang(() => render()); mounted = true; }
  render();
}

export function say(t) { const el = $("#vegaSays"); if (el && el.textContent !== t) { el.textContent = t; onVega(t); } }
export function go(step) { state.step = step; render(); $("#view")?.focus({ preventScroll: true }); scrollTo({ top: 0 }); }

function render() {
  if (!$("#view")) return;
  document.querySelectorAll(".steps li").forEach(li => {
    const i = STEPS.findIndex(s => s[0] === li.dataset.s), cur = STEPS.findIndex(s => s[0] === state.step);
    li.className = i < cur ? "done" : i === cur ? "on" : ""; li.querySelector("b").textContent = tr(STEPS[i][1]);
  });
  $(".vega-box .who").textContent = L("Vega", "فيغا");
  say(VEGA[state.step]());
  const v = $("#view");
  document.body.classList.toggle("in-answer", state.step === "answer"); if (state.step !== "answer") document.body.classList.remove("in-war"); document.body.classList.toggle("in-data", state.step === "data");
  ({ profile: renderProfile, apps: renderApps, data: renderData, answer: v => import("./answer.js?v=11").then(m => m.renderAnswer(v, state, go)) })[state.step]?.(v);
}

/* ---------------- step 1: profile, one question at a time ---------------- */
const ICON = {
  "Trading and distribution": `<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.6"/><circle cx="17" cy="17.5" r="1.6"/>`,
  "Retail": `<path d="M4 9l1.5-5h13L20 9M4 9h16v11H4zM9 20v-6h6v6"/>`,
  "Manufacturing": `<path d="M3 20V10l6 4V10l6 4V6h6v14z"/>`,
  "Construction and contracting": `<path d="M4 20h16M6 20V9l6-5 6 5v11M10 20v-5h4v5"/>`,
  "Professional services": `<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5h6v2"/>`,
  "Hospitality and food": `<path d="M5 3v8a3 3 0 0 0 6 0V3M8 11v10M17 3c-2 2-2 6 0 8v10"/>`,
  "Healthcare": `<path d="M12 21s-8-5-8-11a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z"/>`,
  "Logistics": `<path d="M12 3l9 5v8l-9 5-9-5V8z"/><path d="M3 8l9 5 9-5M12 13v8"/>`,
  "Technology": `<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>`,
  "Other": `<circle cx="12" cy="12" r="8"/><path d="M8 12h8M12 8v8"/>`
};
const QS = [
  { k: "company", type: "text", t: ["What's the company called?", "ما اسم الشركة؟"], h: ["It goes on the report. Nothing else.", "سيظهر على التقرير فقط."] },
  { k: "country", type: "country", t: ["Where do you operate?", "أين تعمل الشركة؟"], h: ["This decides your tax and e-invoicing rules.", "هذا يحدد قواعد الضريبة والفوترة الإلكترونية."] },
  { k: "revenue", type: "revenue", t: ["Roughly, what's your annual revenue?", "كم إيراداتك السنوية تقريباً؟"], h: ["A round number is fine. It decides which deadlines apply to you.", "رقم تقريبي يكفي. هو ما يحدد المواعيد التي تنطبق عليك."] },
  { k: "industry", type: "tiles", list: () => INDUSTRIES, icons: true, t: ["What do you do?", "ما مجال عملك؟"], h: ["Pick the closest.", "اختر الأقرب."] },
  { k: "headcount", type: "tiles", list: () => HEADCOUNT, t: ["How many people work there?", "كم عدد الموظفين؟"], h: ["Including part-time.", "بمن فيهم الدوام الجزئي."] },
  { k: "systems", type: "tiles", list: () => SYSTEMS, wide: true, t: ["What do you run the business on today?", "على ماذا تدير عملك اليوم؟"], h: ["Be honest. Spreadsheets are the most common answer.", "كن صريحاً. جداول البيانات هي الإجابة الأكثر شيوعاً."] },
  { k: "drivers", type: "multi", list: () => DRIVERS, wide: true, t: ["Why now?", "لماذا الآن؟"], h: ["Pick up to three. I'll look there first.", "اختر حتى ثلاثة، وسأبدأ بها."] }
];
const answered = q => { const v = state.profile[q.k]; return Array.isArray(v) ? v.length > 0 : !!v; };
state.q = 0;
function renderProfile(v) {
  const p = state.profile, q = QS[state.q], last = state.q === QS.length - 1;
  const cur = COUNTRIES[p.country]?.currency || "";
  let body = "";
  if (q.type === "text") body = `<input class="big-input" id="qin" value="${esc(p.company)}" placeholder="${L("Al Noor Trading", "النور للتجارة")}" autocomplete="organization" aria-label="${tr(q.t)}">`;
  if (q.type === "country") body = `<div class="tiles">${Object.keys(COUNTRIES).map(k => [k, countryName(k)]).sort((a, b) => a[1].localeCompare(b[1], L("en", "ar")))
    .map(([k, n]) => `<button type="button" class="tile ${p.country === k ? "on" : ""}" data-v="${k}" aria-pressed="${p.country === k}"><span class="code">${k}</span><b>${n}</b><small>${COUNTRIES[k].tax.type === "none" ? L("No VAT", "لا ضريبة") : COUNTRIES[k].tax.standard == null ? L("Selected goods", "سلع محددة") : COUNTRIES[k].tax.standard + "%"}</small></button>`).join("")}</div>`;
  if (q.type === "revenue") {
    const val = +p.revenue || 0, pos = val ? Math.round(Math.log10(Math.max(1e5, val) / 1e5) / Math.log10(5000) * 1000) : 300;
    body = `<div class="revenue"><div class="rev-read"><input id="revIn" inputmode="numeric" dir="ltr" value="${val ? val.toLocaleString("en-US") : ""}" placeholder="4,800,000" aria-label="${tr(q.t)}"><em>${cur || L("currency", "العملة")}</em></div>
      <input type="range" class="range" id="revRange" min="0" max="1000" value="${pos}" aria-label="${tr(q.t)}">
      <div class="rev-marks"><span>100k</span><span>1m</span><span>10m</span><span>100m</span><span>500m</span></div></div>`;
  }
  if (q.type === "tiles" || q.type === "multi") body = `<div class="tiles ${q.wide ? "wide" : ""}">${q.list().map(o => { const on = q.type === "multi" ? p[q.k].includes(o.v) : p[q.k] === o.v;
    return `<button type="button" class="tile ${on ? "on" : ""}" data-v="${esc(o.v)}" aria-pressed="${on}">${q.icons ? `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[o.v] || ""}</svg>` : ""}<b>${esc(tr(o.t))}</b></button>`; }).join("")}</div>`;
  v.innerHTML = `
    <div class="quest">
      <div>
        <div class="q-progress" aria-hidden="true">${QS.map((x, i) => `<i class="${i < state.q ? "done" : i === state.q ? "on" : ""}"></i>`).join("")}</div>
        <section class="q-card glass q-anim" aria-live="polite">
          <span class="q-num">${L(`Question ${state.q + 1} of ${QS.length}`, `السؤال ${state.q + 1} من ${QS.length}`)}</span>
          <h2 class="q-title">${tr(q.t)}</h2><p class="q-help">${tr(q.h)}</p>
          <div class="q-body">${body}</div>
          <div class="q-nav"><span class="hintk">${L("Press", "اضغط")} <kbd>Enter</kbd> ${L("to continue", "للمتابعة")}</span>
            ${state.q ? `<button class="btn ghost" id="qBack" type="button">${L("Back", "رجوع")}</button>` : ""}
            <button class="btn primary" id="qNext" type="button" ${answered(q) || q.type === "multi" ? "" : "disabled"}>${last ? L("Continue to apps", "التالي: المجالات") : L("Next", "التالي")}</button></div>
        </section>
      </div>
      <aside class="idcard glass" aria-live="polite">${idCard()}</aside>
    </div>`;
  const nextBtn = $("#qNext", v);
  const refresh = () => { nextBtn.disabled = !(answered(q) || q.type === "multi"); $(".idcard", v).innerHTML = idCard(); };
  const next = () => { if (nextBtn.disabled) return; if (last) go("apps"); else { state.q++; renderProfile(v); } };
  nextBtn.onclick = next;
  $("#qBack", v)?.addEventListener("click", () => { state.q--; renderProfile(v); });
  const qin = $("#qin", v); if (qin) { qin.focus(); qin.oninput = () => { p.company = qin.value; refresh(); }; }
  const revIn = $("#revIn", v), revRange = $("#revRange", v);
  if (revIn) {
    revIn.focus();
    revIn.oninput = () => { p.revenue = revIn.value.replace(/[^\d]/g, ""); const at = revIn.value.length - revIn.selectionStart; revIn.value = p.revenue ? Number(p.revenue).toLocaleString("en-US") : ""; revIn.setSelectionRange(revIn.value.length - at, revIn.value.length - at);
      if (+p.revenue) revRange.value = Math.round(Math.log10(Math.max(1e5, +p.revenue) / 1e5) / Math.log10(5000) * 1000); refresh(); };
    revRange.oninput = () => { const raw = 1e5 * Math.pow(5000, revRange.value / 1000); const mag = Math.pow(10, Math.floor(Math.log10(raw)) - 1); p.revenue = String(Math.round(raw / mag) * mag); revIn.value = Number(p.revenue).toLocaleString("en-US"); refresh(); };
  }
  v.querySelectorAll(".tile").forEach(b => b.onclick = () => {
    const val = b.dataset.v;
    if (q.type === "multi") { const a = p.drivers, i = a.indexOf(val); i >= 0 ? a.splice(i, 1) : a.length < 3 && a.push(val); v.querySelectorAll(".tile").forEach(t => { const on = a.includes(t.dataset.v); t.classList.toggle("on", on); t.setAttribute("aria-pressed", on); }); refresh(); return; }
    p[q.k] = val; v.querySelectorAll(".tile").forEach(t => { t.classList.toggle("on", t === b); t.setAttribute("aria-pressed", t === b); }); refresh();
    setTimeout(next, 380);
  });
  v.onkeydown = e => { if (e.key === "Enter" && !e.target.closest(".tile")) { e.preventDefault(); next(); } };
}
function idCard() {
  const p = state.profile, c = COUNTRIES[p.country];
  const tOf = (list, v) => { const o = list.find(x => x.v === v); return o ? tr(o.t) : ""; };
  return `<div class="id-top"><span>${L("Company file", "ملف الشركة")}</span><b>${QS.filter(answered).length}/${QS.length}</b></div>
    <h3 data-ph="${L("Your company", "شركتك")}">${esc(p.company)}</h3>
    <div class="idgrid">
      <div>${L("Country", "الدولة")}<b>${c ? countryName(p.country) : ""}</b></div>
      <div>${L("Revenue", "الإيرادات")}<b>${+p.revenue ? `${c?.currency || ""} ${Number(p.revenue).toLocaleString("en-US")}` : ""}</b></div>
      <div>${L("Industry", "القطاع")}<b>${tOf(INDUSTRIES, p.industry)}</b></div>
      <div>${L("People", "الموظفون")}<b>${tOf(HEADCOUNT, p.headcount)}</b></div>
      <div>${L("Runs on", "يعمل على")}<b>${tOf(SYSTEMS, p.systems)}</b></div>
      <div>${L("Why now", "لماذا الآن")}<b>${p.drivers.map(d => tOf(DRIVERS, d)).join(L(", ", "، "))}</b></div>
    </div>
    ${c ? `<div class="applies">${appliesCard()}</div>` : ""}`;
}
const profileReady = () => state.profile.company && state.profile.country && state.profile.revenue;

function appliesCard() {
  const p = state.profile, c = COUNTRIES[p.country];
  if (!c) return "";
  const list = obligations(p.country, p.revenue);
  const tag = { must: L("Must", "إلزامي"), may: L("May", "اختياري"), info: L("Note", "معلومة") };
  return `<h4>${L(`What applies to you in ${c.name}`, `ما ينطبق عليك في ${countryName(p.country)}`)}</h4>
    <ul class="ob">${list.map(o => `<li class="${o.level}"><span class="tag">${tag[o.level]}</span>
      <div><b>${esc(o.title)}</b>${o.body ? `<p>${esc(o.body)}</p>` : ""}${o.src ? `<a href="${o.src}" target="_blank" rel="noopener">${L("Source", "المصدر")}</a>` : ""}</div>
      ${o.deadline ? `<span class="count"><b>${Math.max(0, Math.round((new Date(o.deadline) - new Date()) / 864e5))}</b>${L("days", "يوماً")}</span>` : ""}</li>`).join("")}</ul>
    <p class="fine">${L("Rules researched December 2026. Always confirm with your tax adviser.", "القواعد وفق بحث ديسمبر 2026. تأكد دائماً مع مستشارك الضريبي.")}</p>`;
}

/* ---------------- step 2: apps in orbit ---------------- */
function renderApps(v) {
  v.innerHTML = `
    <div class="view-head"><h2>${L("The areas to read", "المجالات التي سأقرؤها")}</h2><p>${L("Pick the areas you run. AURA sits in the middle and reads where they meet.", "اختر المجالات التي تديرها. AURA في المنتصف ويقرأ حيث تلتقي.")}</p></div>
    <div class="nexus-wrap">
      <div class="nexus" id="orbit">
        <canvas class="nx-sky" aria-hidden="true"></canvas>
        <div class="nx-rig">
          <div class="nx-core" aria-hidden="true"><canvas class="core3d"></canvas><b>AURA</b></div>
          ${APPS.map((a, i) => `<button type="button" class="app nx-tile ${state.apps.has(a.id) ? "on" : ""}" data-id="${a.id}" style="--i:${i}" aria-pressed="${state.apps.has(a.id)}" aria-label="${tr(a.n)}: ${tr(a.reads)}">
              <span class="cube"><i class="face"></i><svg viewBox="0 0 24 24" aria-hidden="true">${a.icon}</svg><i class="gloss"></i></span>
              <b>${tr(a.n)}</b><span class="rd">${tr(a.reads)}</span></button>`).join("")}
        </div>
        <p class="nx-hint">${L("Tap an area to wire it in", "اضغط على مجال لربطه")}</p>
      </div>
      <aside class="finds" aria-live="polite">${findsCard()}</aside>
    </div>
    <div class="view-foot"><button class="btn ghost" id="back">${L("Back", "رجوع")}</button>
      <button class="btn primary" id="toData"></button></div>`;
  const orbit = $("#orbit", v), rig = $(".nx-rig", v), cv = $(".nx-sky", v), g = cv.getContext("2d");
  const tiles = [...orbit.querySelectorAll(".nx-tile")];
  let core3 = null; import("./core3d.js?v=11").then(m => { core3 = m.startCore($(".core3d", v), { still: document.body.classList.contains("still") }); }).catch(() => {});
  const bursts = [];
  orbit.addEventListener("click", e => {
    const b = e.target.closest(".app"); if (!b) return; const id = b.dataset.id;
    state.apps.has(id) ? state.apps.delete(id) : state.apps.add(id);
    b.classList.toggle("on"); b.setAttribute("aria-pressed", state.apps.has(id));
    if (state.apps.has(id)) bursts.push({ id, t: performance.now() });
    $(".finds", v).innerHTML = findsCard(); foot();
  });
  $("#back", v).onclick = () => go("profile");
  $("#toData", v).onclick = () => go("data");
  function foot() { const n = state.apps.size, b = $("#toData", v); b.disabled = !n;
    b.textContent = n ? L(`Continue with ${n} ${n === 1 ? "area" : "areas"}`, `متابعة بـ ${n} ${n === 1 ? "مجال" : n === 2 ? "مجالين" : "مجالات"}`) : L("Pick at least one area", "اختر مجالاً واحداً على الأقل"); }
  foot();

  // a tilted ring in 3D: each tile has an angle, the ring turns slowly, the whole rig leans toward the pointer
  const still = document.body.classList.contains("still"), reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let spin = 0, hover = false, lean = [0, 0], leanT = [0, 0], W = 0, H = 0, dpr = 1;
  const stars = Array.from({ length: 120 }, () => ({ x: Math.random(), y: Math.random(), z: Math.random(), tw: Math.random() * 6 }));
  const links = [];   // constellation lines between near stars, built once
  stars.forEach((s, i) => stars.slice(i + 1).forEach(q => { const d = Math.hypot(s.x - q.x, s.y - q.y); if (d < 0.085 && links.length < 90) links.push([s, q]); }));
  const fit = () => { dpr = Math.min(2, devicePixelRatio || 1); W = orbit.clientWidth; H = orbit.clientHeight; cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); };
  fit(); addEventListener("resize", fit);
  orbit.addEventListener("pointermove", e => { const r = orbit.getBoundingClientRect(); leanT = [(e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5]; });
  orbit.addEventListener("pointerenter", () => hover = true);
  let onTile = false; orbit.addEventListener("pointerover", e => { onTile = !!e.target.closest(".nx-tile"); });
  orbit.addEventListener("pointerleave", () => { hover = false; leanT = [0, 0]; });
  const pos = {}; let tBob = null;
  function frame(now) {
    if (orbit.clientWidth !== W || orbit.clientHeight !== H) fit();
    const t = now / 1000, narrow = W < 640;
    const R = Math.min(W * (narrow ? 0.34 : 0.37), narrow ? 150 : 340), tilt = narrow ? 1.25 : 0.56, cx = W / 2, cy = H * 0.47;
    if (!onTile) { lean[0] += (leanT[0] - lean[0]) * 0.06; lean[1] += (leanT[1] - lean[1]) * 0.06; }
    core3?.lean(lean[0], lean[1]);
    const core = rig.querySelector(".nx-core"); core.style.transform = `translate(calc(-50% + ${(lean[0] * 10).toFixed(1)}px), calc(-50% + ${(lean[1] * 8).toFixed(1)}px))`;
    tiles.forEach((el, i) => {
      const a = spin + i / tiles.length * Math.PI * 2 - Math.PI / 2;
      if (onTile) { tBob = tBob ?? t; } else tBob = null;
      const tb = tBob ?? t;
      const z = Math.sin(a), x = Math.cos(a) * R, y = z * R * tilt + Math.sin(tb * 1.3 + i * 1.7) * 6;
      const depth = (z + 1) / 2, sc = 0.8 + depth * 0.28, on = el.classList.contains("on");
      const px = cx + x + lean[0] * 30 * depth, py = cy + y + lean[1] * 20 * depth;
      el.style.transform = `translate(${px.toFixed(1)}px, ${py.toFixed(1)}px) translate(-50%, -42px) scale(${(sc * (on ? 1.08 : 1)).toFixed(3)})`;
      el.style.setProperty("--ry", `${(-Math.cos(a) * 24 + Math.sin(tb + i) * 4).toFixed(1)}deg`);
      el.style.setProperty("--rx", `${(8 + Math.sin(tb * 0.9 + i) * 5).toFixed(1)}deg`);
      el.style.zIndex = Math.round(depth * 20) + 10;
      el.style.opacity = (0.72 + depth * 0.28).toFixed(2);
      el.style.setProperty("--blur", `${((1 - depth) * 0.5).toFixed(2)}px`);
      pos[el.dataset.id] = [px, py, depth];
    });
    draw(t, cx, cy, R);
    if (!still && !reduce && !hover) spin += 0.0016;
    if (v.isConnected && state.step === "apps" && orbit.isConnected && !still) requestAnimationFrame(frame);
  }
  function draw(t, cx, cy, R) {
    g.clearRect(0, 0, W, H);
    // warm sun behind the core, cool haze at the edges
    let rg = g.createRadialGradient(cx, cy, 0, cx, cy, Math.max(W, H) * 0.55);
    rg.addColorStop(0, "rgba(255,112,48,.30)"); rg.addColorStop(0.35, "rgba(255,80,30,.08)"); rg.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = rg; g.fillRect(0, 0, W, H);
    // light rays from the core
    g.save(); g.translate(cx, cy); g.globalCompositeOperation = "lighter";
    for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2 + t * 0.05, w = 0.05 + 0.04 * Math.sin(t * 0.7 + k * 2), L2 = Math.max(W, H);
      const gr = g.createLinearGradient(0, 0, Math.cos(a) * L2, Math.sin(a) * L2); const warm = k % 3 === 0;
      gr.addColorStop(0, warm ? "rgba(255,170,110,.22)" : "rgba(150,200,255,.14)"); gr.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a - w) * L2, Math.sin(a - w) * L2); g.lineTo(Math.cos(a + w) * L2, Math.sin(a + w) * L2); g.closePath(); g.fill(); }
    g.restore();
    // constellation
    g.strokeStyle = "rgba(200,215,240,.08)"; g.lineWidth = 1; links.forEach(([p, q]) => { g.beginPath(); g.moveTo(p.x * W, p.y * H); g.lineTo(q.x * W, q.y * H); g.stroke(); });
    stars.forEach(s => { const a = 0.25 + 0.55 * Math.abs(Math.sin(t * 0.8 + s.tw)); g.fillStyle = `rgba(225,232,245,${a})`; const r = 0.6 + s.z * 1.3; g.beginPath(); g.arc(s.x * W + lean[0] * -14 * s.z, s.y * H + lean[1] * -10 * s.z, r, 0, 7); g.fill(); });
    // the ring itself, as a faint ellipse
    const narrow = W < 640, tilt = narrow ? 1.25 : 0.56;
    g.strokeStyle = "rgba(214,220,230,.14)"; g.setLineDash([2, 8]); g.beginPath(); g.ellipse(cx + lean[0] * 15, cy + lean[1] * 10, R, R * tilt, 0, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
    g.globalCompositeOperation = "lighter";
    // beams from AURA to each chosen area, with data running out along them
    APPS.forEach((ap, i) => { const p = pos[ap.id]; if (!p || !state.apps.has(ap.id)) return; const [x, y] = p;
      const gr = g.createLinearGradient(cx, cy, x, y); gr.addColorStop(0, "rgba(255,200,140,.9)"); gr.addColorStop(1, "rgba(212,255,58,.75)");
      const len = Math.hypot(x - cx, y - cy) || 1, r0 = Math.min(len * 0.6, W < 640 ? 46 : 62), sx = cx + (x - cx) / len * r0, sy = cy + (y - cy) / len * r0;
      g.strokeStyle = gr; g.lineWidth = 2.2; g.shadowColor = "rgba(212,255,58,.9)"; g.shadowBlur = 14; g.beginPath(); g.moveTo(sx, sy); g.lineTo(x, y); g.stroke(); g.shadowBlur = 0;
      for (let j = 0; j < 4; j++) { const u = (t * 0.6 + j / 4 + i * 0.13) % 1; g.fillStyle = `rgba(240,255,200,${0.9 - u * 0.5})`; g.beginPath(); g.arc(sx + (x - sx) * u, sy + (y - sy) * u, 2.4, 0, 7); g.fill(); } });
    // arcs between chosen areas that make a finding together
    LINKS.filter(([a, b]) => state.apps.has(a) && state.apps.has(b)).forEach(([a, b], li) => { const [x1, y1] = pos[a], [x2, y2] = pos[b];
      const mx = (x1 + x2) / 2 + (cx - (x1 + x2) / 2) * 0.55, my = (y1 + y2) / 2 + (cy - (y1 + y2) / 2) * 0.55 - 30;
      g.strokeStyle = "rgba(124,199,255,.55)"; g.lineWidth = 1.6; g.shadowColor = "rgba(124,199,255,.9)"; g.shadowBlur = 10; g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo(mx, my, x2, y2); g.stroke(); g.shadowBlur = 0;
      for (let j = 0; j < 3; j++) { const u = (t * 0.35 + j / 3 + li * 0.2) % 1, x = (1 - u) ** 2 * x1 + 2 * (1 - u) * u * mx + u * u * x2, y = (1 - u) ** 2 * y1 + 2 * (1 - u) * u * my + u * u * y2; g.fillStyle = "rgba(190,230,255,.95)"; g.beginPath(); g.arc(x, y, 2, 0, 7); g.fill(); } });
    // a shockwave where an area was just switched on
    const now = performance.now();
    for (let k = bursts.length - 1; k >= 0; k--) { const bu = bursts[k], e = (now - bu.t) / 900; if (e > 1) { bursts.splice(k, 1); continue; } const p = pos[bu.id]; if (!p) continue;
      g.strokeStyle = `rgba(212,255,58,${1 - e})`; g.lineWidth = 3 * (1 - e) + 0.5; g.beginPath(); g.arc(p[0], p[1], 20 + e * 90, 0, 7); g.stroke(); }
    g.globalCompositeOperation = "source-over";
  }
  requestAnimationFrame(frame);
  if (still) setTimeout(() => frame(performance.now()), 60);
}

function findsCard() {
  const sel = [...state.apps];
  const links = LINKS.filter(([a, b]) => state.apps.has(a) && state.apps.has(b));
  if (!sel.length) return `<h3>${L("What I can find", "ما يمكنني اكتشافه")}</h3><p class="muted">${L("Select an area to see what I will read. Select two to see what only shows up when they meet.", "اختر مجالاً لترى ما سأقرؤه، واختر مجالين لترى ما لا يظهر إلا عند التقائهما.")}</p>`;
  return `<h3>${L("What I can find", "ما يمكنني اكتشافه")}</h3>
    ${links.length ? `<ul class="links">${links.map(([a, b, t]) => `<li><span class="pair">${appName(a)} + ${appName(b)}</span>${tr(t)}</li>`).join("")}</ul>`
      : `<p class="muted">${L("Add one more area. The findings that matter sit between two of them.", "أضف مجالاً آخر. النتائج المهمة تقع بين مجالين.")}</p>`}
    <p class="fine">${L(`${sel.length} of 6 areas selected. ${links.length} cross-area ${links.length === 1 ? "finding" : "findings"} unlocked.`, `تم اختيار ${sel.length} من 6 مجالات، وفُتح ${links.length} من النتائج المشتركة.`)}</p>`;
}

/* ---------------- step 3: data ---------------- */
async function loadDemo() {
  const { makeDemo } = await import("../data/demo.js?v=11");
  const d = makeDemo(); state.asOf = d.asOf; state.demo = true;
  for (const ds of ["customers", "products", "invoices", "lines", "stock", "trial"]) { state.data[ds] = d[ds]; state.files[ds] = `${SCHEMAS[ds].title}.xlsx`; }
  recheck();
}
function recheck() { state.check = Object.keys(state.data).length ? validate(state.data, state.profile.country) : null; }
export { loadDemo, recheck };

function renderData(v) {
  if (!state.path) {
    v.innerHTML = `
      <div class="view-head"><h2>${L("Your data", "بياناتك")}</h2><p>${L("Two ways in. Either way, nothing leaves your browser until you ask for the answer.", "طريقان للبدء. وفي الحالتين لا يغادر شيء متصفحك حتى تطلب الإجابة.")}</p></div>
      <div class="doors">
        <button class="door" data-p="have"><span class="door-k">${L("I have data", "لديّ بيانات")}</span><b>${L("Bring what you run on today", "أحضر ما تعمل عليه اليوم")}</b><p>${L("Download a template for each area, fill it from your current system, drop it back. I check every row, across every file.", "حمّل قالباً لكل مجال واملأه من نظامك الحالي ثم أعده. أفحص كل صف وأقارن بين الملفات.")}</p><span class="door-go">${L("Use templates", "استخدم القوالب")}</span></button>
        <button class="door" data-p="scratch"><span class="door-k">${L("Starting from scratch", "البدء من الصفر")}</span><b>${L("Design it with me", "صمّمه معي")}</b><p>${L("No data yet. Answer the questions a consultant asks in the first workshop and I'll design the setup with you.", "لا بيانات بعد؟ أجب عن أسئلة ورشة العمل الأولى وسأصمم معك الإعداد المناسب.")}</p><span class="door-go">${L("Answer questions", "أجب عن الأسئلة")}</span></button>
      </div>
      <div class="view-foot"><button class="btn ghost" id="back">${L("Back", "رجوع")}</button></div>`;
    v.querySelectorAll(".door").forEach(b => b.onclick = () => { state.path = b.dataset.p; renderData(v); });
    $("#back", v).onclick = () => go("apps");
    return;
  }
  if (state.path === "scratch") return renderScratch(v);
  const need = datasetsFor(state.apps);
  const chk = state.check;
  const issuesBy = ds => chk ? chk.issues.filter(i => i.ds === ds) : [];
  const appNames = ds => SCHEMAS[ds].apps.filter(a => state.apps.has(a)).map(appName).join(L(", ", "، "));
  const top = chk ? [...chk.issues].sort((a, b) => (a.sev === b.sev ? 0 : a.sev === "critical" ? -1 : 1)).slice(0, 7) : [];
  const ring = chk ? chk.score : 0, C = 2 * Math.PI * 54;
  v.innerHTML = `
    <div class="view-head"><h2>${L("Your data", "بياناتك")}</h2><p>${L("One template per file. Gold columns are required. Dropdowns stop the typos before they happen.", "قالب لكل ملف. الأعمدة الذهبية إلزامية، والقوائم المنسدلة تمنع الأخطاء قبل حدوثها.")}</p></div>
    <label class="drop" id="drop"><input type="file" id="pick" multiple accept=".xlsx,.csv" hidden>
      <span class="drop-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v4h16v-4"/></svg></span>
      <span><b>${L("Drop your filled templates here", "أفلت القوالب المعبأة هنا")}</b><small>${L("Excel or CSV. I work out which file is which from its headers.", "Excel أو CSV. أتعرّف على كل ملف من عناوين أعمدته.")}</small></span>
      <span class="drop-or">${L("or", "أو")} <u>${L("choose files", "اختر الملفات")}</u>${state.demo ? "" : ` · <button type="button" class="linkish" id="useDemo">${L("load the sample company's files", "حمّل ملفات الشركة النموذجية")}</button>`}</span></label>
    <div class="data-grid">
      <ul class="files">${need.map(ds => { const n = state.data[ds]?.length, is = issuesBy(ds), c = is.filter(i => i.sev === "critical").length;
        return `<li class="${n ? (c ? "bad" : is.length ? "warn" : "ok") : ""}">
          <div class="fl-main"><b>${dsTitle(ds)}</b><span>${L("For", "لـ")} ${appNames(ds)}</span></div>
          <div class="fl-stat">${n ? `<b>${fmt(n)}</b> ${L("rows", "صف")}${is.length ? ` · <em>${is.length} ${L("to fix", "للتصحيح")}</em>` : ` · ${L("clean", "سليم")}`}` : L("Waiting for file", "بانتظار الملف")}</div>
          <button class="btn mini" data-t="${ds}" type="button">${L("Template", "القالب")}</button></li>`; }).join("")}</ul>
      <aside class="health">${chk ? `
        <div class="ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="54" class="bg"/><circle cx="60" cy="60" r="54" class="fg" style="stroke-dasharray:${C};stroke-dashoffset:${C * (1 - ring / 100)}"/></svg>
          <div><b>${ring}</b><span>${L("data health", "سلامة البيانات")}</span></div></div>
        <div class="counts"><span class="c"><b>${chk.crit}</b> ${L("critical", "حرجة")}</span><span class="w"><b>${chk.warn}</b> ${L("warnings", "تنبيهات")}</span><span><b>${fmt(chk.rows)}</b> ${L("rows read", "صفاً مقروءاً")}</span></div>
        <h3>${L("Fix these first", "صحّح هذه أولاً")}</h3>
        <ol class="fixes">${top.map(i => `<li class="${i.sev}"><span>${dsTitle(i.ds)}${i.row >= 0 ? L(`, row ${i.row + 2}`, `، الصف ${i.row + 2}`) : ""}</span>${esc(i.msg)}</li>`).join("")}</ol>
        <button class="btn ghost mini" id="fixList" type="button">${L(`Download all ${chk.issues.length} fixes as Excel`, `حمّل التصحيحات الـ ${chk.issues.length} كملف Excel`)}</button>`
      : `<h3>${L("Data health", "سلامة البيانات")}</h3><p class="muted">${L(`Drop a file and I'll check every row: required fields, formats, tax numbers for ${countryName(state.profile.country) || "your country"}, duplicates, and whether your files agree with each other.`, `أفلت ملفاً وسأفحص كل صف: الحقول الإلزامية، والصيغ، والأرقام الضريبية في ${countryName(state.profile.country) || "دولتك"}، والتكرار، وتطابق ملفاتك مع بعضها.`)}</p>`}</aside>
    </div>
    <div class="view-foot"><button class="btn ghost" id="back">${L("Back", "رجوع")}</button>
      <button class="btn primary" id="toAnswer" ${chk ? "" : "disabled"}>${chk && chk.crit ? L("Continue without the rows to fix", "تابع دون الصفوف التي تحتاج تصحيحاً") : L("Read my business", "اقرأ عملي")}</button></div>`;
  if (chk) say(chk.crit ? VEGA.dataIssues(new Set(chk.issues.map(i => i.ds + i.row)).size) : VEGA.dataClean()); else say(VEGA.dataHave());
  $("#back", v).onclick = () => { state.path = null; renderData(v); };
  $("#toAnswer", v).onclick = () => go("answer");
  $("#useDemo", v)?.addEventListener("click", async e => { e.preventDefault(); await loadDemo(); renderData(v); });
  v.querySelectorAll("[data-t]").forEach(b => b.onclick = async () => { const x = await import("./xlsx.js"); x.save(await x.templateFor(b.dataset.t, state.profile.country), `AURA ${SCHEMAS[b.dataset.t].title}.xlsx`); });
  $("#fixList", v)?.addEventListener("click", async () => { const x = await import("./xlsx.js"); x.save(await x.fixesWorkbook(state.check.issues), "AURA fixes.xlsx"); });
  const drop = $("#drop", v), pick = $("#pick", v);
  const take = async files => {
    const x = await import("./xlsx.js"); drop.classList.add("busy");
    const unknown = [];
    for (const f of files) { const r = await x.readUpload(f); if (r.ds) { state.data[r.ds] = r.rows; state.files[r.ds] = r.name; state.demo = false; if (!state.asOf) state.asOf = new Date().toISOString().slice(0, 10); } else unknown.push(f.name); }
    recheck(); renderData(v);
    if (unknown.length) say(L(`I couldn't recognise ${unknown.join(", ")}. Use the templates' column headers and drop it again.`, `لم أتعرف على ${unknown.join("، ")}. استخدم عناوين أعمدة القوالب ثم أعد رفعه.`));
  };
  pick.onchange = () => take([...pick.files]);
  drop.addEventListener("dragover", e => { e.preventDefault(); drop.classList.add("over"); });
  drop.addEventListener("dragleave", () => drop.classList.remove("over"));
  drop.addEventListener("drop", e => { e.preventDefault(); drop.classList.remove("over"); take([...e.dataTransfer.files]); });
}

const Q = (en, ar, opts, multi) => ({ k: en, t: [en, ar], opts, multi });
const O = (en, ar) => ({ v: en, t: [en, ar] });
const SCRATCH = {
  accounting: [Q("Chart of accounts", "دليل الحسابات", [O("Local standard", "المعيار المحلي"), O("Bring our own", "دليلنا الخاص"), O("Not sure", "غير متأكد")]), Q("Cost centres", "مراكز التكلفة", [O("Yes", "نعم"), O("No", "لا")]), Q("Currencies", "العملات", [O("One", "عملة واحدة"), O("Several", "عدة عملات")]), Q("Month-end close", "الإقفال الدوري", [O("Monthly", "شهري"), O("Quarterly", "ربع سنوي"), O("Not formal", "غير منتظم")])],
  sales: [Q("Channels", "قنوات البيع", [O("B2B", "للشركات"), O("B2C", "للأفراد"), O("Online", "عبر الإنترنت"), O("Point of sale", "نقاط البيع")], true), Q("Pricing", "التسعير", [O("One price list", "قائمة أسعار واحدة"), O("Per customer", "لكل عميل"), O("Contracts", "عقود")]), Q("Invoices a month", "عدد الفواتير شهرياً", [O("Under 100", "أقل من 100"), O("100 to 1,000", "من 100 إلى 1,000"), O("Over 1,000", "أكثر من 1,000")])],
  crm: [Q("Lead sources", "مصادر العملاء", [O("Referrals", "الإحالات"), O("Website", "الموقع"), O("Field sales", "المبيعات الميدانية"), O("Tenders", "المناقصات")], true), Q("Sales team", "فريق المبيعات", [O("1 to 3", "من 1 إلى 3"), O("4 to 10", "من 4 إلى 10"), O("Over 10", "أكثر من 10")])],
  inventory: [Q("Warehouses", "المستودعات", [O("1", "1"), O("2 to 3", "من 2 إلى 3"), O("4 or more", "4 أو أكثر")]), Q("Tracking", "التتبع", [O("Lots", "الدفعات"), O("Serial numbers", "الأرقام التسلسلية"), O("Expiry dates", "تواريخ الانتهاء"), O("None", "لا شيء")], true), Q("Valuation", "طريقة التقييم", [O("Average cost", "متوسط التكلفة"), O("FIFO", "الوارد أولاً صادر أولاً"), O("Not sure", "غير متأكد")])],
  hr: [Q("Payroll", "الرواتب", [O("Monthly", "شهرياً"), O("Twice a month", "مرتين شهرياً")]), Q("Workforce", "القوى العاملة", [O("Mostly nationals", "غالبيتهم مواطنون"), O("Mixed", "مختلطة"), O("Mostly expatriates", "غالبيتهم وافدون")]), Q("Attendance", "الحضور", [O("Biometric", "البصمة"), O("App", "تطبيق"), O("Manual", "يدوي")])],
  projects: [Q("Billing", "الفوترة", [O("Fixed price", "سعر ثابت"), O("Time and materials", "الوقت والمواد"), O("Milestones", "مراحل الإنجاز")], true), Q("Timesheets", "سجلات الوقت", [O("Yes", "نعم"), O("No", "لا")])]
};
export { SCRATCH };
function renderScratch(v) {
  v.innerHTML = `<div class="view-head"><h2>${L("Design from scratch", "التصميم من الصفر")}</h2><p>${L("Only the questions that change the design. Skip anything you don't know yet.", "الأسئلة التي تغيّر التصميم فقط. تجاوز ما لا تعرفه بعد.")}</p></div>
    <div class="scratch">${[...state.apps].map(a => `<section><h3>${appName(a)}</h3>${(SCRATCH[a] || []).map(q => `
      <div class="f wide"><span>${tr(q.t)}${q.multi ? ` <small>${L("any that apply", "كل ما ينطبق")}</small>` : ""}</span><div class="chips" data-q="${a}:${q.k}" data-multi="${q.multi ? 1 : ""}">${q.opts.map(o => { const cur = state.scratch[a + ":" + q.k] || []; const on = cur.includes(o.v);
        return `<button type="button" class="chip ${on ? "on" : ""}" aria-pressed="${on}" data-v="${o.v}">${tr(o.t)}</button>`; }).join("")}</div></div>`).join("")}</section>`).join("")}</div>
    <div class="view-foot"><button class="btn ghost" id="back">${L("Back", "رجوع")}</button><button class="btn primary" id="toAnswer">${L("Build my blueprint", "صمّم مخططي")}</button></div>`;
  say(VEGA.scratch());
  v.querySelectorAll(".chips").forEach(g => g.addEventListener("click", e => { const b = e.target.closest(".chip"); if (!b) return;
    const k = g.dataset.q, cur = state.scratch[k] || []; const i = cur.indexOf(b.dataset.v);
    state.scratch[k] = g.dataset.multi ? (i >= 0 ? cur.filter(x => x !== b.dataset.v) : [...cur, b.dataset.v]) : (i >= 0 ? [] : [b.dataset.v]); renderScratch(v); }));
  $("#back", v).onclick = () => { state.path = null; renderData(v); };
  $("#toAnswer", v).onclick = () => go("answer");
}
