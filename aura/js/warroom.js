/* AURA-VISION: the war room. The answer is told as scenes, each one a method that ERP vendors and strategy
   firms put in front of clients, run on the client's own rows: the cash cycle, a process map of every invoice,
   a decomposition tree, a collection matrix, whale curves, a growth-share matrix, a stock skyline, a
   compliance countdown, an issue tree with a full-potential bridge, and a roadmap with owners. */
import { fmt } from "./engine.js";
import { insights, bridge } from "./insight.js?v=11";
import { L, lang } from "./i18n.js";

const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const short = n => { const a = Math.abs(n); return a >= 1e6 ? (n / 1e6).toFixed(a >= 1e7 ? 1 : 2).replace(/\.?0+$/, "") + "m" : a >= 1e3 ? Math.round(n / 1e3) + "k" : fmt(Math.round(n)); };
const pct = x => `${Math.round(x * 100)}%`;
const T = p => L(p[0], p[1]);
const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const C = { violet: "#ff7030", lilac: "#d6dce6", cyan: "#6fe3ff", lime: "#d4ff3a", ember: "#ff5a3c", ok: "#5ef2a5", amber: "#ffb547", ice: "#f0f1f3", mute: "#a4a8b1", dim: "#6e727c" };

/* ---------- small motion kit ---------- */
const STILL = new URLSearchParams(location.search).has("still");
function seen(el, cb, threshold = 0.28) {
  if (!el) return;
  if (STILL) { setTimeout(() => { el.classList.add("in"); cb?.(); }, 50); return; }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.disconnect(); el.classList.add("in"); cb?.(); } }), { threshold });
  io.observe(el);
}
function visible(el, on) { const io = new IntersectionObserver(es => es.forEach(e => on(e.isIntersecting)), { threshold: 0.01 }); io.observe(el); }
function countUp(el, to, f = short, dur = 1400) {
  if (!el) return; if (reduce()) { el.textContent = f(to); return; }
  const t0 = performance.now();
  const step = t => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 4); el.textContent = f(to * e); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
function fitCanvas(cv) {
  const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
  cv.width = Math.max(1, Math.round(r.width * d)); cv.height = Math.max(1, Math.round(r.height * d));
  const g = cv.getContext("2d"); g.setTransform(d, 0, 0, d, 0, 0); return { g, w: r.width, h: r.height };
}
function glowSprite(color, size = 64) {
  const c = document.createElement("canvas"); c.width = c.height = size; const g = c.getContext("2d");
  const rg = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  rg.addColorStop(0, "#ffffff"); rg.addColorStop(0.18, color); rg.addColorStop(1, color + "00");
  g.fillStyle = rg; g.fillRect(0, 0, size, size); return c;
}
function loop(cv, draw) {
  let on = false, raf = 0, t0 = performance.now(), ctx = fitCanvas(cv);
  const tick = t => { draw(ctx, (t - t0) / 1000); if (on) raf = requestAnimationFrame(tick); };
  visible(cv, v => { on = (v || STILL) && !reduce(); if (on) { cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); } else if (reduce()) draw(ctx, 6); });
  addEventListener("resize", () => { ctx = fitCanvas(cv); if (!on) draw(ctx, 6); });
  draw(ctx, 0);
  return { still: t => draw(ctx, t) };
}

/* ---------- the page ---------- */
export function warRoom(v, state, a, F, ctx) {
  const { money, asOf, appNames, country, cName, sinceBar, kpiStrip, paceHTML, nextHTML, methodHTML } = ctx;
  const cur = a.cur;
  const ins = insights({ ...state.data, asOf: a.asOf }, state.apps, country, a);
  const lv = { collect: 0.3, clear: 0.5, restock: 1, reprice: 1 };
  const br0 = bridge(ins, a, lv);
  const find = id => F.find(f => f.id === id);
  const rowsN = state.data.invoices?.length || 0, linesN = state.data.lines?.length || 0, prodN = state.data.products?.length || 0, custN = state.data.customers?.length || 0;

  const scenes = [];
  if (ins.process) scenes.push(Object.assign(sceneProcess(ins, a, find, money), { ev: "cash" }));
  if (ins.deep?.price?.leak > 0) scenes.push(scenePrice(ins, a, find, money));
  if (ins.decomp) scenes.push(sceneDecomp(ins, a, find, money));
  if (ins.matrix) scenes.push(sceneMatrix(ins, a, find, money));
  if (ins.sky) scenes.push(Object.assign(sceneSky(ins, a, find, money), { ev: "stock" }));
  if (ins.bcg) scenes.push(sceneBCG(ins, a, find, money));
  if (ins.whale) scenes.push(Object.assign(sceneWhale(ins, a, find, money), { ev: "conc" }));
  if (find("zatca")) scenes.push(sceneCompliance(ins, a, find("zatca"), money));
  scenes.forEach((s, i) => s.n = i + 1);

  const ccc = ins.ccc;
  const heroLine = (ins.deep && (prizeOf(ins, a).cash > 0 || prizeOf(ins, a).profit > 0)) ? governing(state, ins, a, money) : ccc && ccc.locked > 0
    ? L(`<em>${money(ccc.locked)}</em> of your money is tied up in customers and shelves.`, `<em>${money(ccc.locked)}</em> من أموالك محبوسة لدى العملاء وعلى الرفوف.`)
    : L(`<em>${money(br0.total)}</em> can come back to you in 90 days.`, `<em>${money(br0.total)}</em> يمكن أن تعود إليك خلال 90 يوماً.`);

  v.innerHTML = `
  <article class="wr" id="ans">
    ${ctx.before || ""}
    <header class="wr-hero">
      <div class="wr-hero-txt">
        <p class="wr-meta">${ctx.sample ? `<span class="sample-tag">${L("Sample company", "شركة نموذجية")}</span>` : ""}${esc(state.profile.company)}${L(", ", "، ")}${cName}. ${L(`Twelve months to ${asOf}.`, `اثنا عشر شهراً حتى ${asOf}.`)}</p>
        <h2 class="wr-h">${heroLine}</h2>
        <p class="wr-sub">${ccc ? L(`Customers take <b>${Math.round(ccc.dso || 0)} days</b> to pay you${ccc.dio ? `, stock waits <b>${Math.round(ccc.dio)} days</b> on the shelf` : ""}${ccc.dpo ? `, and suppliers give you <b>${Math.round(ccc.dpo)} days</b>` : ""}. The answer comes first, then the evidence behind each line of it, then the plan.`,
          `يحتاج عملاؤك <b>${Math.round(ccc.dso || 0)} يوماً</b> للسداد${ccc.dio ? `، ويبقى المخزون <b>${Math.round(ccc.dio)} يوماً</b> على الرف` : ""}${ccc.dpo ? `، ويمنحك الموردون <b>${Math.round(ccc.dpo)} يوماً</b>` : ""}. الإجابة أولاً، ثم الأدلة وراء كل سطر منها، ثم الخطة.`) : ""}</p>
        <div class="wr-read"><span><b data-count="${rowsN}">0</b>${L("invoices", "فاتورة")}</span><span><b data-count="${linesN}">0</b>${L("lines", "بند")}</span><span><b data-count="${custN}">0</b>${L("customers", "عميل")}</span><span><b data-count="${prodN}">0</b>${L("products", "منتج")}</span><span class="apps">${appNames.join(" · ")}</span></div>
        <div class="wr-act">
          <a class="btn primary" href="#scene-1">${L("Walk me through it", "اعرض لي التفاصيل")}</a>
          <button class="btn ghost" id="pdf" type="button">${L("Download as PDF", "حمّل PDF")}</button>
          <button class="btn ghost" id="mail" type="button">${L("Email me the write-up", "أرسل لي التقرير")}</button>
          <button class="btn ghost" id="restart" type="button">${L("Start again", "ابدأ من جديد")}</button>
        </div>
      </div>
      ${ccc ? `<figure class="orbit-fig" dir="ltr">
        <canvas id="orbit" aria-label="${L("The cash cycle drawn as a ring", "دورة النقد مرسومة كحلقة")}"></canvas>
        <div class="orbit-mid"><b id="cccDays">0</b><span>${L("days your cash is away", "يوماً يغيب فيها نقدك")}</span></div>
        <ul class="orbit-key">
          ${ccc.dio ? `<li class="k-dio"><i></i>${L("On the shelf", "على الرف")}<b>${Math.round(ccc.dio)}d</b></li>` : ""}
          ${ccc.dso ? `<li class="k-dso"><i></i>${L("Waiting for customers", "بانتظار العملاء")}<b>${Math.round(ccc.dso)}d</b></li>` : ""}
          ${ccc.dpo ? `<li class="k-dpo"><i></i>${L("Funded by suppliers", "يموله الموردون")}<b>−${Math.round(ccc.dpo)}d</b></li>` : ""}
        </ul>
        <figcaption>${L("Cash conversion cycle, the working-capital view finance teams get in Oracle and SAP", "دورة تحويل النقد، كما تراها فرق المالية في Oracle وSAP")}</figcaption>
      </figure>` : ""}
    </header>
    ${sinceBar}
    ${kpiStrip}
    ${execHTML(state, ins, a, money)}
    ${bizHTML(ins, a, state, money)}
    <div class="ev-head"><span>${L("The evidence", "الأدلة")}</span><p>${L("The system view: each chart below supports one line of the answer.", "زاوية النظام: كل رسم أدناه يدعم سطراً من الإجابة.")}</p></div>

    <aside class="tally" aria-live="polite"><span>${L("Found so far", "ما وجدناه حتى الآن")}</span><b id="tally">${cur} 0</b>
      <ol>${scenes.map(s => `<li><a href="#scene-${s.n}" title="${esc(s.short)}">${s.n}</a></li>`).join("")}<li><a href="#scene-prize" title="${L("The prize", "الجائزة")}">€</a></li></ol></aside>

    ${scenes.map(s => `
    <section class="scene ${s.cls || ""}" id="scene-${s.n}" data-gain="${Math.round(s.gain || 0)}">${s.ev ? `<span class="ev-anchor" id="ev-${s.ev}"></span>` : ""}
      <div class="sc-txt">
        <p class="lens"><span class="ln">${String(s.n).padStart(2, "0")}</span><span class="lm">${s.method}</span><span class="lw">${s.who}</span></p>
        <h3>${s.verdict}</h3>
        <p class="sc-body">${s.body}</p>
        <div class="chips">${s.chips.map(c => `<div class="chip ${c.tone || ""}"><b ${c.n != null ? `data-count="${c.n}" data-fmt="${c.fmt || "short"}"` : ""}>${c.n != null ? "0" : c.text}</b><span>${c.label}</span></div>`).join("")}</div>
        <div class="decide"><span class="dk">${L("Decision", "القرار")}</span><p>${s.decision}</p><div class="dm"><span>${L("Owner", "المسؤول")}<b>${s.owner}</b></span><span>${L("When", "متى")}<b>${s.when}</b></span>${s.rows ? `<button class="linkish" data-rows="${s.rows}" type="button">${L("See the rows", "اعرض الصفوف")}</button>` : ""}</div></div>
      </div>
      <div class="sc-stage" dir="ltr">${s.html}</div>
    </section>`).join("")}

    ${scenePrize(ins, a, br0, money, lv)}
    ${sceneRoad(ins, a, F, money)}
    ${ctx.embedded ? "" : `${chooserHTML([
      { k: "solutions", icon: "◆", t: L("What I can do for you", "ما يمكنني فعله لك"), p: L("The engagements that turn each line of this answer into work, with time and target.", "الأعمال التي تحوّل كل سطر من هذه الإجابة إلى تنفيذ، بالمدة والهدف.") },
      { k: "pace", icon: "↻", t: L("Keep this answer current", "أبقِ هذه الإجابة محدّثة"), p: L("A weekly reminder to bring fresh files, so the numbers move with the business.", "تذكير أسبوعي لإحضار ملفات جديدة، لتتحرك الأرقام مع العمل.") }])}
    <div class="reveal" id="rv-solutions" hidden>${solutionsHTML(state, ins, a, money, state.apps)}</div>
    <div class="reveal" id="rv-pace" hidden>${paceHTML}</div>
    ${nextHTML}`}
    ${methodHTML}
  </article>
  <dialog class="rows" id="rows"><form method="dialog"><button class="x" aria-label="${L("Close", "إغلاق")}">×</button></form><div id="rowsBody"></div></dialog>`;

  document.body.classList.add("in-war");
  // counters and scene reveals
  v.querySelectorAll(".wr-read b[data-count]").forEach(b => countUp(b, +b.dataset.count, n => fmt(Math.round(n)), 1600));
  let tally = 0; const tEl = v.querySelector("#tally");
  const bump = g => { const from = tally; tally += g; if (!g) return; const t0 = performance.now();
    const step = t => { const k = Math.min(1, (t - t0) / 900), e = 1 - Math.pow(1 - k, 3); tEl.textContent = `${cur} ${short(from + g * e)}`; if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step); v.querySelector(".tally").classList.remove("pop"); void tEl.offsetWidth; v.querySelector(".tally").classList.add("pop"); };
  const navLinks = [...v.querySelectorAll(".tally a")];
  v.querySelectorAll(".scene[data-gain]").forEach((sec, i) => {
    seen(sec, () => {
      sec.querySelectorAll(".chip b[data-count]").forEach(b => countUp(b, +b.dataset.count, b.dataset.fmt === "int" ? n => fmt(Math.round(n)) : b.dataset.fmt === "pct" ? n => `${Math.round(n)}%` : b.dataset.fmt === "pct1" ? n => `${n.toFixed(1)}%` : b.dataset.fmt === "money" ? n => `${cur} ${short(n)}` : short));
      bump(+sec.dataset.gain || 0); navLinks[i]?.classList.add("got");
      scenes[i]?.play?.(sec);
    });
    new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) navLinks.forEach((l, k) => l.classList.toggle("on", k === i)); }), { rootMargin: "-45% 0px -45% 0px" }).observe(sec);
  });
  const hero = v.querySelector(".wr-hero"); seen(hero, () => {}, 0.05);
  const tallyBox = v.querySelector(".tally");
  new IntersectionObserver(es => es.forEach(e => tallyBox.classList.toggle("show", !e.isIntersecting && e.boundingClientRect.top < 0)), { threshold: 0 }).observe(hero);

  // the hero ring
  if (ccc) { heroOrbit(v.querySelector("#orbit"), ccc); countUp(v.querySelector("#cccDays"), Math.max(0, ccc.days), n => Math.round(n), 1800); }
  wirePrize(v, ins, a, lv, money);
  seen(v.querySelector("#exec"), () => {}, 0.15);
  v.querySelectorAll(".bz").forEach(p => seen(p, () => {}, 0.2));
  const open = id => { const r = v.querySelector("#rv-" + id); if (!r) return; v.querySelectorAll(".reveal").forEach(x => { if (x !== r) x.hidden = true; }); r.hidden = false; requestAnimationFrame(() => { r.classList.add("in"); r.querySelectorAll("section").forEach(x => x.classList.add("in")); r.scrollIntoView({ behavior: "smooth", block: "start" }); }); };
  wireChooser(v, { solutions: () => open("solutions"), pace: () => open("pace") });
  ctx.onMount?.(v);
  seen(v.querySelector("#scene-prize"), () => { v.querySelector("#scene-prize").dataset.ready = 1; navLinks.at(-1)?.classList.add("got"); });
  seen(v.querySelector("#road"), () => {});
  return { ins, total: () => bridge(ins, a, lv).total };
}

/* ======================================================================== hero: cash orbit */
function heroOrbit(cv, ccc) {
  const segs = [ccc.dio && ["dio", ccc.dio, C.violet], ccc.dso && ["dso", ccc.dso, C.cyan]].filter(Boolean);
  const out = segs.reduce((s, x) => s + x[1], 0) || 1, dpo = ccc.dpo || 0;
  const sp = { v: glowSprite(C.violet), c: glowSprite(C.cyan), l: glowSprite(C.lime), w: glowSprite("#ffffff", 32) };
  const coins = Array.from({ length: 70 }, (_, i) => ({ p: i / 70, s: 0.035 + Math.random() * 0.02, r: Math.random() }));
  const stars = Array.from({ length: 90 }, () => [Math.random(), Math.random(), Math.random()]);
  loop(cv, ({ g, w, h }, t) => {
    g.clearRect(0, 0, w, h);
    const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.4, r2 = R * 0.74;
    stars.forEach(([x, y, z]) => { g.fillStyle = `rgba(220,224,232,${0.15 + 0.35 * Math.abs(Math.sin(t * 0.6 + z * 9))})`; g.fillRect(x * w, y * h, 1.2, 1.2); });
    // tracks
    g.lineCap = "round";
    g.strokeStyle = "rgba(214,220,230,.10)"; g.lineWidth = 18; g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = "rgba(214,220,230,.07)"; g.lineWidth = 10; g.beginPath(); g.arc(cx, cy, r2, 0, Math.PI * 2); g.stroke();
    // tick marks every 10 days around the outer ring
    const scale = Math.max(out, dpo, 1);
    for (let d = 0; d <= scale; d += 10) { const ang = -Math.PI / 2 + (d / scale) * Math.PI * 2; g.strokeStyle = "rgba(240,241,243,.25)"; g.lineWidth = 1;
      g.beginPath(); g.moveTo(cx + Math.cos(ang) * (R + 14), cy + Math.sin(ang) * (R + 14)); g.lineTo(cx + Math.cos(ang) * (R + 20), cy + Math.sin(ang) * (R + 20)); g.stroke(); }
    // grow-in
    const k = Math.min(1, t / 1.6), e = 1 - Math.pow(1 - k, 3);
    let a0 = -Math.PI / 2;
    segs.forEach(([id, d, col]) => {
      const a1 = a0 + (d / scale) * Math.PI * 2 * e;
      const grd = g.createLinearGradient(cx - R, cy - R, cx + R, cy + R); grd.addColorStop(0, col); grd.addColorStop(1, col + "aa");
      g.shadowColor = col; g.shadowBlur = 22; g.strokeStyle = grd; g.lineWidth = 14; g.beginPath(); g.arc(cx, cy, R, a0 + 0.02, a1 - 0.02); g.stroke(); g.shadowBlur = 0;
      a0 = a1;
    });
    if (dpo) { // supplier funding runs the other way on the inner ring
      g.shadowColor = C.lime; g.shadowBlur = 18; g.strokeStyle = C.lime; g.lineWidth = 7; g.setLineDash([2, 9]); g.lineDashOffset = -t * 30;
      g.beginPath(); g.arc(cx, cy, r2, -Math.PI / 2, -Math.PI / 2 - (dpo / scale) * Math.PI * 2 * e, true); g.stroke(); g.setLineDash([]); g.shadowBlur = 0;
    }
    // coins travelling the cycle
    g.globalCompositeOperation = "lighter";
    coins.forEach(c => {
      const p = (c.p + t * c.s) % 1; const ang = -Math.PI / 2 + p * Math.PI * 2 * (out / scale);
      const d = p * out; const col = segs.length > 1 && d > segs[0][1] ? sp.c : segs[0][0] === "dio" ? sp.v : sp.c;
      const rr = R + (c.r - 0.5) * 10, x = cx + Math.cos(ang) * rr, y = cy + Math.sin(ang) * rr, s = 10 + c.r * 10;
      if (p * out / scale < e * (out / scale)) g.drawImage(col, x - s / 2, y - s / 2, s, s);
    });
    if (dpo) for (let i = 0; i < 18; i++) { const p = ((i / 18) + t * 0.05) % 1; const ang = -Math.PI / 2 - p * (dpo / scale) * Math.PI * 2; const x = cx + Math.cos(ang) * r2, y = cy + Math.sin(ang) * r2; g.drawImage(sp.l, x - 7, y - 7, 14, 14); }
    // the moment cash comes home
    const pulse = (t * 0.5) % 1; g.globalAlpha = 1 - pulse; g.drawImage(sp.w, cx - 16 - pulse * 30, cy - R - 16 - pulse * 30, 32 + pulse * 60, 32 + pulse * 60); g.globalAlpha = 1;
    g.globalCompositeOperation = "source-over";
  });
}

/* ======================================================================== 1. process map */
function sceneProcess(ins, a, find, money) {
  const p = ins.process, cur = a.cur, od = p.od30.n + p.odMid.n + p.od90.n, odV = p.od30.v + p.odMid.v + p.od90.v;
  const happy = p.happy ?? 0;
  const s = {
    short: L("Every invoice, mapped", "كل فاتورة على الخريطة"), cls: "sc-process", gain: odV, rows: find("cash") ? "cash" : null,
    method: L("Process mining", "تنقيب العمليات"), who: L("The way SAP Signavio and Celonis map a process", "بأسلوب SAP Signavio وCelonis في رسم العمليات"),
    verdict: L(`Only <em>${pct(happy)}</em> of your invoices follow the path you designed: paid by the due date.`, `<em>${pct(happy)}</em> فقط من فواتيرك تسلك المسار الذي صممته: الدفع قبل موعد الاستحقاق.`),
    body: L(`I followed all ${fmt(p.issued.n)} invoices from the day they were issued. Your terms average ${Math.round(p.terms)} days. ${fmt(p.late.n)} were paid late, by ${Math.round(p.late.lateBy || 0)} days on average, and ${od} are past due right now.`, `تتبعت ${fmt(p.issued.n)} فاتورة من يوم إصدارها. متوسط شروط السداد لديك ${Math.round(p.terms)} يوماً. ${fmt(p.late.n)} فاتورة دُفعت متأخرة بمتوسط ${Math.round(p.late.lateBy || 0)} يوماً، و${od} فاتورة متأخرة الآن.`),
    chips: [{ n: Math.round(happy * 100), fmt: "pct", label: L("on the designed path", "على المسار المصمم"), tone: "lime" }, { n: p.late.n, fmt: "int", label: L("paid late", "دُفعت متأخرة"), tone: "amber" }, { n: odV, fmt: "money", label: L(`overdue in ${od} invoices`, `متأخرة في ${od} فاتورة`), tone: "ember" }],
    decision: L("Make lateness impossible to ignore: automatic reminders on day 1, 15 and 30 past due, and a credit hold at day 60.", "اجعل التأخير غير قابل للتجاهل: تذكيرات تلقائية في اليوم 1 و15 و30 بعد الاستحقاق، وإيقاف الائتمان عند اليوم 60."),
    owner: L("Finance", "المالية"), when: L("This week", "هذا الأسبوع"),
    html: `<figure class="proc"><canvas id="procCv"></canvas><figcaption>${L("Each dot is an invoice. Thickness is how many take that route.", "كل نقطة فاتورة. السُمك يعني عدد الفواتير على هذا المسار.")}</figcaption></figure>`
  };
  s.play = sec => processCanvas(sec.querySelector("#procCv"), p, cur);
  return s;
}
function processCanvas(cv, p, cur) {
  const nodes = [
    { k: "issued", x: 0.08, y: 0.5, t: L("Issued", "صدرت"), n: p.issued.n, v: p.issued.v, c: C.lilac },
    { k: "due", x: 0.32, y: 0.5, t: L("Due date", "الاستحقاق"), c: C.lilac, hub: true },
    { k: "onTime", x: 0.8, y: 0.1, t: L("Paid on time", "دُفعت في الموعد"), n: p.onTime.n, v: p.onTime.v, c: C.lime },
    { k: "late", x: 0.8, y: 0.28, t: L("Paid late", "دُفعت متأخرة"), n: p.late.n, v: p.late.v, c: C.amber },
    { k: "notDue", x: 0.8, y: 0.46, t: L("Open, not due", "مفتوحة، لم تستحق"), n: p.notDue.n, v: p.notDue.v, c: C.cyan },
    { k: "od30", x: 0.8, y: 0.62, t: L("1 to 30 days late", "متأخرة 1 إلى 30 يوماً"), n: p.od30.n, v: p.od30.v, c: "#ff8a5c" },
    { k: "odMid", x: 0.8, y: 0.77, t: L("31 to 90 days late", "متأخرة 31 إلى 90 يوماً"), n: p.odMid.n, v: p.odMid.v, c: C.ember },
    { k: "od90", x: 0.8, y: 0.92, t: L("Over 90 days", "أكثر من 90 يوماً"), n: p.od90.n, v: p.od90.v, c: "#ff2d55" }
  ];
  const ends = nodes.slice(2).filter(n => n.n > 0), N = p.issued.n || 1;
  const spr = Object.fromEntries(ends.map(n => [n.k, glowSprite(n.c, 40)]));
  const parts = []; ends.forEach(n => { const m = Math.max(2, Math.round(n.n / N * 220)); for (let i = 0; i < m; i++) parts.push({ e: n, p: Math.random(), s: 0.07 + Math.random() * 0.05, j: (Math.random() - 0.5) }); });
  const bez = (x0, y0, x1, y1, t) => { const mx = (x0 + x1) / 2; const u = 1 - t; return [u * u * u * x0 + 3 * u * u * t * mx + 3 * u * t * t * mx + t * t * t * x1, u * u * u * y0 + 3 * u * u * t * y0 + 3 * u * t * t * y1 + t * t * t * y1]; };
  const rtl = lang() === "ar";
  loop(cv, ({ g, w, h }, t) => {
    g.clearRect(0, 0, w, h);
    const narrow = w < 560, X = x => x * w, Y = y => 18 + y * (h - 36), k = Math.min(1, t / 1.4), ease = 1 - Math.pow(1 - k, 3);
    g.font = `600 ${narrow ? 11 : 13}px 'Space Grotesk','Plex Arabic',sans-serif`;
    const pw = Math.max(...ends.map(n => Math.max(g.measureText(n.t).width, g.measureText(`${fmt(n.n)} · ${cur} ${short(n.v)}`).width))) + 30;
    const endX = w - 4 - pw;
    const A = nodes[0], B = nodes[1];
    // trunk
    g.lineCap = "round";
    const trunkW = 26;
    const tg = g.createLinearGradient(X(A.x), 0, X(B.x), 0); tg.addColorStop(0, "rgba(214,220,230,.55)"); tg.addColorStop(1, "rgba(214,220,230,.25)");
    g.strokeStyle = tg; g.lineWidth = trunkW; g.beginPath(); g.moveTo(X(A.x) + 46, Y(A.y)); g.lineTo(X(A.x) + 46 + (X(B.x) - X(A.x) - 46) * ease, Y(B.y)); g.stroke();
    // branches
    ends.forEach(n => {
      const wdt = Math.max(2, (n.n / N) * trunkW * 1.6);
      g.strokeStyle = n.c + (n.k === "onTime" ? "aa" : "55"); g.lineWidth = wdt;
      g.beginPath(); const steps = 30; for (let i = 0; i <= steps * ease; i++) { const [x, y] = bez(X(B.x), Y(B.y), endX, Y(n.y), i / steps); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
    });
    // invoices moving
    if (k >= 1) {
      g.globalCompositeOperation = "lighter";
      parts.forEach(q => {
        const pp = (q.p + t * q.s) % 1; let x, y;
        if (pp < 0.38) { const u = pp / 0.38; x = X(A.x) + 46 + (X(B.x) - X(A.x) - 46) * u; y = Y(A.y) + q.j * trunkW * 0.7; }
        else { [x, y] = bez(X(B.x), Y(B.y), endX, Y(q.e.y), (pp - 0.38) / 0.62); y += q.j * 3; }
        g.drawImage(spr[q.e.k], x - 5, y - 5, 10, 10);
      });
      g.globalCompositeOperation = "source-over";
    }
    // nodes
    g.textBaseline = "middle"; g.font = "600 13px 'Space Grotesk','Plex Arabic',sans-serif";
    const f1 = `600 ${narrow ? 11 : 13}px 'Space Grotesk','Plex Arabic',sans-serif`, f2 = `500 ${narrow ? 10.5 : 12}px 'Space Grotesk','Plex Arabic',sans-serif`;
    const pill = (x, y, col, txt, sub, alignRight) => {
      g.font = f1; const w1 = g.measureText(txt).width; g.font = f2; const w2 = sub ? g.measureText(sub).width : 0;
      const bw = Math.max(w1, w2) + 26, bh = sub ? (narrow ? 36 : 42) : 30, bx = alignRight ? x - bw : x, by = y - bh / 2;
      g.fillStyle = "rgba(11,12,14,.92)"; g.strokeStyle = col; g.lineWidth = 1.2; g.beginPath(); g.roundRect(bx, by, bw, bh, 10); g.fill(); g.stroke();
      g.fillStyle = col; g.beginPath(); g.arc(bx + 11, by + (sub ? 13 : bh / 2), 3.5, 0, 7); g.fill();
      g.fillStyle = C.ice; g.font = f1; g.textAlign = "left"; g.fillText(txt, bx + 20, by + (sub ? (narrow ? 12 : 13) : bh / 2));
      if (sub) { g.fillStyle = C.mute; g.font = f2; g.fillText(sub, bx + 20, by + (narrow ? 26 : 30)); }
    };
    pill(narrow ? 2 : X(A.x) - 30, narrow ? Y(A.y) - 44 : Y(A.y), C.lilac, A.t, `${fmt(A.n)} · ${cur} ${short(A.v)}`);
    g.fillStyle = "rgba(11,12,14,.95)"; g.strokeStyle = C.lilac; g.lineWidth = 2; g.beginPath(); g.arc(X(B.x), Y(B.y), 17, 0, 7); g.fill(); g.stroke();
    g.fillStyle = C.ice; g.font = "700 11px 'Space Grotesk',sans-serif"; g.textAlign = "center"; g.fillText(`${Math.round(p.terms)}d`, X(B.x), Y(B.y));
    g.fillStyle = C.mute; g.font = "500 12px 'Space Grotesk','Plex Arabic',sans-serif"; g.fillText(B.t, X(B.x), Y(B.y) + 30);
    if (k >= 0.9) ends.forEach(n => pill(endX, Y(n.y), n.c, n.t, `${fmt(n.n)} · ${cur} ${short(n.v)}`));
    void rtl;
  });
}

/* ======================================================================== 2. decomposition tree */
function sceneDecomp(ins, a, find, money) {
  const d = ins.decomp, top = d.tree[0], share = top.v / d.total;
  const topKid = top.kids[0];
  return {
    short: L("Where the late money is", "أين المال المتأخر"), cls: "sc-decomp", gain: 0, rows: find("cash") ? "cash" : null,
    method: L("Decomposition tree", "شجرة التفكيك"), who: L("Power BI's way of splitting one number until the cause shows", "أسلوب Power BI في تفكيك الرقم حتى يظهر السبب"),
    verdict: L(`<em>${pct(share)}</em> of everything overdue sits in ${esc(top.name)}, with ${top.count === 1 ? "one customer" : `${top.count} customers`}.`, `<em>${pct(share)}</em> من كل المتأخرات في ${esc(top.name)}، لدى ${top.count === 1 ? "عميل واحد" : `${top.count} عملاء`}.`),
    body: L(`Overdue money split by city, then by customer. Tap a city to open it. ${esc(topKid.name)} alone owes ${money(topKid.v)}.`, `المتأخرات مقسمة حسب المدينة ثم حسب العميل. اضغط على مدينة لفتحها. ${esc(topKid.name)} وحده مدين بـ ${money(topKid.v)}.`),
    chips: [{ n: d.total, fmt: "money", label: L("overdue in total", "إجمالي المتأخر"), tone: "ember" }, { n: Math.round(share * 100), fmt: "pct", label: esc(top.name) }, { n: topKid.v, fmt: "money", label: esc(topKid.name), tone: "amber" }],
    decision: L(`Put ${esc(topKid.name)} on a dated payment plan this week, signed by their finance head, before any new order ships.`, `ضع ${esc(topKid.name)} على خطة سداد بتواريخ هذا الأسبوع، موقعة من مدير ماليته، قبل شحن أي طلب جديد.`),
    owner: L("Finance, with the account manager", "المالية مع مدير الحساب"), when: L("This week", "هذا الأسبوع"),
    html: `<div class="dtree" data-total="${d.total}">
      <div class="dt-col dt-root"><button class="dt-node root" style="--w:1"><span>${L("Overdue", "المتأخر")}</span><b>${a.cur} ${short(d.total)}</b></button></div>
      <svg class="dt-links" aria-hidden="true"></svg>
      <div class="dt-col dt-cities">${d.tree.map((c, i) => `<button class="dt-node city ${i ? "" : "on"}" data-i="${i}" style="--w:${c.v / top.v};--d:${i * 90}ms"><span>${esc(c.name)}</span><b>${short(c.v)}</b><i>${pct(c.v / d.total)}</i></button>`).join("")}${d.rest ? `<div class="dt-rest">${L("Other cities", "مدن أخرى")} ${short(d.rest)}</div>` : ""}</div>
      <div class="dt-col dt-kids" id="dtKids"></div>
    </div>`,
    play: sec => decompPlay(sec, d)
  };
}
function decompPlay(sec, d) {
  const box = sec.querySelector(".dtree"), kids = sec.querySelector("#dtKids"), svg = sec.querySelector(".dt-links");
  const show = i => {
    const c = d.tree[i]; const max = c.kids[0]?.v || 1;
    sec.querySelectorAll(".dt-node.city").forEach(b => b.classList.toggle("on", +b.dataset.i === i));
    kids.innerHTML = c.kids.map((k, j) => `<div class="dt-node kid" style="--w:${k.v / max};--d:${j * 70}ms"><span>${esc(k.name)}</span><b>${short(k.v)}</b></div>`).join("") + (c.count > c.kids.length ? `<div class="dt-rest">+${c.count - c.kids.length}</div>` : "");
    requestAnimationFrame(() => { kids.classList.remove("go"); void kids.offsetWidth; kids.classList.add("go"); links(); });
  };
  const links = () => {
    const r0 = box.getBoundingClientRect(); svg.setAttribute("viewBox", `0 0 ${r0.width} ${r0.height}`);
    const mid = el => { const r = el.getBoundingClientRect(); return [r.left - r0.left, r.right - r0.left, r.top - r0.top + r.height / 2]; };
    const root = mid(sec.querySelector(".dt-node.root")); let p = "";
    sec.querySelectorAll(".dt-node.city").forEach(b => { const m = mid(b); p += `<path class="${b.classList.contains("on") ? "hot" : ""}" d="M${root[1]},${root[2]} C${(root[1] + m[0]) / 2},${root[2]} ${(root[1] + m[0]) / 2},${m[2]} ${m[0]},${m[2]}"/>`; });
    const on = sec.querySelector(".dt-node.city.on"); if (on) { const m = mid(on); kids.querySelectorAll(".dt-node").forEach(k => { const q = mid(k); p += `<path class="hot kid" d="M${m[1]},${m[2]} C${(m[1] + q[0]) / 2},${m[2]} ${(m[1] + q[0]) / 2},${q[2]} ${q[0]},${q[2]}"/>`; }); }
    svg.innerHTML = p;
  };
  sec.querySelectorAll(".dt-node.city").forEach(b => b.onclick = () => show(+b.dataset.i));
  addEventListener("resize", links);
  setTimeout(() => show(0), 500);
}

/* ======================================================================== 3. collection matrix */
function sceneMatrix(ins, a, find, money) {
  const m = ins.matrix, Q = m.quads, esc8 = m.pts.filter(p => p.q === "escalate").sort((x, y) => y.v - x.v);
  const W = 640, H = 440, pad = 46, top = 64;
  const maxLate = Math.max(120, ...m.pts.map(p => p.maxLate)), maxV = Math.max(...m.pts.map(p => p.v)), minV = Math.max(1, Math.min(...m.pts.map(p => p.v)));
  const xs = d => pad + 14 + (Math.min(d, maxLate) / maxLate) * (W - pad - 60);
  const ys = v => H - pad - 14 - (Math.log(v / minV) / Math.log(maxV / minV || 2)) * (H - pad - 14 - top);
  const maxR = Math.max(...m.pts.map(p => p.rev)) || 1;
  const x60 = xs(60), yMid = ys(m.vMid);
  const col = { escalate: C.ember, call: C.amber, provision: C.lilac, automate: C.cyan };
  const qName = { escalate: L("Escalate now", "تصعيد فوري"), call: L("Call this week", "اتصال هذا الأسبوع"), provision: L("Provide for it", "تكوين مخصص"), automate: L("Automate reminders", "تذكير آلي") };
  return {
    short: L("Who to call first", "بمن تتصل أولاً"), cls: "sc-matrix", gain: 0, rows: find("cash") ? "cash" : null,
    method: L("Collection priority matrix", "مصفوفة أولويات التحصيل"), who: L("Eisenhower urgency with ICE scoring, as used in turnaround work", "عاجل ومهم مع تقييم ICE، كما في مشاريع إعادة الهيكلة"),
    verdict: esc8.length ? L(`${esc8.length === 1 ? "One account holds" : `${esc8.length} accounts hold`} <em>${money(Q.escalate.v)}</em> and ${esc8.length === 1 ? "is" : "are"} more than 60 days late. Start there.`, `${esc8.length === 1 ? "حساب واحد يحمل" : `${esc8.length} حسابات تحمل`} <em>${money(Q.escalate.v)}</em> ومتأخرة أكثر من 60 يوماً. ابدأ بها.`) : L("No large account is badly late. Automate the small ones.", "لا يوجد حساب كبير متأخر بشدة. أتمت متابعة الحسابات الصغيرة."),
    body: L(`Every customer who owes you late money, placed by how late and how much. Bubble size is what they buy from you in a year, so you can see who you cannot afford to lose.`, `كل عميل عليه مبالغ متأخرة، موضوع حسب مدة التأخير وحجم المبلغ. حجم الفقاعة هو مشترياته السنوية، لترى من لا يمكنك خسارته.`),
    chips: ["escalate", "call", "provision", "automate"].map(k => ({ text: `${Q[k].n}`, label: `${qName[k]} · ${short(Q[k].v)}`, tone: { escalate: "ember", call: "amber", provision: "lilac", automate: "cyan" }[k] })),
    decision: L(`Owner-to-owner call with ${esc8.slice(0, 2).map(p => esc(p.name)).join(L(" and ", " و"))}. Small accounts get automatic reminders, so collectors spend their time where the money is.`, `اتصال من الإدارة إلى الإدارة مع ${esc8.slice(0, 2).map(p => esc(p.name)).join(" و")}. والحسابات الصغيرة تحصل على تذكير آلي ليركز فريق التحصيل حيث المال.`),
    owner: L("General manager and finance", "المدير العام والمالية"), when: L("Next 10 days", "خلال 10 أيام"),
    html: `<figure class="mtx"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${L("Overdue customers by days late and amount", "العملاء المتأخرون حسب أيام التأخير والمبلغ")}">
      <rect x="${x60}" y="20" width="${W - 16 - x60}" height="${yMid - 20}" class="qz esc"/><rect x="${pad}" y="20" width="${x60 - pad}" height="${yMid - 20}" class="qz call"/>
      <rect x="${x60}" y="${yMid}" width="${W - 16 - x60}" height="${H - pad - yMid}" class="qz prov"/><rect x="${pad}" y="${yMid}" width="${x60 - pad}" height="${H - pad - yMid}" class="qz auto"/>
      <line x1="${x60}" y1="16" x2="${x60}" y2="${H - pad}" class="qline"/><line x1="${pad}" y1="${yMid}" x2="${W - 16}" y2="${yMid}" class="qline"/>
      <text x="${W - 24}" y="40" class="qt esc" text-anchor="end">${qName.escalate}</text><text x="${pad + 10}" y="40" class="qt call">${qName.call}</text>
      <text x="${W - 24}" y="${H - pad - 12}" class="qt prov" text-anchor="end">${qName.provision}</text><text x="${pad + 10}" y="${H - pad - 12}" class="qt auto">${qName.automate}</text>
      ${[0, 30, 60, 90, 120].filter(x => x <= maxLate).map(x => `<text x="${xs(x)}" y="${H - pad + 20}" class="ax" text-anchor="middle">${x}</text>`).join("")}
      <text x="${(W + pad) / 2}" y="${H - 6}" class="axt" text-anchor="middle">${L("Days late (oldest invoice)", "أيام التأخير (أقدم فاتورة)")}</text>
      <text x="14" y="${(H - pad) / 2}" class="axt" text-anchor="middle" transform="rotate(-90 14 ${(H - pad) / 2})">${L("Amount overdue", "المبلغ المتأخر")}</text>
      ${(() => { const lab = [...m.pts].filter(p => p.q === "escalate" || p.q === "call").sort((p, q) => ys(p.v) - ys(q.v)).slice(0, 3); const ly = {}; let prev = -1e9;
        lab.forEach(p => { const y = Math.max(ys(p.v), prev + 18); ly[p.id] = y; prev = y; });
        return m.pts.sort((p, q) => q.rev - p.rev).map((p, i) => { const r = 5 + Math.sqrt(p.rev / maxR) * 17, L1 = p.id in ly, right = xs(p.maxLate) > W / 2;
          return `<g class="dot ${p.q}" style="--x:${xs(p.maxLate)}px;--y:${ys(p.v)}px;--d:${i * 45}ms"><circle r="${r}" fill="${col[p.q]}"/>${L1 ? `<text x="${right ? -24 : 24}" y="${ly[p.id] - ys(p.v) + 4}" text-anchor="${right ? "end" : "start"}">${esc(p.name)} · ${short(p.v)}</text>` : ""}<title>${esc(p.name)}: ${short(p.v)}, ${p.maxLate} ${L("days", "يوماً")}</title></g>`; }).join(""); })()}
    </svg></figure>`
  };
}

/* ======================================================================== 4. stock skyline */
function sceneSky(ins, a, find, money) {
  const s = ins.sky, bars = s.bars, n = bars.length, W = 1000, H = 360, base = 300, bw = W / n;
  const hgt = c => Math.min(1, Math.log10(1 + Math.min(c, 999)) / Math.log10(1000)) * 260;
  const colr = { out: C.ember, dead: C.violet, over: C.amber, ok: C.cyan };
  const aEnd = bars.findIndex(b => b.cls !== "A"), bEnd = bars.findIndex(b => b.cls === "C");
  const xA = (aEnd < 0 ? n : aEnd) * bw, xB = (bEnd < 0 ? n : bEnd) * bw;
  const outsV = a.stock.outMonthly * 3;
  return {
    short: L("Every product on one line", "كل المنتجات على خط واحد"), cls: "sc-sky", gain: (a.stock.deadValue || 0) + outsV, rows: find("outs") ? "outs" : find("dead") ? "dead" : null,
    method: L("ABC inventory segmentation", "تصنيف المخزون ABC"), who: L("How SAP and Oracle supply-chain planning rank stock", "كما يرتب تخطيط سلاسل الإمداد في SAP وOracle المخزون"),
    verdict: L(`<em>${s.outA}</em> of your A products are empty, while <em>${s.dead}</em> products haven't moved in six months.`, `<em>${s.outA}</em> من منتجات الفئة A نفدت، بينما <em>${s.dead}</em> منتجاً لم يتحرك منذ ستة أشهر.`),
    body: L(`All ${n} products in one skyline, ranked by sales from left to right. Height is how many days the stock on hand will last. The empty A items cost you about ${money(a.stock.outMonthly)} a month. The dead ones hold ${money(a.stock.deadValue)}.`, `كل المنتجات الـ ${n} في خط واحد، مرتبة حسب المبيعات من اليسار إلى اليمين. الارتفاع هو عدد الأيام التي يكفيها المخزون. منتجات A النافدة تكلفك نحو ${money(a.stock.outMonthly)} شهرياً، والراكدة تحبس ${money(a.stock.deadValue)}.`),
    chips: [{ n: s.A, fmt: "int", label: L("A products make 80% of sales", "منتجات A تحقق 80% من المبيعات"), tone: "lime" }, { n: outsV, fmt: "money", label: L("sales at risk in 90 days", "مبيعات معرضة خلال 90 يوماً"), tone: "ember" }, { n: a.stock.deadValue, fmt: "money", label: L("frozen in dead stock", "مجمدة في مخزون راكد"), tone: "lilac" }],
    decision: L("Set a minimum of three weeks' cover on every A product, reorder the empty ones today, and freeze buying on the dead ones until they clear.", "حدد حداً أدنى يكفي ثلاثة أسابيع لكل منتج A، وأعد طلب النافد اليوم، وأوقف شراء الراكد حتى يُصفّى."),
    owner: L("Purchasing", "المشتريات"), when: L("Today, then weekly", "اليوم ثم أسبوعياً"),
    html: `<figure class="sky"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${L("Days of stock cover for every product", "أيام تغطية المخزون لكل منتج")}">
      <defs><linearGradient id="skyok" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.cyan}"/><stop offset="1" stop-color="${C.cyan}" stop-opacity=".15"/></linearGradient>
      <linearGradient id="skydead" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9aa3b3"/><stop offset="1" stop-color="${C.violet}" stop-opacity=".25"/></linearGradient>
      <linearGradient id="skyover" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.amber}"/><stop offset="1" stop-color="${C.amber}" stop-opacity=".2"/></linearGradient></defs>
      <rect x="0" y="20" width="${xA}" height="${base - 20}" class="band a"/><rect x="${xA}" y="20" width="${xB - xA}" height="${base - 20}" class="band b"/>
      <text x="8" y="40" class="bandt">A</text><text x="${xA + 8}" y="40" class="bandt">B</text><text x="${xB + 8}" y="40" class="bandt">C</text>
      ${[30, 90, 365].map(d => `<line x1="0" x2="${W}" y1="${base - hgt(d)}" y2="${base - hgt(d)}" class="gl"/><text x="${W - 4}" y="${base - hgt(d) - 5}" class="glt" text-anchor="end">${d} ${L("days", "يوماً")}</text>`).join("")}
      <g class="bars">${bars.map((b, i) => b.status === "out" ? `<g class="outm" style="--d:${i * 6}ms"><rect x="${i * bw}" y="${base + 6}" width="${Math.max(bw - 1, 2)}" height="26" fill="${C.ember}"/><circle cx="${i * bw + bw / 2}" cy="${base + 44}" r="5" fill="${C.ember}"/></g>` : `<rect class="bar" style="--d:${i * 6}ms" x="${i * bw + 0.5}" y="${base - Math.max(2, hgt(b.cover))}" width="${Math.max(bw - 1.2, 1)}" height="${Math.max(2, hgt(b.cover))}" fill="url(#sky${b.status})"><title>${esc(b.name)}: ${b.cover > 900 ? "∞" : Math.round(b.cover)} ${L("days", "يوماً")}</title></rect>`).join("")}</g>
      <line x1="0" x2="${W}" y1="${base}" y2="${base}" class="base"/>
      <rect class="scan" x="0" y="20" width="3" height="${base - 20}"/>
    </svg>
    <ul class="sky-key"><li class="ok"><i></i>${L("Healthy", "سليم")} ${s.ok}</li><li class="out"><i></i>${L("Empty", "نافد")} ${s.out}</li><li class="dead"><i></i>${L("No movement 6 months", "لا حركة منذ 6 أشهر")} ${s.dead}</li>${s.over ? `<li class="over"><i></i>${L("Over 4 months of cover", "تغطية أكثر من 4 أشهر")} ${s.over}</li>` : ""}</ul></figure>`
  };
}

/* ======================================================================== 5. growth-share */
function sceneBCG(ins, a, find, money) {
  const b = ins.bcg, cats = b.cats, W = 640, H = 440, pad = 50;
  const maxG = Math.max(0.08, ...cats.map(c => Math.abs(c.growth))) * 1.25;
  const xs = s => W - 20 - (Math.log10(s / 0.02) / Math.log10(1 / 0.02)) * (W - pad - 40); // high share on the left, as in the original matrix
  const ys = g => 24 + (1 - (g + maxG) / (2 * maxG)) * (H - pad - 30);
  const maxRev = cats[0].rev, xMid = xs(0.5), yMid = ys(0);
  const col = { star: C.lime, cow: C.cyan, question: C.amber, dog: C.ember };
  const qn = { star: L("Stars", "النجوم"), cow: L("Cash cows", "البقرات الحلوب"), question: L("Question marks", "علامات الاستفهام"), dog: L("Dogs", "الكلاب") };
  const stars = cats.filter(c => c.q === "star"), dogs = cats.filter(c => c.q === "dog"), dogDead = dogs.reduce((s, c) => s + c.dead, 0);
  return {
    short: L("Where to invest", "أين تستثمر"), cls: "sc-bcg", gain: 0, rows: find("dead") ? "dead" : null,
    method: L("Growth-share matrix", "مصفوفة النمو والحصة"), who: L("BCG's portfolio matrix, run on your categories", "مصفوفة BCG للمحافظ، مطبقة على فئاتك"),
    verdict: L(`${stars.map(c => esc(c.name)).join(" and ") || "None of your categories"} ${stars.length === 1 ? "is your star" : "are your stars"}. ${dogs.length} ${dogs.length === 1 ? "category is a dog" : "categories are dogs"} holding <em>${money(dogDead)}</em> of dead stock.`, `${stars.map(c => esc(c.name)).join(" و") || "لا فئة"} ${stars.length === 1 ? "هي نجمتك" : "هي نجومك"}. ${dogs.length} فئات ضعيفة تحبس <em>${money(dogDead)}</em> في مخزون راكد.`),
    body: L(`Each bubble is a category. Left to right is its share of your sales against your biggest one, up and down is whether it is growing faster or slower than your business overall (${Math.round(b.total * 100)}% half on half). Bubble size is revenue; the red arc is the part of its stock that hasn't moved.`, `كل فقاعة فئة. من اليسار إلى اليمين حصتها من مبيعاتك مقارنة بأكبر فئة، ومن الأعلى إلى الأسفل نموها مقارنة بنمو عملك ككل (${Math.round(b.total * 100)}% بين النصفين). حجم الفقاعة هو الإيراد، والقوس الأحمر هو الجزء الراكد من مخزونها.`),
    chips: ["star", "cow", "question", "dog"].map(k => ({ text: `${cats.filter(c => c.q === k).length}`, label: qn[k], tone: { star: "lime", cow: "cyan", question: "amber", dog: "ember" }[k] })),
    decision: L(`Protect stock and shelf space for ${stars.concat(cats.filter(c => c.q === "cow")).slice(0, 3).map(c => esc(c.name)).join(", ")}. Cut the range in the dogs to the products that still sell, and clear the rest.`, `احمِ المخزون ومساحة الرف لـ ${stars.concat(cats.filter(c => c.q === "cow")).slice(0, 3).map(c => esc(c.name)).join("، ")}. قلّص تشكيلة الفئات الضعيفة إلى ما يُباع فعلاً، وصفِّ الباقي.`),
    owner: L("Sales and purchasing", "المبيعات والمشتريات"), when: L("Next 30 days", "خلال 30 يوماً"),
    html: `<figure class="bcg"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${L("Categories by share and growth", "الفئات حسب الحصة والنمو")}">
      <rect x="${pad}" y="24" width="${xMid - pad}" height="${yMid - 24}" class="qz star"/><rect x="${xMid}" y="24" width="${W - 20 - xMid}" height="${yMid - 24}" class="qz question"/>
      <rect x="${pad}" y="${yMid}" width="${xMid - pad}" height="${H - pad - yMid}" class="qz cow"/><rect x="${xMid}" y="${yMid}" width="${W - 20 - xMid}" height="${H - pad - yMid}" class="qz dog"/>
      <line x1="${xMid}" y1="20" x2="${xMid}" y2="${H - pad}" class="qline"/><line x1="${pad}" y1="${yMid}" x2="${W - 20}" y2="${yMid}" class="qline"/>
      <text x="${pad + 10}" y="44" class="qt star">${qn.star}</text><text x="${W - 30}" y="44" class="qt question" text-anchor="end">${qn.question}</text>
      <text x="${pad + 10}" y="${H - pad - 12}" class="qt cow">${qn.cow}</text><text x="${W - 30}" y="${H - pad - 12}" class="qt dog" text-anchor="end">${qn.dog}</text>
      <text x="${(W + pad) / 2}" y="${H - 14}" class="axt" text-anchor="middle">${L("Share of sales, against your largest category", "الحصة من المبيعات مقارنة بأكبر فئة")}</text>
      <text x="16" y="${(H - pad) / 2}" class="axt" text-anchor="middle" transform="rotate(-90 16 ${(H - pad) / 2})">${L("Growth against your average", "النمو مقارنة بمتوسطك")}</text>
      ${cats.map((c, i) => { const r = 12 + Math.sqrt(c.rev / maxRev) * 40, f = c.stock ? c.dead / c.stock : 0, circ = 2 * Math.PI * (r + 5);
        return `<g class="bub ${c.q}" style="--x:${xs(Math.max(0.02, c.share))}px;--y:${ys(c.growth)}px;--d:${i * 110}ms">
          <circle r="${r}" fill="${col[c.q]}" class="bcore"/>
          ${f > 0 ? `<circle r="${r + 5}" class="deadarc" stroke-dasharray="${circ * f} ${circ}" transform="rotate(-90)"/>` : ""}
          <text y="4" text-anchor="middle" class="bn">${esc(c.name.length > 14 ? c.name.split(" ")[0] : c.name)}</text>
          <title>${esc(c.name)}: ${short(c.rev)}, ${c.growth >= 0 ? "+" : ""}${Math.round(c.growth * 100)}%, ${L("margin", "الهامش")} ${pct(c.margin)}</title></g>`; }).join("")}
    </svg></figure>`
  };
}

/* ======================================================================== 6. whale curve */
function sceneWhale(ins, a, find, money) {
  const w = ins.whale, cu = w.cust, sk = w.sku, W = 640, H = 400, pad = 46;
  const yMax = Math.max(1.05, cu.peak, sk.peak) + 0.05;
  const path = (pts) => pts.map((p, i) => `${i ? "L" : "M"}${(pad + (i + 1) / pts.length * (W - pad - 20)).toFixed(1)},${(H - pad - (p / yMax) * (H - pad - 24)).toFixed(1)}`).join("");
  const n20 = Math.ceil(cu.n * 0.2), y20 = H - pad - (cu.top20 / yMax) * (H - pad - 24), x20 = pad + 0.2 * (W - pad - 20);
  const lossNames = sk.losers.slice(0, 3).map(x => esc(w.names.sku[x.k] || x.k));
  return {
    short: L("Who makes you money", "من يحقق لك الربح"), cls: "sc-whale", gain: sk.lossSum || 0, rows: find("margin") ? "margin" : null,
    method: L("Whale curve", "منحنى الحوت"), who: L("Cost-to-serve analysis, a staple of Bain and BCG profitability work", "تحليل تكلفة الخدمة، أساسي في أعمال الربحية لدى Bain وBCG"),
    verdict: L(`Your top ${n20} customers, 20% of the list, make <em>${pct(cu.top20)}</em> of your gross profit.${sk.losers.length ? ` ${sk.losers.length} products lose money on every sale.` : ""}`, `أكبر ${n20} عميلاً، أي 20% من القائمة، يحققون <em>${pct(cu.top20)}</em> من ربحك الإجمالي.${sk.losers.length ? ` و${sk.losers.length} منتجات تخسر في كل عملية بيع.` : ""}`),
    body: L(`Customers and products ranked from most to least profitable, with profit added up as you go. Where the curve rises above 100% and falls back, the tail is eating profit the head made.${lossNames.length ? ` Losing products: ${lossNames.join(", ")}.` : ""}`, `العملاء والمنتجات مرتبون من الأكثر إلى الأقل ربحية، والربح يتراكم على طول المنحنى. حيث يرتفع المنحنى فوق 100% ثم يهبط، يأكل الذيل الربح الذي صنعه الرأس.${lossNames.length ? ` المنتجات الخاسرة: ${lossNames.join("، ")}.` : ""}`),
    chips: [{ n: Math.round(cu.top20 * 100), fmt: "pct", label: L("of profit from the top 20%", "من الربح من أعلى 20%"), tone: "lime" }, { n: sk.losers.length, fmt: "int", label: L("products sold at a loss", "منتجات تُباع بخسارة"), tone: "ember" }, { n: sk.lossSum, fmt: "money", label: L("lost on those products this year", "خسارة هذه المنتجات هذا العام"), tone: "cyan" }],
    decision: L(`Give the top ${n20} customers a named account manager and a quarterly review. Lock price lists so nothing ships below cost without approval.`, `خصص مدير حساب لأكبر ${n20} عميلاً مع مراجعة ربع سنوية. واقفل قوائم الأسعار كي لا يُشحن شيء بأقل من التكلفة دون موافقة.`),
    owner: L("Sales", "المبيعات"), when: L("Next 30 days", "خلال 30 يوماً"),
    html: `<figure class="whale"><div class="seg" role="tablist"><button class="on" data-c="cust" type="button">${L("Customers", "العملاء")}</button><button data-c="sku" type="button">${L("Products", "المنتجات")}</button></div>
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${L("Cumulative profit curve", "منحنى الربح التراكمي")}">
      <defs><linearGradient id="wg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.lime}" stop-opacity=".35"/><stop offset="1" stop-color="${C.lime}" stop-opacity="0"/></linearGradient>
      <filter id="glw"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
      ${[0, 0.25, 0.5, 0.75, 1].map(y => `<line x1="${pad}" x2="${W - 20}" y1="${H - pad - (y / yMax) * (H - pad - 24)}" y2="${H - pad - (y / yMax) * (H - pad - 24)}" class="gl ${y === 1 ? "hundred" : ""}"/><text x="${pad - 8}" y="${H - pad - (y / yMax) * (H - pad - 24) + 4}" class="ax" text-anchor="end">${y * 100}%</text>`).join("")}
      <line x1="${pad}" y1="${H - pad}" x2="${W - 20}" y2="${H - 24}" class="diag"/>
      <path class="area" d="${path(cu.pts)} L${W - 20},${H - pad} L${pad},${H - pad} Z" fill="url(#wg)"/>
      <path class="curve" id="wCurve" d="${path(cu.pts)}" filter="url(#glw)" pathLength="1"/>
      <g class="mark20"><line x1="${x20}" x2="${x20}" y1="${H - pad}" y2="${y20}"/><line x1="${pad}" x2="${x20}" y1="${y20}" y2="${y20}"/><circle cx="${x20}" cy="${y20}" r="6"/><text x="${x20 + 12}" y="${y20 + 26}">${L(`20% of customers → ${pct(cu.top20)} of profit`, `20% من العملاء ← ${pct(cu.top20)} من الربح`)}</text></g>
      <text x="${(W + pad) / 2}" y="${H - 10}" class="axt" text-anchor="middle" id="wAx">${L("Customers, most profitable first", "العملاء، الأكثر ربحية أولاً")}</text>
    </svg></figure>`,
    play: sec => {
      const svg = sec.querySelector(".whale svg"), curve = svg.querySelector("#wCurve"), area = svg.querySelector(".area"), mk = svg.querySelector(".mark20"), ax = svg.querySelector("#wAx");
      sec.querySelectorAll(".seg button").forEach(b => b.onclick = () => {
        sec.querySelectorAll(".seg button").forEach(x => x.classList.toggle("on", x === b));
        const c = b.dataset.c === "cust" ? cu : sk, d = path(c.pts);
        curve.setAttribute("d", d); area.setAttribute("d", `${d} L${W - 20},${H - pad} L${pad},${H - pad} Z`);
        curve.classList.remove("draw"); void curve.getBBox(); curve.classList.add("draw");
        mk.style.display = b.dataset.c === "cust" ? "" : "none";
        ax.textContent = b.dataset.c === "cust" ? L("Customers, most profitable first", "العملاء، الأكثر ربحية أولاً") : L("Products, most profitable first", "المنتجات، الأكثر ربحية أولاً");
      });
      curve.classList.add("draw");
    }
  };
}

/* ======================================================================== 7. compliance countdown */
function sceneCompliance(ins, a, f, money) {
  const daysLeft = Math.max(0, Math.round((new Date(f.deadline) - new Date()) / 864e5));
  const cust = Math.max(f.evidence.rows.length, a.compliance.customers);
  const R = 150, circ = 2 * Math.PI * R, frac = Math.min(1, daysLeft / 365);
  return {
    short: L("E-invoicing deadline", "موعد الفوترة الإلكترونية"), cls: "sc-comp", gain: a.compliance.value, rows: "zatca",
    method: L("Regulatory readiness", "الجاهزية التنظيمية"), who: L("The go-live check every ERP rollout runs before e-invoicing", "الفحص الذي يسبق كل إطلاق ERP قبل الفوترة الإلكترونية"),
    verdict: L(`<em>${daysLeft} days</em> to your FATOORA integration date, and ${a.compliance.customers} customers would fail the checks today.`, `<em>${daysLeft} يوماً</em> حتى موعد الربط مع فاتورة، و${a.compliance.customers} عملاء لن يجتازوا الفحص اليوم.`),
    body: L(`Their tax numbers are missing or wrong on ${fmt(a.compliance.invoices)} invoices worth ${money(a.compliance.value)}. Once you are integrated, those invoices are rejected and cannot be issued as standard tax invoices.`, `أرقامهم الضريبية مفقودة أو خاطئة في ${fmt(a.compliance.invoices)} فاتورة بقيمة ${money(a.compliance.value)}. بعد الربط ستُرفض هذه الفواتير ولن تصدر كفواتير ضريبية قياسية.`),
    chips: [{ n: daysLeft, fmt: "int", label: L("days left", "يوماً متبقياً"), tone: "amber" }, { n: a.compliance.customers, fmt: "int", label: L("customers to fix", "عملاء للتصحيح"), tone: "ember" }, { n: a.compliance.value, fmt: "money", label: L("invoices that would bounce", "فواتير سترفض"), tone: "lilac" }],
    decision: L("Collect and verify the missing tax numbers in the next two weeks, then block saving any business customer without a valid one.", "اجمع الأرقام الضريبية الناقصة وتحقق منها خلال أسبوعين، ثم امنع حفظ أي عميل منشأة دون رقم صحيح."),
    owner: L("Finance and IT", "المالية وتقنية المعلومات"), when: L("Two weeks", "أسبوعان"),
    html: `<figure class="comp"><svg viewBox="0 0 400 400" role="img" aria-label="${L("Countdown to the integration date", "العد التنازلي لموعد الربط")}">
      <circle cx="200" cy="200" r="${R}" class="track"/>
      <circle cx="200" cy="200" r="${R}" class="left" stroke-dasharray="${circ}" style="--off:${circ * (1 - frac)}px;--circ:${circ}px" transform="rotate(-90 200 200)"/>
      ${Array.from({ length: 52 }, (_, i) => { const an = i / 52 * Math.PI * 2 - Math.PI / 2; return `<line x1="${200 + Math.cos(an) * (R + 14)}" y1="${200 + Math.sin(an) * (R + 14)}" x2="${200 + Math.cos(an) * (R + (i % 4 ? 18 : 24))}" y2="${200 + Math.sin(an) * (R + (i % 4 ? 18 : 24))}" class="tick"/>`; }).join("")}
      <text x="200" y="196" text-anchor="middle" class="big">${daysLeft}</text><text x="200" y="228" text-anchor="middle" class="lbl">${L("days to integrate", "يوماً حتى الربط")}</text>
      <g class="cdots">${Array.from({ length: Math.min(cust, 24) }, (_, i) => { const an = i / Math.min(cust, 24) * Math.PI * 2; return `<circle cx="${200 + Math.cos(an) * 104}" cy="${200 + Math.sin(an) * 104}" r="7" style="--d:${i * 80}ms"/>`; }).join("")}</g>
    </svg><figcaption>${L(`Deadline ${new Date(f.deadline).toLocaleDateString(L("en-GB", "ar-SA-u-nu-latn-ca-gregory"), { day: "numeric", month: "long", year: "numeric" })}. Each red dot is a customer to fix.`, `الموعد النهائي ${new Date(f.deadline).toLocaleDateString("ar-SA-u-nu-latn-ca-gregory", { day: "numeric", month: "long", year: "numeric" })}. كل نقطة حمراء عميل يجب تصحيحه.`)}</figcaption></figure>`
  };
}

/* ======================================================================== 8. the prize: issue tree + full-potential bridge */
function scenePrize(ins, a, br, money, lv) {
  const tr = ins.tree, all = tr.branches.flatMap(b => b.kids), max = Math.max(...all.map(k => k.v), 1);
  const leverRow = (k, label, sub) => ins.levers[k] > 0 ? `<label class="lever"><span>${label}<output>${Math.round(lv[k] * 100)}%</output></span><input type="range" name="${k}" min="0" max="100" step="5" value="${Math.round(lv[k] * 100)}"><small>${sub}</small></label>` : "";
  return `<section class="scene prize" id="scene-prize">
    <div class="pz-head">
      <p class="lens"><span class="ln">€</span><span class="lm">${L("Issue tree and full-potential bridge", "شجرة القضايا وجسر الإمكانات الكاملة")}</span><span class="lw">${L("How McKinsey frames the problem and Bain sizes the prize", "كما تصيغ McKinsey المشكلة وتقدّر Bain حجم الجائزة")}</span></p>
      <h3>${L(`What's on the table, and what you can bank in <em>90 days</em>.`, `ما هو متاح، وما يمكنك تحصيله خلال <em>90 يوماً</em>.`)}</h3>
    </div>
    <div class="itree" dir="ltr">
      <div class="it-root">${(() => { const pz = prizeOf(ins, a); return pz.cash > 0 || pz.profit > 0
        ? `<span>${L("Cash to free", "نقد يمكن تحريره")}</span><b>${a.cur} ${short(pz.cash)}</b><span class="r2">${L("Profit a year", "ربح سنوي")}</span><b class="b2">${a.cur} ${short(pz.profit)}</b><em>${L("Where it sits, to the right", "أين يقع، إلى اليمين")}</em>`
        : `<span>${L("The prize", "الجائزة")}</span><b>${a.cur} ${short(all.filter(k => !k.risk).reduce((s, k) => s + k.v, 0))}</b><em>${L("at stake, before risk", "قابلة للتحصيل، دون المخاطر")}</em>`; })()}</div>
      <div class="it-br">${tr.branches.map((b, i) => `<div class="it-b ${b.k}" style="--d:${i * 140}ms"><h4>${T(b.t)}</h4>${b.kids.map(k => `<div class="it-k ${k.risk ? "risk" : ""}"><span>${T(k.t)}</span><i style="--w:${k.v / max}"></i><b>${short(k.v)}</b></div>`).join("")}</div>`).join("")}</div>
    </div>
    <div class="bridge-wrap">
      <div class="levers">
        <p class="lv-h">${L("The first 90 days. Move the levers and the bridge rebuilds; the rest follows as the new rules settle in.", "أول 90 يوماً. حرّك المؤشرات ويُعاد بناء الجسر؛ والباقي يتبع مع استقرار القواعد الجديدة.")}</p>
        ${leverRow("collect", L("Collect overdue invoices", "تحصيل المتأخرات"), L(`of ${money(ins.levers.collect)} overdue`, `من ${money(ins.levers.collect)} متأخرة`))}
        ${leverRow("clear", L("Sell off dead stock", "تصفية الراكد"), L(`of ${money(ins.levers.clear)} at cost, recovered at 70%`, `من ${money(ins.levers.clear)} بالتكلفة، باسترداد 70%`))}
        ${leverRow("restock", L("Refill the best sellers", "إعادة تخزين الأكثر مبيعاً"), L(`margin on ${money(a.stock.outMonthly * 3)} of sales`, `الهامش على مبيعات ${money(a.stock.outMonthly * 3)}`))}
        ${leverRow("reprice", L("Reprice below-cost items", "إعادة التسعير"), L(`${a.belowCost.count} items`, `${a.belowCost.count} منتجات`))}
      </div>
      <figure class="bridge" dir="ltr"><div class="bars" id="bridgeBars"></div><figcaption>${br.start != null ? L("Starting from the cash in your trial balance today.", "انطلاقاً من النقد في ميزان المراجعة اليوم.") : L("Cash released in 90 days.", "النقد المتحرر خلال 90 يوماً.")}</figcaption></figure>
    </div>
  </section>`;
}
function wirePrize(v, ins, a, lv, money) {
  const box = v.querySelector("#bridgeBars"); if (!box) return;
  const draw = () => {
    const br = bridge(ins, a, lv), start = br.start ?? 0, end = start + br.total;
    const cols = [...(br.start != null ? [{ k: "start", t: L("Cash today", "النقد اليوم"), v: start, base: 0, h: start }] : []),
      ...br.steps.reduce((acc, s) => { const base = acc.length ? acc.at(-1).base + acc.at(-1).h : start; acc.push({ k: s.k, t: T(s.t), v: s.v, base, h: s.v }); return acc; }, []),
      { k: "end", t: L("Cash in 90 days", "النقد بعد 90 يوماً"), v: end, base: 0, h: end }];
    const top = Math.max(...cols.map(c => c.base + c.h), 1);
    box.innerHTML = cols.map((c, i) => `<div class="bc ${c.k}" style="--b:${c.base / top};--h:${c.h / top};--d:${i * 90}ms"><b>${c.k === "start" || c.k === "end" ? "" : "+"}${short(c.v)}</b><i></i><span>${c.t}</span></div>`).join("");
    const big = document.querySelector("#bigTotal"); if (big) big.textContent = money(br.total);
  };
  v.querySelectorAll(".prize .lever input").forEach(inp => inp.addEventListener("input", () => { lv[inp.name] = +inp.value / 100; inp.closest(".lever").querySelector("output").textContent = `${inp.value}%`; draw(); }));
  draw();
}

/* ======================================================================== 9. roadmap */
function sceneRoad(ins, a, F, money) {
  const rows = [];
  const add = (t, owner, s, e, tone, ms) => rows.push({ t, owner, s, e, tone, ms });
  if (a.ar.overdue) { add(L("Payment plans with the two largest late accounts", "خطط سداد مع أكبر حسابين متأخرين"), L("GM + Finance", "المدير العام + المالية"), 0, 2, "ember"); add(L("Automatic reminders and credit hold at 60 days", "تذكيرات آلية وإيقاف الائتمان عند 60 يوماً"), L("Finance + IT", "المالية + التقنية"), 1, 4, "amber"); }
  if (a.stock.outs.length) add(L("Reorder empty A items, set minimum stock", "إعادة طلب منتجات A النافدة وتحديد حد أدنى"), L("Purchasing", "المشتريات"), 0, 3, "lime");
  if (a.stock.deadValue) add(L("Clear dead stock: bundles, returns, discounts", "تصفية الراكد: حزم ومرتجعات وخصومات"), L("Sales + Purchasing", "المبيعات + المشتريات"), 2, 9, "lilac");
  if (a.belowCost.count) add(L("Reprice below-cost items, lock price lists", "إعادة التسعير وقفل قوائم الأسعار"), L("Sales", "المبيعات"), 1, 3, "cyan");
  if (ins.whale) add(L("Key-account plans for the top 20% customers", "خطط الحسابات الرئيسية لأعلى 20% من العملاء"), L("Sales", "المبيعات"), 4, 8, "cyan");
  if (a.compliance.customers) add(L("Fix buyer tax numbers, test e-invoicing", "تصحيح الأرقام الضريبية واختبار الفوترة"), L("Finance + IT", "المالية + التقنية"), 0, 6, "amber", true);
  add(L("Re-run AURA-VISION on fresh data", "إعادة الفحص ببيانات جديدة"), L("You", "أنت"), 3, 13, "ghost");
  return `<section class="road" id="road">
    <div class="pz-head"><p class="lens"><span class="ln">↦</span><span class="lm">${L("Roadmap with owners", "خارطة طريق بالمسؤوليات")}</span><span class="lw">${L("Phased like SAP Activate, with one owner per line as in a RACI", "مقسمة كمنهجية SAP Activate، بمسؤول واحد لكل سطر كما في RACI")}</span></p>
      <h3>${L("Thirteen weeks, in order.", "ثلاثة عشر أسبوعاً، بالترتيب.")}</h3></div>
    <div class="gantt" dir="ltr">
      <div class="g-head"><span></span>${Array.from({ length: 13 }, (_, i) => `<i>${L("W", "أ")}${i + 1}</i>`).join("")}</div>
      <div class="g-phase"><span></span><b style="--s:0;--e:2">${L("Stabilise cash", "تثبيت النقد")}</b><b style="--s:2;--e:6">${L("Fix the flows", "إصلاح التدفقات")}</b><b style="--s:6;--e:13">${L("Lock in and grow", "التثبيت والنمو")}</b></div>
      ${rows.map((r, i) => `<div class="g-row"><span>${r.t}<small>${r.owner}</small></span><div class="g-track"><i class="${r.tone}" style="--s:${r.s};--e:${r.e};--d:${i * 120}ms"></i></div></div>`).join("")}
    </div>
  </section>`;
}

/* ======================================================================== the blueprint, for clients who start from scratch
   or whose files were not enough to read: their own design first, then every scene on a sample company. */
export function blueprintHTML(state, o) {
  const { apps, APPS, LINKS, appName, cName, obl, decisionsHTML, reason } = o;
  const sel = APPS.filter(x => apps.has(x.id)), links = LINKS.filter(([p, q]) => apps.has(p) && apps.has(q));
  const dl = obl.filter(x => x.deadline).sort((p, q) => p.deadline < q.deadline ? -1 : 1)[0];
  const daysLeft = dl ? Math.max(0, Math.round((new Date(dl.deadline) - new Date()) / 864e5)) : null;
  const R = 150, circ = 2 * Math.PI * R, frac = daysLeft != null ? Math.min(1, daysLeft / 365) : 0;
  const rows = [];
  const add = (t, owner, s, e, tone) => rows.push({ t, owner, s, e, tone });
  add(L("Scope, owners and success measures", "النطاق والمسؤولون ومؤشرات النجاح"), L("Management", "الإدارة"), 0, 2, "lime");
  sel.forEach((x, i) => add(L(`${appName(x.id)}: fit-to-standard workshop`, `${appName(x.id)}: ورشة المطابقة مع المعيار`), L(`${appName(x.id)} lead`, `مسؤول ${appName(x.id)}`), 2, 4 + (i % 2), ["cyan", "lilac", "amber"][i % 3]));
  add(L("Configure and connect the areas", "الإعداد وربط المجالات"), L("Implementation team", "فريق التنفيذ"), 4, 10, "lilac");
  add(L("Migrate master data with the templates", "نقل البيانات الأساسية بالقوالب"), L("Finance + IT", "المالية + التقنية"), 5, 10, "cyan");
  if (dl) add(L("E-invoicing integration and tests", "ربط الفوترة الإلكترونية واختبارها"), L("Finance + IT", "المالية + التقنية"), 3, 11, "amber");
  add(L("Train by role, test end to end", "التدريب حسب الدور والاختبار الشامل"), L("Process owners", "أصحاب العمليات"), 9, 12, "lime");
  add(L("Go live, support the first close", "الإطلاق ودعم أول إقفال"), L("Everyone", "الجميع"), 12, 13, "ember");
  return `
  <header class="wr-hero bp-hero">
    <div class="wr-hero-txt">
      <p class="wr-meta">${esc(state.profile.company)}${L(", ", "، ")}${cName}. ${reason === "thin" ? L("Your files were not enough to read yet, so here is your design.", "ملفاتك لم تكفِ للقراءة بعد، فهذا تصميمك.") : L("Designed from scratch.", "تصميم من الصفر.")}</p>
      <h2 class="wr-h">${L(`Your system: <em>${sel.length} areas</em>, wired together from day one.`, `نظامك: <em>${sel.length} مجالات</em> مترابطة من اليوم الأول.`)}</h2>
      <p class="wr-sub">${L(`${links.length ? `${links.length} connections between them, so the numbers agree everywhere` : "Pick two connected areas to unlock cross-area findings"}. Your country's tax and e-invoicing rules built in, a 13-week roadmap with owners, and below it, the live analysis you'll get every week once your data flows in.`, `${links.length ? `${links.length} روابط بينها لتتطابق الأرقام في كل مكان` : "اختر مجالين مترابطين لتفعيل النتائج المشتركة"}. قواعد الضريبة والفوترة الإلكترونية في بلدك مدمجة، وخارطة طريق من 13 أسبوعاً بالمسؤوليات، وفي الأسفل التحليل الحي الذي ستحصل عليه أسبوعياً حين تتدفق بياناتك.`)}</p>
      <div class="wr-act">
        <a class="btn primary" href="#choose">${L("What comes next", "ما التالي")}</a>
        <button class="btn ghost" id="bpData" type="button">${L("I have data now", "لدي بيانات الآن")}</button>
        <button class="btn ghost" onclick="print()" type="button">${L("Download as PDF", "حمّل PDF")}</button>
      </div>
    </div>
    <figure class="orbit-fig constel" dir="ltr"><canvas id="constel" aria-label="${L("Your selected areas and how they connect", "المجالات المختارة وكيف تترابط")}"></canvas>
      <figcaption>${L("Your areas lit up, with data flowing along each connection", "مجالاتك مضاءة، والبيانات تتدفق على كل رابط")}</figcaption></figure>
  </header>

  <section class="scene bp-rules" id="bp-rules">
    <div class="sc-txt">
      <p class="lens"><span class="ln">A</span><span class="lm">${L("Country rules", "قواعد الدولة")}</span><span class="lw">${L(`What the law in ${cName} asks of your system`, `ما يطلبه القانون في ${cName} من نظامك`)}</span></p>
      <h3>${dl ? L(`<em>${daysLeft} days</em> until your next e-invoicing deadline.`, `<em>${daysLeft} يوماً</em> حتى موعد الفوترة الإلكترونية القادم.`) : L(`Built for ${cName} from the first invoice.`, `مصمم لـ ${cName} من أول فاتورة.`)}</h3>
      <div class="obl">${obl.map(x => `<div class="ob-c ${x.level}"><b>${x.title}</b>${x.body ? `<span>${x.body}</span>` : ""}</div>`).join("")}</div>
    </div>
    <div class="sc-stage" dir="ltr">${dl ? `<figure class="comp"><svg viewBox="0 0 400 400" role="img" aria-label="${L("Countdown", "العد التنازلي")}">
      <circle cx="200" cy="200" r="${R}" class="track"/><circle cx="200" cy="200" r="${R}" class="left" stroke-dasharray="${circ}" style="--off:${circ * (1 - frac)}px;--circ:${circ}px" transform="rotate(-90 200 200)"/>
      ${Array.from({ length: 52 }, (_, i) => { const an = i / 52 * Math.PI * 2 - Math.PI / 2; return `<line x1="${200 + Math.cos(an) * (R + 14)}" y1="${200 + Math.sin(an) * (R + 14)}" x2="${200 + Math.cos(an) * (R + (i % 4 ? 18 : 24))}" y2="${200 + Math.sin(an) * (R + (i % 4 ? 18 : 24))}" class="tick"/>`; }).join("")}
      <text x="200" y="196" text-anchor="middle" class="big">${daysLeft}</text><text x="200" y="228" text-anchor="middle" class="lbl">${L("days left", "يوماً متبقياً")}</text></svg>
      <figcaption>${dl.title}</figcaption></figure>` : `<figure class="comp"><svg viewBox="0 0 400 400"><circle cx="200" cy="200" r="${R}" class="track"/><circle cx="200" cy="200" r="${R}" class="left" stroke-dasharray="${circ}" style="--off:0px;--circ:${circ}px" transform="rotate(-90 200 200)"/><text x="200" y="196" text-anchor="middle" class="big">✓</text><text x="200" y="228" text-anchor="middle" class="lbl">${L("No deadline pending", "لا مواعيد معلقة")}</text></svg></figure>`}</div>
  </section>

  <section class="road" id="bp-road">
    <div class="pz-head"><p class="lens"><span class="ln">B</span><span class="lm">${L("Implementation roadmap", "خارطة طريق التنفيذ")}</span><span class="lw">${L("Prepare, explore, realise, deploy: the phases SAP Activate and Microsoft's Success by Design use", "التحضير والاستكشاف والتنفيذ والإطلاق: مراحل SAP Activate وSuccess by Design من Microsoft")}</span></p>
      <h3>${L("Thirteen weeks to go live.", "ثلاثة عشر أسبوعاً حتى الإطلاق.")}</h3></div>
    <div class="gantt" dir="ltr">
      <div class="g-head"><span></span>${Array.from({ length: 13 }, (_, i) => `<i>${L("W", "أ")}${i + 1}</i>`).join("")}</div>
      <div class="g-phase"><span></span><b style="--s:0;--e:2">${L("Prepare", "التحضير")}</b><b style="--s:2;--e:4">${L("Explore", "الاستكشاف")}</b><b style="--s:4;--e:11">${L("Realise", "التنفيذ")}</b><b style="--s:11;--e:13">${L("Deploy", "الإطلاق")}</b></div>
      ${rows.map((r, i) => `<div class="g-row"><span>${r.t}<small>${r.owner}</small></span><div class="g-track"><i class="${r.tone}" style="--s:${r.s};--e:${r.e};--d:${i * 120}ms"></i></div></div>`).join("")}
    </div>
  </section>

  ${decisionsHTML ? `<section class="road bp-dec" id="bp-dec"><div class="pz-head"><p class="lens"><span class="ln">C</span><span class="lm">${L("Design decisions", "قرارات التصميم")}</span><span class="lw">${L("What you told me, and what it means for the build", "ما أخبرتني به، وما يعنيه للبناء")}</span></p><h3>${L("Your answers, turned into settings.", "إجاباتك، محولة إلى إعدادات.")}</h3></div><div class="bp-cards">${decisionsHTML}</div></section>` : ""}

`;
}

export function wireBlueprint(v, state, o) {
  const { apps, APPS, LINKS, appName, go } = o;
  v.querySelector("#bpData")?.addEventListener("click", () => { state.path = "have"; go("data"); });
  ["#bp-rules", "#bp-road", "#bp-dec"].forEach(id => seen(v.querySelector(id)));
  const cv = v.querySelector("#constel"); if (!cv) return;
  const ids = APPS.map(x => x.id), on = id => apps.has(id);
  const spL = glowSprite(C.lime, 48), spC = glowSprite(C.cyan, 48), spV = glowSprite(C.violet, 64);
  const links = LINKS.filter(([p, q]) => on(p) && on(q));
  const stars = Array.from({ length: 80 }, () => [Math.random(), Math.random(), Math.random()]);
  loop(cv, ({ g, w, h }, t) => {
    g.clearRect(0, 0, w, h);
    const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.36, k = Math.min(1, t / 1.6), e = 1 - Math.pow(1 - k, 3);
    stars.forEach(([x, y, z]) => { g.fillStyle = `rgba(220,224,232,${0.12 + 0.3 * Math.abs(Math.sin(t * 0.5 + z * 9))})`; g.fillRect(x * w, y * h, 1.2, 1.2); });
    const pos = Object.fromEntries(ids.map((id, i) => { const an = -Math.PI / 2 + i / ids.length * Math.PI * 2 + t * 0.03; return [id, [cx + Math.cos(an) * R * e, cy + Math.sin(an) * R * e]]; }));
    // orbit ring
    g.strokeStyle = "rgba(214,220,230,.12)"; g.lineWidth = 1; g.setLineDash([3, 6]); g.beginPath(); g.arc(cx, cy, R, 0, 7); g.stroke(); g.setLineDash([]);
    // spokes from the core to selected areas
    ids.forEach(id => { if (!on(id)) return; const [x, y] = pos[id]; const gr = g.createLinearGradient(cx, cy, x, y); gr.addColorStop(0, "rgba(255,112,48,.6)"); gr.addColorStop(1, "rgba(111,227,255,.2)"); g.strokeStyle = gr; g.lineWidth = 1.5; g.beginPath(); g.moveTo(cx, cy); g.lineTo(x, y); g.stroke(); });
    // connections between selected areas, with data travelling along them
    links.forEach(([p, q], li) => { const [x1, y1] = pos[p], [x2, y2] = pos[q]; const mx = (x1 + x2) / 2 + (cy - (y1 + y2) / 2) * 0.25, my = (y1 + y2) / 2 + ((x1 + x2) / 2 - cx) * 0.25;
      g.strokeStyle = "rgba(212,255,58,.55)"; g.lineWidth = 2; g.shadowColor = C.lime; g.shadowBlur = 10; g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo(mx, my, x2, y2); g.stroke(); g.shadowBlur = 0;
      g.globalCompositeOperation = "lighter";
      for (let j = 0; j < 5; j++) { const u = ((t * 0.25 + j / 5 + li * 0.13) % 1); const x = (1 - u) * (1 - u) * x1 + 2 * (1 - u) * u * mx + u * u * x2, y = (1 - u) * (1 - u) * y1 + 2 * (1 - u) * u * my + u * u * y2; g.drawImage(j % 2 ? spC : spL, x - 8, y - 8, 16, 16); }
      g.globalCompositeOperation = "source-over"; });
    // core
    const pulse = 1 + Math.sin(t * 2) * 0.06; g.globalCompositeOperation = "lighter"; g.drawImage(spV, cx - 70 * pulse, cy - 70 * pulse, 140 * pulse, 140 * pulse); g.globalCompositeOperation = "source-over";
    g.fillStyle = "rgba(11,12,14,.9)"; g.strokeStyle = C.lilac; g.lineWidth = 1.5; g.beginPath(); g.arc(cx, cy, 34, 0, 7); g.fill(); g.stroke();
    g.fillStyle = C.ice; g.font = "700 12px 'Space Grotesk',sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("AURA", cx, cy);
    // nodes
    ids.forEach(id => { const [x, y] = pos[id], o2 = on(id), nm = appName(id);
      if (o2) { g.globalCompositeOperation = "lighter"; g.drawImage(spL, x - 34, y - 34, 68, 68); g.globalCompositeOperation = "source-over"; }
      g.fillStyle = o2 ? "rgba(20,24,10,.95)" : "rgba(16,17,20,.85)"; g.strokeStyle = o2 ? C.lime : "rgba(214,220,230,.3)"; g.lineWidth = o2 ? 2 : 1;
      g.beginPath(); g.arc(x, y, o2 ? 22 : 16, 0, 7); g.fill(); g.stroke();
      if (o2) { g.fillStyle = C.lime; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); }
      g.font = `${o2 ? 600 : 500} 13px 'Space Grotesk','Plex Arabic',sans-serif`; g.fillStyle = o2 ? C.ice : C.dim; g.textAlign = "center"; g.textBaseline = "top"; g.fillText(nm, x, y + (o2 ? 30 : 24)); });
  });
}
export { seen };

/* ======================================================================== the answer on one page */
export function prizeOf(ins, a) {
  const d = ins.deep || {};
  const cash = (d.dsoRelease?.v || 0) + (d.dioRelease?.v || 0);
  const profit = (d.price?.leak || 0) * 0.3 + (a.stock?.outMonthly || 0) * 12 * (a.grossMargin || 0.15) + (a.belowCost?.loss || 0);
  return { cash, profit };
}
function moves(ins, a) {
  const H = Object.fromEntries((ins.hyp || []).map(h => [h.k, h]));
  const m = [];
  if (H.cash?.ok) m.push({ k: "cash", t: L("Get paid on your own terms", "احصل على مستحقاتك وفق شروطك"), v: ins.deep.dsoRelease?.v || a.ar.overdue, why: L(`Customers take ${Math.round(ins.deep.dsoRelease.from)} days on ${Math.round(ins.deep.dsoRelease.to)}-day terms.`, `العملاء يحتاجون ${Math.round(ins.deep.dsoRelease.from)} يوماً بشروط ${Math.round(ins.deep.dsoRelease.to)} يوماً.`), kind: L("cash", "نقد") });
  if (H.stock?.ok) m.push({ k: "stock", t: L("Put stock where the sales are", "ضع المخزون حيث المبيعات"), v: ins.deep.dioRelease?.v || a.stock.deadValue, why: L(`${ins.sky.outA} best sellers empty, ${ins.sky.dead} lines frozen.`, `${ins.sky.outA} من الأكثر مبيعاً نافدة و${ins.sky.dead} منتجاً مجمداً.`), kind: L("cash", "نقد") });
  if (H.price?.ok) m.push({ k: "price", t: L("Stop discounting by default", "أوقف الخصم التلقائي"), v: ins.deep.price.leak * 0.3, why: L(`${(ins.deep.price.share * 100).toFixed(1)}% of list value given away; 30% of it is recoverable.`, `${(ins.deep.price.share * 100).toFixed(1)}% من قيمة القائمة تُمنح خصماً؛ 30% منها قابلة للاسترداد.`), kind: L("profit a year", "ربح سنوي") });
  if (m.length < 3 && H.conc?.ok) m.push({ k: "conc", t: L("Protect the accounts that carry you", "احمِ الحسابات التي تحملك"), v: 0, why: L(`Top 5 customers are ${Math.round(ins.deep.conc.top5 * 100)}% of sales.`, `أكبر 5 عملاء يمثلون ${Math.round(ins.deep.conc.top5 * 100)}% من المبيعات.`), kind: "" });
  return m.slice(0, 3);
}
export function governing(state, ins, a, money) {
  const p = prizeOf(ins, a), co = esc(state.profile.company);
  if (p.cash > 0 && p.profit > 0) return L(`${co} can free <em>${money(p.cash)}</em> of cash and add <em>${money(p.profit)}</em> a year in profit, without one new customer.`, `تستطيع ${co} تحرير <em>${money(p.cash)}</em> من النقد وإضافة <em>${money(p.profit)}</em> ربحاً سنوياً، دون عميل جديد واحد.`);
  if (p.cash > 0) return L(`${co} can free <em>${money(p.cash)}</em> of cash it has already earned.`, `تستطيع ${co} تحرير <em>${money(p.cash)}</em> من نقد كسبته بالفعل.`);
  return L(`${co} can add <em>${money(p.profit)}</em> a year in profit from what it already sells.`, `تستطيع ${co} إضافة <em>${money(p.profit)}</em> ربحاً سنوياً مما تبيعه بالفعل.`);
}
export function execHTML(state, ins, a, money) {
  const d = ins.deep || {}, M = moves(ins, a), cur = a.cur, rev = a.kpis.find(k => k.id === "rev")?.value || d.price?.invoiced || 0;
  const H = ins.hyp || [];
  const notDo = [];
  if (ins.hyp?.find(h => h.k === "cash" && h.ok)) notDo.push(L("Don't chase new revenue first. The business already sells; the money leaks after the sale.", "لا تطارد إيرادات جديدة أولاً. العمل يبيع بالفعل، والمال يتسرب بعد البيع."));
  if (ins.sky) notDo.push(L("Don't cut stock across the board. Refill the A items, starve the dead ones.", "لا تخفض المخزون بالكامل. أعد تعبئة منتجات A، وأوقف تغذية الراكد."));
  if (d.price?.leak) notDo.push(L("Don't raise list prices. Close the gap between list and what you actually charge.", "لا ترفع أسعار القائمة. أغلق الفجوة بين القائمة وما تتقاضاه فعلاً."));
  return `<section class="exec" id="exec">
    <div class="ex-head"><p class="lens"><span class="ln">A</span><span class="lm">${L("The answer on one page", "الإجابة في صفحة واحدة")}</span><span class="lw">${L("Situation, complication, answer: the pyramid McKinsey consultants write to", "الوضع، التعقيد، الإجابة: الهرم الذي يكتب به مستشارو McKinsey")}</span></p></div>
    <div class="scqa">
      <div><span>${L("Situation", "الوضع")}</span><p>${L(`${cur} ${short(rev)} of sales in twelve months, at a ${(a.grossMargin * 100).toFixed(1)}% gross margin${d.conc ? `, across ${d.conc.n} customers` : ""}.`, `مبيعات ${short(rev)} ${cur} خلال اثني عشر شهراً، بهامش إجمالي ${(a.grossMargin * 100).toFixed(1)}%${d.conc ? `، عبر ${d.conc.n} عميلاً` : ""}.`)}</p></div>
      <div><span>${L("Complication", "التعقيد")}</span><p>${ins.ccc ? L(`Cash is away for ${Math.max(0, Math.round(ins.ccc.days))} days and ${cur} ${short(ins.ccc.locked)} is tied up${d.price?.leak ? `, while ${(d.price.share * 100).toFixed(1)}% of list price is discounted away` : ""}.`, `النقد يغيب ${Math.max(0, Math.round(ins.ccc.days))} يوماً و${short(ins.ccc.locked)} ${cur} محبوسة${d.price?.leak ? `، بينما يُخصم ${(d.price.share * 100).toFixed(1)}% من سعر القائمة` : ""}.`) : L("Margin leaks between list price and invoice.", "الهامش يتسرب بين سعر القائمة والفاتورة.")}</p></div>
      <div><span>${L("Question", "السؤال")}</span><p>${L("Where is the money, and what do you do first?", "أين المال، وبماذا تبدأ؟")}</p></div>
      <div class="ans"><span>${L("Answer", "الإجابة")}</span><p>${M.map(m => m.t).join(L(". ", ". "))}.</p></div>
    </div>
    <div class="pyr" dir="ltr">
      <div class="py-top">${governing(state, ins, a, money)}</div>
      <svg class="py-lines" viewBox="0 0 900 60" preserveAspectRatio="none" aria-hidden="true">${M.map((m, i) => { const x = (i + 0.5) / M.length * 900; return `<path d="M450,0 C450,30 ${x},30 ${x},60" pathLength="1"/>`; }).join("")}</svg>
      <div class="py-row" style="--n:${M.length}">${M.map((m, i) => `<a class="py-card ${m.k}" href="#ev-${m.k}" style="--d:${300 + i * 160}ms"><b>${m.v ? `${cur} ${short(m.v)}` : "—"}</b><small>${m.kind}</small><h4>${m.t}</h4><p>${m.why}</p></a>`).join("")}</div>
    </div>
    <div class="ex-low">
      <div class="hyps"><h4>${L("What I expected, and what the data said", "ما توقعته، وما قالته البيانات")}</h4>${H.map((h, i) => `<div class="hy2 ${h.ok ? "ok" : "no"}" style="--d:${i * 140}ms"><span>${L("H", "ف")}${i + 1}</span><p>${L(h.t[0], h.t[1])}<small>${L(h.ev[0], h.ev[1])}</small></p><em>${h.ok ? L("Supported", "مدعومة") : L("Rejected", "مرفوضة")}</em></div>`).join("")}</div>
      <div class="side">
        ${notDo.length ? `<div class="notdo"><h4>${L("What I would not do", "ما لن أفعله")}</h4><ul>${notDo.map(x => `<li>${x}</li>`).join("")}</ul></div>` : ""}
        <div class="conf"><h4>${L("How sure I am", "مدى ثقتي")}</h4><p>${L(`Read ${fmt((state.data.invoices?.length || 0) + (state.data.lines?.length || 0))} rows.`, `قرأت ${fmt((state.data.invoices?.length || 0) + (state.data.lines?.length || 0))} صفاً.`)} ${d.recon && Math.abs(d.recon.gap) > 1000 ? L(`One thing to fix before you act: your books show ${cur} ${short(d.recon.gap)} more receivables than your open invoices. Reconcile it before month-end.`, `أمر يجب إصلاحه قبل التنفيذ: دفاترك تُظهر ذمماً مدينة أكثر بـ ${short(d.recon.gap)} ${cur} من فواتيرك المفتوحة. طابقها قبل إقفال الشهر.`) : L("Books and invoices agree.", "الدفاتر والفواتير متطابقة.")}</p></div>
      </div>
    </div>
  </section>`;
}

/* ======================================================================== price waterfall */
export function scenePrice(ins, a, find, money) {
  const p = ins.deep.price, cur = a.cur, W = 640, H = 400, base = 340, top = 30;
  const steps = [
    { t: L("List value", "قيمة القائمة"), v: p.list, kind: "total" },
    { t: L("Key-account discounts", "خصومات الحسابات الرئيسية"), v: -p.leakTop, kind: "down" },
    { t: L("Other discounts", "خصومات أخرى"), v: -p.leakRest, kind: "down" },
    { t: L("Invoiced", "المفوتر"), v: p.invoiced, kind: "total" },
    { t: L("Cost of goods", "تكلفة البضاعة"), v: -p.cogs, kind: "cost" },
    { t: L("Gross profit", "الربح الإجمالي"), v: p.gp, kind: "end" }];
  const mx = p.list, y = v => base - (v / mx) * (base - top);
  let run = 0; const bw = (W - 40) / steps.length;
  const bars = steps.map((s, i) => { let y0, y1; if (s.kind === "total" || s.kind === "end") { y0 = y(s.v); y1 = base; run = s.v; } else { const nr = run + s.v; y0 = y(run); y1 = y(nr); run = nr; } return { ...s, x: 20 + i * bw + 8, w: bw - 16, y0: Math.min(y0, y1), h: Math.max(2, Math.abs(y1 - y0)) }; });
  return {
    short: L("Price waterfall", "شلال الأسعار"), cls: "sc-price", gain: p.leak * 0.3, ev: "price",
    method: L("Price waterfall", "شلال الأسعار"), who: L("The pocket-price waterfall McKinsey published and Bain uses in pricing work", "شلال السعر الصافي الذي نشرته McKinsey وتستخدمه Bain في أعمال التسعير"),
    verdict: L(`You give away <em>${money(p.leak)}</em> a year between list price and invoice, ${Math.round(p.leakTop / p.leak * 100)}% of it to ten accounts.`, `تتنازل عن <em>${money(p.leak)}</em> سنوياً بين سعر القائمة والفاتورة، ${Math.round(p.leakTop / p.leak * 100)}% منها لعشرة حسابات.`),
    body: L(`That is ${(p.share * 100).toFixed(1)}% of list value, on ${p.customers} customers, and it comes straight out of a ${(p.gp / p.invoiced * 100).toFixed(1)}% gross margin. Every point of discount you take back drops to profit.`, `أي ${(p.share * 100).toFixed(1)}% من قيمة القائمة، لدى ${p.customers} عميلاً، وتُقتطع مباشرة من هامش إجمالي ${(p.gp / p.invoiced * 100).toFixed(1)}%. كل نقطة خصم تستعيدها تذهب إلى الربح.`),
    chips: [{ n: p.leak, fmt: "money", label: L("discounted a year", "خصومات سنوية"), tone: "ember" }, { n: Math.round(p.share * 1000) / 10, fmt: "pct1", label: L("of list value", "من قيمة القائمة"), tone: "amber" }, { n: p.leak * 0.3, fmt: "money", label: L("back if you recover 30%", "تعود إذا استرددت 30%"), tone: "lime" }],
    decision: L("Set a discount approval matrix: sales can give up to 2%, the manager 5%, anything above needs the GM. Review the ten key-account deals against their volume.", "ضع مصفوفة صلاحيات للخصم: المبيعات حتى 2%، المدير حتى 5%، وما فوق ذلك يحتاج المدير العام. وراجع اتفاقيات الحسابات العشرة مقابل حجمها."),
    owner: L("Sales and finance", "المبيعات والمالية"), when: L("Next 30 days", "خلال 30 يوماً"),
    html: `<figure class="pw"><svg viewBox="0 0 ${W} ${H + 40}" role="img" aria-label="${L("Price waterfall", "شلال الأسعار")}">
      <defs><linearGradient id="pwt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d6dce6"/><stop offset="1" stop-color="#d6dce6" stop-opacity=".25"/></linearGradient>
      <linearGradient id="pwd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7030"/><stop offset="1" stop-color="#ff3d3d"/></linearGradient>
      <linearGradient id="pwe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d4ff3a"/><stop offset="1" stop-color="#d4ff3a" stop-opacity=".3"/></linearGradient></defs>
      <line x1="10" x2="${W - 10}" y1="${base}" y2="${base}" class="base"/>
      ${bars.map((b, i) => `<g class="pwb ${b.kind}" style="--d:${i * 220}ms"><rect x="${b.x}" y="${b.y0}" width="${b.w}" height="${b.h}" rx="4" fill="url(#${b.kind === "down" ? "pwd" : b.kind === "end" ? "pwe" : b.kind === "cost" ? "pwt" : "pwt"})" ${b.kind === "cost" ? 'opacity=".35"' : ""}/>
        <text x="${b.x + b.w / 2}" y="${b.y0 - 8}" text-anchor="middle" class="pv">${b.v < 0 ? "−" : ""}${short(Math.abs(b.v))}</text>
        <text x="${b.x + b.w / 2}" y="${base + 18}" text-anchor="middle" class="pl">${b.t.split(" ")[0]}</text><text x="${b.x + b.w / 2}" y="${base + 32}" text-anchor="middle" class="pl">${b.t.split(" ").slice(1).join(" ")}</text></g>
        ${i < bars.length - 1 ? `<line x1="${b.x + b.w}" x2="${bars[i + 1].x}" y1="${b.kind === "down" || b.kind === "cost" ? b.y0 + b.h : b.y0}" y2="${b.kind === "down" || b.kind === "cost" ? b.y0 + b.h : b.y0}" class="conn" style="--d:${i * 220 + 200}ms"/>` : ""}`).join("")}
    </svg></figure>`
  };
}

/* ======================================================================== what comes after the answer */
export function solutionsHTML(state, ins, a, money, apps) {
  const d = ins.deep || {}, has = k => (ins.hyp || []).find(h => h.k === k && h.ok);
  const S = [];
  if (has("cash")) S.push({ k: "cash", t: L("Order-to-cash reset", "إعادة ضبط دورة البيع إلى التحصيل"), what: L("Credit limits, automatic reminders, a collections cockpit and a weekly cash call.", "حدود ائتمان، تذكيرات آلية، لوحة تحصيل، واجتماع نقد أسبوعي."), time: L("3 weeks", "3 أسابيع"), target: d.dsoRelease ? L(`${money(d.dsoRelease.v)} back`, `${money(d.dsoRelease.v)} تعود`) : "" });
  if (has("stock")) S.push({ k: "stock", t: L("Inventory planning setup", "إعداد تخطيط المخزون"), what: L("ABC classes, minimum and maximum levels, reorder rules and a dead-stock exit plan.", "تصنيف ABC، حدود دنيا وعليا، قواعد إعادة الطلب، وخطة تصفية للراكد."), time: L("4 weeks", "4 أسابيع"), target: d.dioRelease ? L(`${money(d.dioRelease.v)} released`, `${money(d.dioRelease.v)} تتحرر`) : "" });
  if (has("price")) S.push({ k: "price", t: L("Pricing governance", "حوكمة التسعير"), what: L("Clean price lists, a discount approval matrix and a monthly price-realisation report.", "قوائم أسعار نظيفة، مصفوفة صلاحيات للخصم، وتقرير شهري لتحقق الأسعار."), time: L("2 weeks", "أسبوعان"), target: d.price ? L(`${money(d.price.leak * 0.3)} a year`, `${money(d.price.leak * 0.3)} سنوياً`) : "" });
  if (a.compliance?.customers || ins.einv) S.push({ k: "einv", t: L("E-invoicing readiness", "الجاهزية للفوترة الإلكترونية"), what: L("Clean tax numbers, integration with the tax authority's platform, and test invoices before the deadline.", "أرقام ضريبية صحيحة، ربط بمنصة الجهة الضريبية، وفواتير اختبار قبل الموعد."), time: L("6 to 8 weeks", "6 إلى 8 أسابيع"), target: L("Deadline met", "الالتزام بالموعد") });
  if (!ins.hyp) S.push({ k: "data", t: L("Data foundation", "أساس البيانات"), what: L("Your customers, products and opening balances cleaned into the templates, so day one starts with numbers you trust.", "تنظيف عملائك ومنتجاتك وأرصدتك الافتتاحية في القوالب، ليبدأ اليوم الأول بأرقام تثق بها."), time: L("2 to 3 weeks", "2 إلى 3 أسابيع"), target: L("Clean master data", "بيانات أساسية نظيفة") });
  S.push({ k: "erp", t: L(`ERP implementation: ${[...apps].length} areas`, `تطبيق ERP: ${[...apps].length} مجالات`), what: L("Fit-to-standard workshops, configuration, data migration with your templates, training and go-live support.", "ورش المطابقة، الإعداد، نقل البيانات بقوالبك، التدريب، ودعم الإطلاق."), time: L("13 weeks", "13 أسبوعاً"), target: L("One set of numbers", "مجموعة أرقام واحدة") });
  S.push({ k: "pace", t: L("AURA check-ins and a management dashboard", "متابعات AURA ولوحة الإدارة"), what: L("Fresh data every week, the same views updated, and a 30-minute review with me each month.", "بيانات جديدة كل أسبوع، والزوايا نفسها محدّثة، ومراجعة شهرية معي لمدة 30 دقيقة."), time: L("Ongoing", "مستمر"), target: L("Stay on pace", "ابقَ على الإيقاع") });
  return `<section class="sol" id="solutions">
    <div class="pz-head"><p class="lens"><span class="ln">+</span><span class="lm">${L("What I can do for you", "ما يمكنني فعله لك")}</span><span class="lw">${L("Each engagement answers one line of your result", "كل عمل يجيب عن سطر من نتيجتك")}</span></p>
      <h3>${L("From the answer to the work.", "من الإجابة إلى التنفيذ.")}</h3></div>
    <div class="sol-grid">${S.map((x, i) => `<article class="sol-c ${x.k}" style="--d:${i * 110}ms"><span class="sol-n">${String(i + 1).padStart(2, "0")}</span><h4>${x.t}</h4><p>${x.what}</p><div class="sol-m"><span>${x.time}</span>${x.target ? `<b>${x.target}</b>` : ""}</div></article>`).join("")}</div>
    <div class="sol-cta"><a class="btn primary" href="mailto:aabusuhaiban@gmail.com?subject=${encodeURIComponent("AURA-VISION: " + state.profile.company)}">${L("Talk it through with Abedellah", "ناقشها مع عبدالله")}</a><span>${L("30 minutes, no slides. Bring this page.", "30 دقيقة، بلا عروض. أحضر هذه الصفحة.")}</span></div>
  </section>`;
}
export function chooserHTML(opts) {
  return `<section class="choose" id="choose">
    <p class="ch-k">${L("You have your answer. Where next?", "حصلت على إجابتك. إلى أين بعد ذلك؟")}</p>
    <div class="ch-row">${opts.map(o => `<button class="ch-c" type="button" data-open="${o.k}"><span class="ch-i">${o.icon}</span><b>${o.t}</b><p>${o.p}</p><i class="ch-go">${L("Open", "افتح")}</i></button>`).join("")}</div>
  </section>`;
}
export function wireChooser(v, handlers) {
  v.querySelectorAll(".ch-c").forEach(b => b.addEventListener("click", () => {
    v.querySelectorAll(".ch-c").forEach(x => x.classList.toggle("on", x === b));
    handlers[b.dataset.open]?.();
  }));
}

/* ======================================================================== business advice dashboard */
const TOOL = id => `../theater.html#${id}`;
export function bizHTML(ins, a, state, money) {
  const b = ins.biz || {}, cur = a.cur, apps = state.apps, P = [];
  const chip = ks => ks.map(k => `<span class="bz-area">${({ sales: L("Sales", "المبيعات"), accounting: L("Accounting", "المحاسبة"), inventory: L("Inventory", "المخزون"), crm: "CRM", hr: L("HR", "الموارد البشرية"), projects: L("Projects", "المشاريع") })[k]}</span>`).join(`<i>+</i>`);
  const panel = (o) => P.push(o); const ORDER = ["swot-pestle", "ansoff", "ge-mckinsey", "okr-bsc", "value-chain", "blue-ocean", "root-cause"];
  if (b.swot) { const q = (k, cls, t) => `<div class="sw ${cls}"><h5>${t}</h5><ul>${(b.swot[k] || []).map(x => `<li>${L(x[0], x[1])}</li>`).join("") || `<li class="none">${L("Nothing stands out", "لا شيء بارز")}</li>`}</ul></div>`;
    panel({ span: 2, areas: [], tool: L("SWOT", "SWOT"), id: "swot-pestle", head: L("Where you stand, on one page", "أين تقف، في صفحة واحدة"),
      viz: `<div class="swot">${q("S", "s", L("Strengths", "نقاط القوة"))}${q("W", "w", L("Weaknesses", "نقاط الضعف"))}${q("O", "o", L("Opportunities", "الفرص"))}${q("T", "t", L("Threats", "التهديدات"))}</div>`,
      adv: [L("Play the strengths into the opportunities first; they need no new capability.", "وظّف نقاط القوة في الفرص أولاً؛ فهي لا تحتاج قدرات جديدة."), L("Every weakness here is a process gap, not a market problem. That makes them fixable in weeks.", "كل نقطة ضعف هنا فجوة في العمليات لا مشكلة في السوق، لذا يمكن إصلاحها خلال أسابيع.")] }); }
  if (b.nine) { const c = b.nine.cells, max = Math.max(...Object.values(c).map(x => x.rev), 1), worst = c["02"];
    const cell = (x, y) => { const k = `${x}${y}`, v = c[k] || { n: 0, rev: 0, names: [] }, act = y + x >= 3 ? "grow" : y + x <= 1 ? "fix" : "hold"; return `<div class="nb ${act} ${k === "02" ? "hot" : ""}" style="--h:${(v.rev / max).toFixed(2)};--d:${(2 - y) * 3 + x}"><b>${v.n}</b><span>${short(v.rev)}</span></div>`; };
    panel({ span: 2, areas: ["sales", "accounting"], tool: L("GE-McKinsey nine-box", "مصفوفة GE-McKinsey"), id: "ge-mckinsey",
      head: worst?.n ? L(`Your most profitable customers are your slowest payers: ${worst.n} accounts, ${money(worst.rev)} of sales.`, `أكثر عملائك ربحية هم الأبطأ سداداً: ${worst.n} حسابات، مبيعات ${money(worst.rev)}.`) : L("Customers by how much they earn you and how reliably they pay.", "العملاء حسب ما يحققونه لك ومدى انتظام سدادهم."),
      viz: `<div class="nine"><span class="ny">${L("Profit they make you", "الربح الذي يحققونه")} ↑</span><div class="ng">${[2, 1, 0].map(y => [0, 1, 2].map(x => cell(x, y)).join("")).join("")}</div><span class="nx">${L("How reliably they pay", "انتظام السداد")} →</span></div>`,
      adv: [worst?.n ? L(`Keep ${worst.names.join(" and ")} close, but put them on terms: a 2% early-payment discount costs less than carrying the debt.`, `حافظ على ${worst.names.join(" و")}، لكن ضعهم على شروط: خصم 2% للسداد المبكر أرخص من تحمّل الدين.`) : "", L("Bottom-left accounts: raise the minimum order or move them to cash terms.", "حسابات أسفل اليسار: ارفع الحد الأدنى للطلب أو انقلها للدفع النقدي.")].filter(Boolean) }); }
  if (b.ansoff) { const s = b.ansoff.share, box = (k, t, d) => `<div class="an ${k} ${s[k] > 0.5 ? "big" : ""}"><span>${t}</span><b>${Math.round(s[k] * 100)}%</b><i style="--w:${s[k]}"></i><small>${d}</small></div>`;
    panel({ areas: ["sales"], tool: L("Ansoff matrix", "مصفوفة أنسوف"), id: "ansoff",
      head: s.pen > 0.9 ? L(`${Math.round(s.pen * 100)}% of the last six months came from the same customers buying the same products. Only ${b.ansoff.newCust} new customers.`, `${Math.round(s.pen * 100)}% من مبيعات الأشهر الستة الأخيرة جاءت من العملاء أنفسهم يشترون المنتجات نفسها. ${b.ansoff.newCust} عملاء جدد فقط.`) : L("Where the last six months of sales came from.", "من أين جاءت مبيعات الأشهر الستة الأخيرة."),
      viz: `<div class="ansoff"><div class="an-ax"><span>${L("Existing products", "منتجات حالية")}</span><span>${L("New products", "منتجات جديدة")}</span></div>${box("pen", L("Penetration", "اختراق السوق"), L("same customers, same products", "العملاء أنفسهم، المنتجات نفسها"))}${box("prod", L("Product development", "تطوير المنتجات"), L("new products, same customers", "منتجات جديدة لعملاء حاليين"))}${box("mkt", L("Market development", "تطوير السوق"), L("new customers, same products", "عملاء جدد لمنتجات حالية"))}${box("div", L("Diversification", "التنويع"), L("new and new", "جديد في جديد"))}</div>`,
      adv: [L("Next growth move with the least risk: market development. Your range already sells; take it to two cities or one new channel where you have no accounts.", "الخطوة الأقل مخاطرة للنمو: تطوير السوق. تشكيلتك تُباع بالفعل؛ انقلها إلى مدينتين أو قناة جديدة لا حسابات لك فيها.")] }); }
  if (b.bsc) { const f = r => r.fmtk === "%" ? `${(r.v * 100).toFixed(1)}%` : r.fmtk === "x" ? `${r.v.toFixed(1)}` : `${Math.round(r.v)}d`, ft = r => r.fmtk === "%" ? `${Math.round(r.target * 100)}%` : r.fmtk === "x" ? `${r.target}` : `${Math.round(r.target)}d`;
    const reds = b.bsc.filter(r => r.rag === "r").length;
    panel({ areas: ["accounting"], tool: L("Balanced Scorecard", "بطاقة الأداء المتوازن"), id: "okr-bsc",
      head: L(`${reds} of ${b.bsc.length} finance measures are red against a healthy target.`, `${reds} من ${b.bsc.length} مؤشرات مالية حمراء مقارنة بهدف صحي.`),
      viz: `<div class="bsc">${b.bsc.map((r, i) => `<div class="bs ${r.rag}" style="--d:${i}"><i></i><span>${L(r.t[0], r.t[1])}</span><b>${f(r)}</b><small>${L("target", "الهدف")} ${ft(r)}</small></div>`).join("")}</div>`,
      adv: [L("Turn the red lines into three OKRs for the next quarter, one owner each, reviewed every Sunday.", "حوّل الأسطر الحمراء إلى ثلاثة OKRs للربع القادم، لكل منها مسؤول، تُراجع كل أحد.")] }); }
  if (b.chain) { const max = Math.max(...b.chain.map(x => x.v), 1), worst = [...b.chain].sort((x, y) => y.v - x.v)[0];
    panel({ span: 2, areas: ["inventory"], tool: L("Value chain", "سلسلة القيمة"), id: "value-chain",
      head: L(`Value leaks at every stage. The biggest hole is ${L(worst.t[0], worst.t[1]).toLowerCase()}: ${money(worst.v)}.`, `القيمة تتسرب في كل مرحلة. أكبر ثقب في ${L(worst.t[0], worst.t[1])}: ${money(worst.v)}.`),
      viz: `<div class="vchain">${b.chain.map((x, i) => `<div class="vc ${x === worst ? "worst" : ""}" style="--h:${(x.v / max).toFixed(2)};--d:${i}"><span>${L(x.t[0], x.t[1])}</span><b>${short(x.v)}</b><i class="drip"></i><small>${L(x.why[0], x.why[1])}</small></div>`).join("")}</div>`,
      adv: [L("Fix the chain from the right: collect, then price, then stock. Each fix funds the next.", "أصلح السلسلة من اليمين: التحصيل ثم التسعير ثم المخزون. كل إصلاح يموّل الذي بعده.")] }); }
  if (b.errc) { const e = b.errc;
    panel({ areas: ["sales", "inventory"], tool: L("Blue Ocean ERRC grid", "شبكة المحيط الأزرق ERRC"), id: "blue-ocean",
      head: L("Stop competing on discount. Compete on being the distributor that never runs out.", "توقف عن المنافسة بالخصم. نافس بأن تكون الموزع الذي لا ينفد مخزونه أبداً."),
      viz: `<div class="errc"><div class="er e"><h5>${L("Eliminate", "ألغِ")}</h5><b>${e.e.n}</b><p>${L(e.e.t[0], e.e.t[1])}${e.e.d.length ? `, ${L("mostly in", "معظمها في")} ${e.e.d.join(", ")}` : ""}</p></div>
        <div class="er r"><h5>${L("Reduce", "قلّل")}</h5><b>${(e.r.s * 100).toFixed(1)}%</b><p>${L(e.r.t[0], e.r.t[1])}</p></div>
        <div class="er ra"><h5>${L("Raise", "ارفع")}</h5><b>${short(e.ra.v)}</b><p>${L(e.ra.t[0], e.ra.t[1])}: ${L(`${e.ra.n} empty today, sales a year at stake`, `${e.ra.n} نافدة اليوم، مبيعات سنوية معرضة`)}</p></div>
        <div class="er c"><h5>${L("Create", "أنشئ")}</h5><b>${e.c.n}</b><p>${L(e.c.t[0], e.c.t[1])}, ${Math.round(e.c.s * 100)}% ${L("of profit", "من الربح")}</p></div></div>`,
      adv: [L("Promise key accounts a fill rate, not a discount. Reliability is what lets you hold price.", "اعرض على الحسابات الرئيسية نسبة تلبية لا خصماً. الموثوقية هي ما يسمح لك بالحفاظ على السعر.")] }); }
  if (b.whys) {
    panel({ span: 3, areas: ["inventory", "accounting"], tool: L("Root cause: five whys", "السبب الجذري: الأسئلة الخمسة"), id: "root-cause",
      head: L("Tight cash is a symptom. The cause is buying without a rule.", "شح النقد عَرَض. السبب هو الشراء دون قاعدة."),
      viz: `<ol class="whys">${b.whys.map((w, i) => `<li style="--d:${i}" class="${i === b.whys.length - 1 ? "root" : ""}"><span>${i ? L("Why?", "لماذا؟") : L("Symptom", "العَرَض")}</span><b>${L(w[0], w[1])}</b>${w[2] && w[2] !== "root cause" ? `<small>${w[2]}</small>` : ""}</li>`).join("")}</ol>`,
      adv: [L("Set a minimum and maximum for each A and B product, and let the system raise purchase suggestions. Buyers approve; they don't guess.", "حدد حداً أدنى وأعلى لكل منتج من الفئتين A وB، ودع النظام يقترح الشراء. المشترون يعتمدون، لا يخمّنون.")] }); }
  const need = { crm: [L("Three Cs", "نموذج 3Cs"), "three-cs", L("Which customers to chase, against which competitor, with what edge.", "أي العملاء تلاحق، أمام أي منافس، وبأي ميزة."), L("leads and opportunities", "العملاء المحتملين والفرص")],
    hr: [L("McKinsey 7S", "نموذج 7S"), "seven-s", L("Whether structure, skills and systems line up behind the strategy.", "هل يصطف الهيكل والمهارات والأنظمة خلف الاستراتيجية."), L("employees", "الموظفين")],
    projects: [L("RACI and earned value", "RACI والقيمة المكتسبة"), "raci", L("Which projects make money once people's time is costed.", "أي المشاريع تربح بعد احتساب وقت الفريق."), L("projects and timesheets", "المشاريع وسجلات الوقت")] };
  Object.entries(need).forEach(([k, [tool, id, q, file]]) => { if (apps.has(k)) panel({ areas: [k], tool, id, head: q, locked: true, viz: `<div class="lock"><b>${L("Bring your", "أحضر ملف")} ${file}</b><span>${L("and this panel lights up with your numbers.", "ليضيء هذا اللوح بأرقامك.")}</span></div>`, adv: [] }); });
  if (!P.length) return "";
  P.sort((x, y) => (ORDER.indexOf(x.id) + 1 || 99) - (ORDER.indexOf(y.id) + 1 || 99));
  return `<section class="biz" id="biz">
    <div class="ex-head"><p class="lens"><span class="ln">B</span><span class="lm">${L("Business advice", "النصيحة الإدارية")}</span><span class="lw">${L("The strategy layer: frameworks from my case room, each one run on your numbers", "طبقة الاستراتيجية: أدوات من غرفة الحالات، كل منها مطبّق على أرقامك")}</span></p>
      <h3 class="bz-h">${L("What I'd tell you as your consultant, not your system.", "ما سأقوله لك كمستشارك، لا كنظامك.")}</h3></div>
    <div class="bz-grid">${P.map((p, i) => `<article class="bz ${p.span === 2 ? "wide" : p.span === 3 ? "full" : ""} ${p.locked ? "locked" : ""}" style="--i:${i}">
      <header><div class="bz-areas">${p.areas.length ? chip(p.areas) : `<span class="bz-area all">${L("The whole business", "العمل ككل")}</span>`}</div><a class="bz-tool" href="${TOOL(p.id)}" target="_blank" rel="noopener">${p.tool}<em>${L("Open in the theater", "افتحه في المسرح")} ↗</em></a></header>
      <h4>${p.head}</h4>
      <div class="bz-viz">${p.viz}</div>
      ${p.adv.length ? `<div class="bz-adv"><span>${L("My advice", "نصيحتي")}</span>${p.adv.map(x => `<p>${x}</p>`).join("")}</div>` : ""}
    </article>`).join("")}</div>
  </section>`;
}

/* ======================================================================== business advice for clients with no data yet:
   the same frameworks, run on what they told me (industry, size, systems, pain points, areas) */
const IND = {
  "Trading and distribution": { f: [4, 4, 3, 3, 2], gm: 0.18, dio: 30, ar: ["Trading and distribution", "التجارة والتوزيع"] },
  "Retail": { f: [5, 3, 3, 3, 4], gm: 0.3, dio: 45, ar: ["Retail", "التجزئة"] },
  "Manufacturing": { f: [3, 3, 4, 2, 3], gm: 0.25, dio: 60, ar: ["Manufacturing", "التصنيع"] },
  "Construction and contracting": { f: [4, 4, 3, 3, 1], gm: 0.12, dio: 0, ar: ["Construction", "المقاولات"] },
  "Professional services": { f: [4, 3, 2, 4, 3], gm: 0.4, dio: 0, ar: ["Professional services", "الخدمات المهنية"] },
  "Hospitality and food": { f: [5, 3, 3, 4, 4], gm: 0.6, dio: 7, ar: ["Hospitality and food", "الضيافة والأغذية"] },
  "Healthcare": { f: [3, 3, 4, 2, 2], gm: 0.35, dio: 45, ar: ["Healthcare", "الرعاية الصحية"] },
  "Logistics": { f: [4, 4, 3, 3, 2], gm: 0.2, dio: 0, ar: ["Logistics", "الخدمات اللوجستية"] },
  "Technology": { f: [4, 3, 2, 4, 4], gm: 0.55, dio: 0, ar: ["Technology", "التقنية"] },
  "Other": { f: [3, 3, 3, 3, 3], gm: 0.25, dio: 30, ar: ["Your industry", "قطاعك"] } };
const FORCES = [
  { t: ["Rivalry", "حدة المنافسة"], why: ["Competitors fight on price and terms", "المنافسون يتنافسون على السعر والشروط"] },
  { t: ["Buyer power", "قوة المشترين"], why: ["Large customers dictate price and credit", "كبار العملاء يفرضون السعر والائتمان"] },
  { t: ["Supplier power", "قوة الموردين"], why: ["Suppliers set terms and minimums", "الموردون يحددون الشروط والحدود الدنيا"] },
  { t: ["New entrants", "الداخلون الجدد"], why: ["It is easy to start up against you", "من السهل أن يبدأ منافس جديد ضدك"] },
  { t: ["Substitutes", "البدائل"], why: ["Customers can go around you", "يستطيع العملاء تجاوزك"] }];
export function bizScratchHTML(state, cName) {
  const p = state.profile, ind = IND[p.industry] || IND.Other, dr = new Set(p.drivers || []), apps = state.apps, P = [];
  const sys = p.systems || "", big = /201|Over/.test(p.headcount || ""), small = /^1 to 10|11 to 50/.test(p.headcount || "");
  const indName = L(p.industry || "your industry", ind.ar[1]);
  // Porter's five forces, as a radar
  { const R = 90, cx = 120, cy = 112, pt = (i, v) => { const a = -Math.PI / 2 + i / 5 * Math.PI * 2; return [cx + Math.cos(a) * R * v / 5, cy + Math.sin(a) * R * v / 5]; };
    const poly = ind.f.map((v, i) => pt(i, v).join(",")).join(" "), top = ind.f.indexOf(Math.max(...ind.f));
    P.push({ id: "five-forces", tool: L("Porter's Five Forces", "قوى بورتر الخمس"), areas: [], head: L(`In ${indName.toLowerCase()}, the strongest pressure on your margin is ${L(FORCES[top].t[0], FORCES[top].t[1]).toLowerCase()}.`, `في ${indName}، أقوى ضغط على هامشك هو ${L(FORCES[top].t[0], FORCES[top].t[1])}.`),
      viz: `<div class="ff"><svg viewBox="0 0 240 230" aria-hidden="true">${[1, 2, 3, 4, 5].map(k => `<polygon points="${[0, 1, 2, 3, 4].map(i => pt(i, k).join(",")).join(" ")}" class="ffg"/>`).join("")}
        <polygon points="${poly}" class="ffp"/>${ind.f.map((v, i) => { const [x, y] = pt(i, 5.9); return `<text x="${x}" y="${y}" text-anchor="middle" class="ffl ${i === top ? "top" : ""}">${L(FORCES[i].t[0], FORCES[i].t[1])}</text>`; }).join("")}</svg>
        <ul>${FORCES.map((f, i) => `<li class="${i === top ? "top" : ""}"><b>${ind.f[i]}/5</b><span>${L(f.t[0], f.t[1])}</span></li>`).join("")}</ul></div>`,
      adv: [top === 1 ? L("Win on reliability and service, not discount. Your ERP should show every customer's real margin before you agree terms.", "اربح بالموثوقية والخدمة لا بالخصم. يجب أن يُظهر نظامك الهامش الحقيقي لكل عميل قبل الاتفاق على الشروط.")
        : top === 0 ? L("When rivals fight on price, cost-to-serve decides who survives. Track margin per order from day one.", "حين يتنافس الخصوم بالسعر، تكلفة الخدمة تحدد من يبقى. تابع الهامش لكل طلب من اليوم الأول.")
        : top === 2 ? L("Spread your buying across more suppliers and use the system to time orders, so their minimums stop setting your stock.", "وزّع مشترياتك على موردين أكثر واستخدم النظام لتوقيت الطلبات، كي لا تحدد حدودهم الدنيا مخزونك.")
        : L("Lock in your best customers with service levels and data they can't get elsewhere.", "اربط أفضل عملائك بمستويات خدمة وبيانات لا يجدونها في مكان آخر.")] }); }
  // Ansoff: the growth route for what they told me
  { const rec = dr.has("Growing fast") ? "mkt" : apps.has("crm") ? "mkt" : dr.has("Cash is tight") ? "pen" : "pen";
    const box = (k, t, d) => `<div class="an ${k} ${k === rec ? "big rec" : ""}"><span>${t}</span><small>${d}</small>${k === rec ? `<em>${L("Your route", "مسارك")}</em>` : ""}</div>`;
    P.push({ id: "ansoff", tool: L("Ansoff matrix", "مصفوفة أنسوف"), areas: apps.has("sales") ? ["sales"] : [], head: rec === "mkt" ? L("Your growth route: take what already sells to new markets.", "مسار نموك: انقل ما يُباع بالفعل إلى أسواق جديدة.") : L("Your growth route: sell more of what you have to the customers you have.", "مسار نموك: بِع أكثر مما لديك لعملائك الحاليين."),
      viz: `<div class="ansoff"><div class="an-ax"><span>${L("Existing products", "منتجات حالية")}</span><span>${L("New products", "منتجات جديدة")}</span></div>${box("pen", L("Penetration", "اختراق السوق"), L("same customers, same products", "العملاء أنفسهم، المنتجات نفسها"))}${box("prod", L("Product development", "تطوير المنتجات"), L("new products, same customers", "منتجات جديدة لعملاء حاليين"))}${box("mkt", L("Market development", "تطوير السوق"), L("new customers, same products", "عملاء جدد لمنتجات حالية"))}${box("div", L("Diversification", "التنويع"), L("new and new", "جديد في جديد"))}</div>`,
      adv: [rec === "pen" ? L("Cash is the constraint, so grow where it costs least: more share of wallet from current customers. Fix collection first, then push volume.", "النقد هو القيد، فانمُ حيث التكلفة أقل: حصة أكبر من إنفاق عملائك الحاليين. أصلح التحصيل أولاً ثم ادفع الحجم.") : L("Open one new city or channel at a time, and give it its own numbers in the system so you can see if it pays.", "افتح مدينة أو قناة جديدة واحدة في كل مرة، وامنحها أرقامها الخاصة في النظام لترى إن كانت مجدية.")] }); }
  // McKinsey 7S readiness
  { const sc = { strategy: dr.size ? 2 : 1, structure: big ? 2 : small ? 3 : 2, systems: /Spread|disconnected|Nothing/.test(sys) ? 1 : /Legacy/.test(sys) ? 2 : 2, shared: 2,
      style: dr.has("No single view of the numbers") ? 1 : 2, staff: small ? 2 : 2, skills: dr.has("Too much manual work") ? 1 : 2 };
    const names = { strategy: L("Strategy", "الاستراتيجية"), structure: L("Structure", "الهيكل"), systems: L("Systems", "الأنظمة"), shared: L("Shared values", "القيم المشتركة"), style: L("Style", "الأسلوب"), staff: L("Staff", "الكوادر"), skills: L("Skills", "المهارات") };
    const ring = ["strategy", "structure", "systems", "style", "staff", "skills"], weak = Object.entries(sc).filter(([, v]) => v === 1).map(([k]) => names[k]);
    P.push({ id: "seven-s", tool: L("McKinsey 7S", "نموذج 7S"), areas: [], head: weak.length ? L(`Before go-live, strengthen ${weak.join(" and ").toLowerCase()}.`, `قبل الإطلاق، عزّز ${weak.join(" و")}.`) : L("Your organisation is ready to take a new system.", "مؤسستك جاهزة لاستقبال نظام جديد."),
      viz: `<div class="s7">${ring.map((k, i) => { const a = -Math.PI / 2 + i / 6 * Math.PI * 2; return `<div class="s7n r${sc[k]}" style="--x:${(50 + Math.cos(a) * 38).toFixed(1)}%;--y:${(50 + Math.sin(a) * 38).toFixed(1)}%;--d:${i}"><b>${names[k]}</b></div>`; }).join("")}<div class="s7n center r${sc.shared}" style="--x:50%;--y:50%;--d:6"><b>${names.shared}</b></div></div>
        <p class="s7k"><span class="r3"></span>${L("Ready", "جاهز")}<span class="r2"></span>${L("Needs work", "يحتاج عملاً")}<span class="r1"></span>${L("Gap", "فجوة")}</p>`,
      adv: [/Spread|disconnected|Nothing/.test(sys) ? L("Name one owner per process before the system arrives. Software fixes systems; people fix style and skills.", "عيّن مسؤولاً واحداً لكل عملية قبل وصول النظام. البرنامج يصلح الأنظمة؛ الناس يصلحون الأسلوب والمهارات.") : L("Use the migration to retire the side spreadsheets, so there is one version of every number.", "استغل الانتقال لإلغاء الجداول الجانبية، لتكون هناك نسخة واحدة من كل رقم.")] }); }
  // Balanced scorecard from day one
  { const k = []; const add = (persp, t, tg) => k.push({ persp, t, tg });
    add("fin", L("Gross margin", "هامش الربح الإجمالي"), `${Math.round(ind.gm * 100)}%+`);
    if (apps.has("accounting") || dr.has("Cash is tight")) add("fin", L("Days to get paid", "أيام التحصيل"), L("within your terms", "ضمن شروطك"));
    add("cus", L("Orders delivered complete and on time", "الطلبات المسلّمة كاملة وفي الموعد"), "95%");
    if (apps.has("crm")) add("cus", L("Quote-to-order win rate", "نسبة تحويل العروض إلى طلبات"), "30%+");
    if (apps.has("inventory") && ind.dio) add("pro", L("Days of stock", "أيام المخزون"), `≤ ${ind.dio}`);
    add("pro", L("Month-end close", "إقفال نهاية الشهر"), L("5 working days", "5 أيام عمل"));
    if (dr.has("E-invoicing deadline")) add("pro", L("Invoices accepted by the tax platform", "الفواتير المقبولة في المنصة الضريبية"), "100%");
    add("lrn", L("Staff trained on their role in the system", "الموظفون المدرّبون على دورهم في النظام"), "100%");
    if (dr.has("Too much manual work")) add("lrn", L("Hours of manual work saved a week", "ساعات العمل اليدوي الموفرة أسبوعياً"), "20+");
    const PN = { fin: L("Financial", "المالي"), cus: L("Customer", "العملاء"), pro: L("Process", "العمليات"), lrn: L("Learning", "التعلم") };
    P.push({ id: "okr-bsc", tool: L("Balanced Scorecard", "بطاقة الأداء المتوازن"), areas: apps.has("accounting") ? ["accounting"] : [], head: L("The numbers to watch from the first day the system is live.", "الأرقام التي تُتابع من أول يوم لتشغيل النظام."),
      viz: `<div class="bsc4">${Object.entries(PN).map(([pk, pn], i) => `<div class="b4" style="--d:${i}"><h5>${pn}</h5>${k.filter(x => x.persp === pk).map(x => `<p><span>${x.t}</span><b>${x.tg}</b></p>`).join("")}</div>`).join("")}</div>`,
      adv: [L(`Targets are set for ${indName.toLowerCase()}; we tighten them once your first month of data is in.`, `الأهداف مضبوطة على ${indName}؛ ونشدّها بعد أول شهر من بياناتك.`)] }); }
  // SWOT from the answers
  { const S = [], W = [], O = [], T = [];
    if (/Accounting package|Legacy/.test(sys)) S.push(L("You already keep books in a system, so there is history to migrate", "لديك دفاتر في نظام بالفعل، فهناك تاريخ يمكن نقله"));
    if (dr.has("Growing fast")) S.push(L("Demand is there: you are growing", "الطلب موجود: أنت تنمو"));
    S.push(L(`You chose ${apps.size} connected areas, not one isolated tool`, `اخترت ${apps.size} مجالات مترابطة لا أداة معزولة`));
    if (dr.has("Cash is tight")) W.push(L("Cash is tight", "السيولة ضيقة")); if (dr.has("No single view of the numbers")) W.push(L("No single view of the numbers", "لا رؤية موحدة للأرقام"));
    if (dr.has("Too much manual work")) W.push(L("Too much manual work", "عمل يدوي كثير")); if (dr.has("Stock problems")) W.push(L("Stock problems", "مشاكل في المخزون"));
    if (/Spread|disconnected|Nothing/.test(sys)) W.push(L("Numbers live in disconnected tools", "الأرقام موزعة على أدوات منفصلة"));
    O.push(L("A clean start: set the rules before the habits", "بداية نظيفة: ضع القواعد قبل العادات"));
    if (dr.has("E-invoicing deadline")) O.push(L("E-invoicing forces clean customer data, use it", "الفوترة الإلكترونية تفرض بيانات عملاء نظيفة، استفد منها"));
    if (dr.has("Investor or bank reporting")) O.push(L("Bank-ready reporting improves your financing terms", "تقارير جاهزة للبنك تحسّن شروط تمويلك"));
    if (ind.f[0] >= 4) T.push(L(`Rivalry in ${indName.toLowerCase()} is high`, `المنافسة في ${indName} عالية`)); if (ind.f[1] >= 4) T.push(L("Big customers can squeeze price and credit", "كبار العملاء يستطيعون الضغط على السعر والائتمان"));
    if (dr.has("E-invoicing deadline")) T.push(L("A tax deadline that will not move", "موعد ضريبي لن يتغير"));
    const q = (arr, cls, t) => `<div class="sw ${cls}"><h5>${t}</h5><ul>${arr.map(x => `<li>${x}</li>`).join("") || `<li class="none">${L("Nothing yet", "لا شيء بعد")}</li>`}</ul></div>`;
    P.unshift({ span: 2, id: "swot-pestle", tool: "SWOT", areas: [], head: L(`${esc(p.company)} today, from what you told me.`, `${esc(p.company)} اليوم، مما أخبرتني به.`),
      viz: `<div class="swot">${q(S, "s", L("Strengths", "نقاط القوة"))}${q(W, "w", L("Weaknesses", "نقاط الضعف"))}${q(O, "o", L("Opportunities", "الفرص"))}${q(T, "t", L("Threats", "التهديدات"))}</div>`,
      adv: [L("Your weaknesses are the scope of the first phase. Everything else waits.", "نقاط ضعفك هي نطاق المرحلة الأولى. كل ما عداها ينتظر.")] }); }
  const chipN = k => ({ sales: L("Sales", "المبيعات"), accounting: L("Accounting", "المحاسبة"), inventory: L("Inventory", "المخزون"), crm: "CRM", hr: L("HR", "الموارد البشرية"), projects: L("Projects", "المشاريع") })[k];
  return `<section class="biz" id="biz">
    <div class="ex-head"><p class="lens"><span class="ln">B</span><span class="lm">${L("Business advice", "النصيحة الإدارية")}</span><span class="lw">${L("Frameworks from my case room, run on what you told me. Your files will sharpen every number.", "أدوات من غرفة الحالات، مطبّقة على ما أخبرتني به. ملفاتك ستدقق كل رقم.")}</span></p>
      <h3 class="bz-h">${L("What I'd tell you as your consultant, before a single file.", "ما سأقوله لك كمستشارك، قبل أي ملف.")}</h3></div>
    <div class="bz-grid">${P.map((x, i) => `<article class="bz ${x.span === 2 ? "wide" : ""}" style="--i:${i}">
      <header><div class="bz-areas">${x.areas.length ? x.areas.map(k => `<span class="bz-area">${chipN(k)}</span>`).join("<i>+</i>") : `<span class="bz-area all">${L("The whole business", "العمل ككل")}</span>`}</div><a class="bz-tool" href="${TOOL(x.id)}" target="_blank" rel="noopener">${x.tool}<em>${L("Open in the theater", "افتحه في المسرح")} ↗</em></a></header>
      <h4>${x.head}</h4><div class="bz-viz">${x.viz}</div>
      <div class="bz-adv"><span>${L("My advice", "نصيحتي")}</span>${x.adv.map(a => `<p>${a}</p>`).join("")}</div></article>`).join("")}</div>
  </section>`;
}
