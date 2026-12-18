/* AURA-VISION: the answer. Answer first, then the money flow, then one chapter per finding with the tool
   that solves it, then a simulator, the 90-day plan and the next step. Every number comes from engine.js. */
import { analyze, simulate, fmt, SCHEMAS, dsTitle } from "./engine.js";
import { APPS, COUNTRIES, LINKS, appName, countryName, obligations } from "./model.js";
import { L, lang } from "./i18n.js";
import { SCRATCH } from "./app.js?v=11";
import { CONFIG } from "./config.js";
import { warRoom, blueprintHTML, wireBlueprint, chooserHTML, wireChooser, solutionsHTML, bizScratchHTML } from "./warroom.js?v=11";
import { insights } from "./insight.js?v=11";
import { runStudy, studySteps, designSteps } from "./study.js?v=11";
import { makeDemo } from "../data/demo.js?v=11";

const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const short = n => { const a = Math.abs(n); return a >= 1e6 ? (n / 1e6).toFixed(a >= 1e7 ? 1 : 2).replace(/\.?0+$/, "") + "m" : a >= 1e3 ? Math.round(n / 1e3) + "k" : fmt(n); };
const round = n => Math.abs(n) >= 1e4 ? Math.round(n / 1e3) * 1e3 : Math.round(n);
const OWNER = () => ({ cash: L("Finance", "المالية"), outs: L("Purchasing", "المشتريات"), dead: L("Sales and purchasing", "المبيعات والمشتريات"), margin: L("Sales", "المبيعات"), zatca: L("Finance and IT", "المالية وتقنية المعلومات") });

export async function renderAnswer(v, state, go) {
  const STILL = new URLSearchParams(location.search).get("still");
  const scratch = state.path === "scratch";
  const country = state.profile.country, cName = countryName(country);
  let a = scratch ? null : analyze({ ...state.data, asOf: state.asOf }, state.apps, country);
  const thin = !scratch && !a.findings.length;

  // the sample company, used only when the client asks to see it
  const sampleCtx = () => {
    const d = makeDemo(), apps = new Set(["sales", "accounting", "inventory"]), sa = analyze(d, apps, "SA");
    return { sa, sState: { ...state, data: d, apps, profile: { ...state.profile, company: "Al Noor Trading" } } };
  };

  if (scratch || thin) {
    const o = { apps: state.apps, APPS, LINKS, appName, cName, obl: obligations(country, state.profile.revenue), reason: thin ? "thin" : "scratch", go,
      decisionsHTML: scratch ? decisionsHTML(state) : "" };
    if (!STILL || STILL === "study") await runStudy(v, { title: L(`Designing the system for ${esc(state.profile.company)}`, `تصميم نظام ${esc(state.profile.company)}`),
      steps: designSteps({ state, apps: state.apps, cName, links: LINKS.filter(([p, q]) => state.apps.has(p) && state.apps.has(q)).length, obl: o.obl.length }) });
    const sc = sampleCtx(), money = n => `${sc.sa.cur} ${fmt(round(n))}`;
    const deadline = o.obl.some(x => x.deadline);
    const bp = blueprintHTML(state, o), cut = bp.indexOf("</header>") + "</header>".length;
    v.innerHTML = `<article class="wr" id="ans">${bp.slice(0, cut)}${bizScratchHTML(state, cName)}${bp.slice(cut)}
      ${chooserHTML([
        { k: "sample", icon: "◎", t: L("See the analysis I'd run for you", "شاهد التحليل الذي سأجريه لك"), p: L("Every view, on a sample distributor, so you know what your own data will show.", "كل الزوايا، على موزع نموذجي، لتعرف ما ستُظهره بياناتك.") },
        { k: "solutions", icon: "◆", t: L("What I can do for you", "ما يمكنني فعله لك"), p: L("The engagements that build this blueprint, with time and target.", "الأعمال التي تبني هذا المخطط، بالمدة والهدف.") },
        { k: "pace", icon: "↻", t: L("Remind me when my data is ready", "ذكّرني حين تجهز بياناتي"), p: L("A weekly nudge to bring your files, by email, Telegram or WhatsApp.", "تذكير أسبوعي لإحضار ملفاتك، بالبريد أو تيليجرام أو واتساب.") }])}
      <div class="reveal" id="rv-sample" hidden></div>
      <div class="reveal" id="rv-solutions" hidden>${solutionsHTML(state, { einv: deadline }, { compliance: {} }, n => n, state.apps)}</div>
      <div class="reveal" id="rv-pace" hidden>${paceBlock(state, sc.sa, money)}</div>
      ${nextBlock(state)}</article>`;
    document.body.classList.add("in-war");
    wireBlueprint(v, state, o);
    v.querySelectorAll(".bz").forEach(p => { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { p.classList.add("in"); io.disconnect(); } }), { threshold: 0.15 }); STILL ? p.classList.add("in") : io.observe(p); });
    const open = id => { const r = v.querySelector("#rv-" + id); v.querySelectorAll(".reveal").forEach(x => { if (x !== r) x.hidden = true; }); r.hidden = false;
      if (id === "sample" && !r.dataset.done) { r.dataset.done = 1; r.innerHTML = `<div class="bp-divide"><span>${L("Sample company", "شركة نموذجية")}</span><h3>${L("This is what your data will show.", "هذا ما ستُظهره بياناتك.")}</h3><p>${L("Al Noor Trading, a distributor in Riyadh. Same methods; your numbers once your files are in.", "شركة النور التجارية، موزع في الرياض. الأساليب نفسها؛ وأرقامك حين تصل ملفاتك.")}</p></div><div id="sampleHost"></div>`;
        const host = r.querySelector("#sampleHost"), F = sc.sa.findings;
        warRoom(host, sc.sState, sc.sa, F, { money, asOf: asOfText(sc.sa), appNames: [...sc.sState.apps].map(appName), country: "SA", cName: countryName("SA"), sinceBar: "", kpiStrip: kpiStrip(sc.sa), paceHTML: "", nextHTML: "", methodHTML: methodText(state, asOfText(sc.sa), true), sample: true, embedded: true });
        wireEvidence(host, F); }
      requestAnimationFrame(() => { r.classList.add("in"); r.querySelectorAll("section").forEach(x => x.classList.add("in")); r.scrollIntoView({ behavior: "smooth", block: "start" }); }); };
    wireChooser(v, { sample: () => open("sample"), solutions: () => open("solutions"), pace: () => open("pace") });
    wirePace(v, state, sc.sa);
    return;
  }

  const cur = a.cur, money = n => `${cur} ${fmt(round(n))}`, F = a.findings, asOf = asOfText(a);
  const ins = insights({ ...state.data, asOf: a.asOf }, state.apps, country, a);
  if (!STILL || STILL === "study") await runStudy(v, { title: L(`Reading ${esc(state.profile.company)}`, `قراءة ${esc(state.profile.company)}`), steps: studySteps({ state, a, ins }), hyp: ins.hyp });
  warRoom(v, state, a, F, { money, asOf, appNames: [...state.apps].map(appName), country, cName, sinceBar: sinceLast(state, a, money), kpiStrip: kpiStrip(a), paceHTML: paceBlock(state, a, money), nextHTML: nextBlock(state), methodHTML: methodText(state, asOf, state.demo) });
  wireEvidence(v, F);
  v.querySelector("#pdf").onclick = () => window.print();
  v.querySelector("#restart").onclick = () => location.reload();
  v.querySelector("#mail").onclick = () => mailForm(v, a, state);
  wirePace(v, state, a);
}

function asOfText(a) { return new Date(a.asOf + "T00:00:00Z").toLocaleDateString(L("en-GB", "ar-SA-u-nu-latn-ca-gregory"), { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }); }
function kpiStrip(a) { const cur = a.cur; return `<section class="kpis wr-kpis">${a.kpis.map(k => `<div class="kpi"><span>${k.label}</span><b>${k.money ? `<small>${cur}</small>${short(k.value)}` : k.pct ? `${k.value}<small>%</small>` : fmt(k.value)}</b>${k.sub ? `<em>${esc(k.sub)}</em>` : ""}${k.id === "rev" ? spark(a.series.revenue) : ""}</div>`).join("")}</section>`; }
function nextBlock(state) { return `<section class="block nextblk">
      <div><h3>${L("Want this done with you, not just for you?", "تريد تنفيذ ذلك معك، لا لك فقط؟")}</h3><p>${L("I'm Abedellah, the consultant behind AURA-VISION. Bring this page to a 30-minute call and we'll turn the roadmap into dates.", "أنا عبدالله، المستشار وراء AURA-VISION. أحضر هذه الصفحة إلى مكالمة مدتها 30 دقيقة ونحوّل الخارطة إلى مواعيد.")}</p></div>
      <a class="btn primary" href="mailto:aabusuhaiban@gmail.com?subject=${encodeURIComponent("AURA-VISION report: " + state.profile.company)}">${L("Book a call with Abedellah", "احجز مكالمة مع عبدالله")}</a></section>`; }
function methodText(state, asOf, sample) { return `<p class="fine method">${L(`How this was worked out: every figure is calculated in your browser from the rows you uploaded${sample ? " (here, the sample company)" : ""}. Overdue means past the due date on ${asOf}. Dead stock means no movement for more than 180 days. Discounts compare each line's price with the product's list price. Cash releases assume collections return to your average terms and stock to 30 days of cover. The methods are named after the firms and products known for them; AURA-VISION is not affiliated with any of them. Tax rules are as researched in December 2026; confirm them with your tax adviser.`, `طريقة الحساب: كل رقم محسوب داخل متصفحك من الصفوف التي رفعتها${sample ? " (هنا، الشركة النموذجية)" : ""}. المتأخر يعني تجاوز موعد الاستحقاق في ${asOf}. المخزون الراكد يعني عدم الحركة لأكثر من 180 يوماً. الخصومات تقارن سعر كل بند بسعر القائمة للمنتج. تحرير النقد يفترض عودة التحصيل إلى متوسط شروطك والمخزون إلى تغطية 30 يوماً. الأساليب مسماة بأسماء الشركات والمنتجات المعروفة بها، وAURA-VISION غير تابع لأي منها. القواعد الضريبية وفق بحث ديسمبر 2026؛ تأكد منها مع مستشارك الضريبي.`)}</p>`; }
function decisionsHTML(state) { const tr2 = p => L(p[0], p[1]);
  return [...state.apps].map(x => `<div><h4>${appName(x)}</h4><ul>${(SCRATCH[x] || []).map(q => { const picked = (state.scratch || {})[x + ":" + q.k] || [];
    return `<li><span>${tr2(q.t)}</span><b>${picked.length ? picked.map(val => tr2(q.opts.find(o => o.v === val)?.t || [val, val])).join(L(", ", "، ")) : L("To decide in the workshop", "يُحدد في الورشة")}</b></li>`; }).join("")}</ul></div>`).join(""); }
function wireEvidence(v, F) {
  const dlg = v.querySelector("#rows"); if (!dlg) return;
  v.querySelectorAll("[data-rows]").forEach(b => b.onclick = () => {
    const f = F.find(x => x.id === b.dataset.rows); if (!f) return; const e = f.evidence;
    v.querySelector("#rowsBody").innerHTML = `<h3>${esc(f.title)}</h3><p class="muted">${L(`${e.rows.length} rows from your files. This is the working behind the number.`, `${e.rows.length} صفاً من ملفاتك. هذه طريقة الوصول إلى الرقم.`)}</p>
      <div class="tbl"><table><thead><tr>${e.cols.map(c => `<th>${c}</th>`).join("")}</tr></thead><tbody>${e.rows.map(r => `<tr>${r.map(x => `<td>${esc(x)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
    dlg.showModal();
  });
}

function chapter(f, i, a, money) {
  const tags = f.apps.map(appName).filter(Boolean);
  return `<section class="chapter" id="f-${f.id}">
    <div class="ch-num">${i + 1}</div>
    <div class="ch-main">
      <div class="ch-tags">${tags.map(t => `<span>${t}</span>`).join(`<i>+</i>`)}</div>
      <h3>${esc(f.title)}</h3>
      <p>${esc(f.body)}</p>
      <div class="ch-viz">${viz(f, a)}</div>
      <button class="linkish" data-rows="${f.id}" type="button">${L(`Show the ${f.evidence.rows.length} rows behind this`, `اعرض الصفوف الـ ${f.evidence.rows.length} وراء هذا الرقم`)}</button>
    </div>
    <aside class="ch-side">
      <div class="impact"><span>${f.stakeLabel || L("At stake", "المبلغ المعرّض")}</span><b>${money(f.stake ?? f.impact)}</b>${f.deadline ? `<em>${L("Deadline", "الموعد النهائي")} ${new Date(f.deadline).toLocaleDateString(L("en-GB", "ar-SA-u-nu-latn-ca-gregory"), { day: "numeric", month: "short", year: "numeric" })}</em>` : ""}</div>
      <a class="tool" href="../theater.html#${f.screen}"><span>${L("Solved with", "الحل عبر")}</span><b>${f.tool}</b><p>${f.tool_why}</p><em>${L("Open it in the theater", "افتحه في المسرح")}</em></a>
      <h4>${L("What to do", "ما يجب فعله")}</h4><ol class="do">${f.actions.map(x => `<li>${esc(x)}</li>`).join("")}</ol>
    </aside>
  </section>`;
}

/* ---------- charts, drawn by hand in SVG so they match the theme ---------- */
function viz(f, a) {
  if (f.id === "cash") {
    const B = a.ar.buckets, max = Math.max(...B.map(b => b.amount)), W = 560, H = 230;
    const bars = B.map((b, i) => { const h = (b.amount / max) * (H - 50), x = 20 + i * 108; const late = i > 0;
      return `<g><rect x="${x}" y="${H - 28 - h}" width="76" height="${h}" rx="4" class="${late ? (i > 2 ? "bar crit" : "bar hot") : "bar dim"}"/><text x="${x + 38}" y="${H - 34 - h}" class="v">${short(b.amount)}</text><text x="${x + 38}" y="${H - 8}" class="l">${b.label}</text></g>`; }).join("");
    const od = a.ar.odRanked.slice(0, 5), omax = od[0]?.amount || 1;
    return `<div class="viz2 stack2"><figure><figcaption>${L("Owed to you, by days late", "المستحق لك حسب أيام التأخير")}</figcaption><svg viewBox="0 0 ${W} ${H}">${bars}</svg></figure>
      <figure><figcaption>${L("Largest overdue accounts", "أكبر الحسابات المتأخرة")}</figcaption><ul class="hbars">${od.map(o => `<li><span>${esc(o.name)}</span><i style="--w:${o.amount / omax}"></i><b>${short(o.amount)}</b></li>`).join("")}</ul></figure></div>`;
  }
  if (f.id === "outs") {
    const o = [...a.stock.outs].sort((x, y) => y.monthly - x.monthly), max = Math.max(...o.map(x => x.monthly));
    return `<figure><figcaption>${L("Best sellers with nothing on the shelf, by monthly sales", "الأكثر مبيعاً وليس منها شيء على الرف، حسب المبيعات الشهرية")}</figcaption><ul class="hbars crit">${o.map(x => `<li><span>#${x.rank} ${esc(x.name)}</span><i style="--w:${x.monthly / max}"></i><b>${short(x.monthly)}${L("/mo", "/شهر")}</b></li>`).join("")}</ul></figure>`;
  }
  if (f.id === "dead") {
    const cats = a.series.stockByCat.slice(0, 8), max = cats[0]?.[1].value || 1;
    return `<figure><figcaption>${L("Stock at cost by category. The red part has not moved in six months.", "المخزون بالتكلفة حسب الفئة. الجزء الأحمر لم يتحرك منذ ستة أشهر.")}</figcaption><ul class="stack">${cats.map(([n, x]) => `<li><span>${n}</span><i style="--w:${x.value / max}"><s style="--d:${x.value ? x.dead / x.value : 0}"></s></i><b>${short(x.value)}</b></li>`).join("")}</ul></figure>`;
  }
  if (f.id === "margin") {
    return `<div class="mini-tbl"><table><thead><tr><th>${L("Product", "المنتج")}</th><th>${L("Cost", "التكلفة")}</th><th>${L("Price", "السعر")}</th><th>${L("Gap", "الفرق")}</th></tr></thead><tbody>${a.belowCost.items.map(p => `<tr><td>${p.sku} ${esc(p.name)}</td><td>${fmt(p.cost, 2)}</td><td>${fmt(p.price, 2)}</td><td class="neg">${fmt(p.price - p.cost, 2)}</td></tr>`).join("")}</tbody></table></div>`;
  }
  if (f.id === "zatca") {
    const d = Math.max(0, Math.round((new Date(f.deadline) - new Date()) / 864e5));
    return `<div class="zat"><div><b>${d}</b><span>${L("days to the FATOORA integration date", "يوماً حتى موعد الربط مع فاتورة")}</span></div><div><b>${a.compliance.customers}</b><span>${L("customers to fix", "عملاء للتصحيح")}</span></div><div><b>${fmt(a.compliance.invoices)}</b><span>${L("invoices affected", "فاتورة متأثرة")}</span></div></div>`;
  }
  return "";
}

function spark(series) {
  if (!series?.length) return "";
  const vals = series.map(x => x[1]), max = Math.max(...vals), min = Math.min(...vals), W = 160, H = 36;
  const pts = vals.map((v, i) => `${(i / (vals.length - 1)) * W},${H - 4 - ((v - min) / (max - min || 1)) * (H - 8)}`).join(" ");
  return `<svg class="spark" viewBox="0 0 ${W} ${H}" aria-hidden="true"><polyline points="${pts}"/></svg>`;
}

function sankey(a, cur) {
  const f = a.flow, W = 1000, pct = x => x / f.billed;
  const segs = [["paid", L("Paid", "مدفوع"), f.paid], ["notdue", L("Not due yet", "لم يستحق بعد"), f.notDue], ["overdue", L("Overdue", "متأخر"), f.overdue]];
  let x = 0; const top = segs.map(([k, l, v]) => { const w = pct(v) * W; const r = { k, l, v, x, w }; x += w; return r; });
  const od = top[2];
  const parts = [...[...f.top5].sort((p, q) => q.amount - p.amount).filter(t => t.amount > 0).map(t => ["top", t.name, t.amount]), ["rest", L("Everyone else", "بقية العملاء"), f.overdueRest]];
  let x2 = 0; const low = parts.map(([k, l, v]) => { const w = v / f.overdue * W; const r = { k, l, v, x: x2, w }; x2 += w; return r; });
  const y1 = 64, h1 = 30, y2 = 210, h2 = 64, rtl = lang() === "ar";
  const cap = (y, t) => `<text x="${rtl ? W : 0}" y="${y}" class="zc-cap" ${rtl ? 'direction="rtl" text-anchor="start"' : ""}>${t}</text>`;
  return `<div class="zoomchart">
    <div class="zc-legend">${top.map(t => `<span class="${t.k}"><i></i>${t.l}<b>${cur} ${short(t.v)}</b><em>${Math.round(pct(t.v) * 1000) / 10}%</em></span>`).join("")}</div>
    <svg viewBox="0 0 ${W} 300" role="img" aria-label="${L("Billed amounts split into paid, not due and overdue, with overdue split by customer", "المبالغ المفوترة مقسمة إلى مدفوع ولم يستحق ومتأخر، والمتأخر مقسم حسب العميل")}">
      <defs><linearGradient id="zg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2603f" stop-opacity=".55"/><stop offset="1" stop-color="#e2603f" stop-opacity=".08"/></linearGradient></defs>
      ${cap(y1 - 14, L(`Billed in twelve months, ${cur} ${short(f.billed)}`, `المفوتر خلال اثني عشر شهراً: <tspan direction="ltr" unicode-bidi="embed">${cur} ${short(f.billed)}</tspan>`))}
      ${top.map(t => `<rect class="zs ${t.k}" x="${t.x}" y="${y1}" width="${Math.max(t.w - 2, 1)}" height="${h1}" rx="3"/>`).join("")}
      <path d="M${od.x},${y1 + h1} L${od.x + od.w},${y1 + h1} L${W},${y2} L0,${y2} Z" fill="url(#zg)"/>
      ${cap(y2 - 12, L(`The overdue ${cur} ${short(f.overdue)}, by who owes it`, `المتأخر <tspan direction="ltr" unicode-bidi="embed">${cur} ${short(f.overdue)}</tspan> حسب المدين`))}
      ${low.map(t => `<g><rect class="zl ${t.k}" x="${t.x}" y="${y2}" width="${Math.max(t.w - 3, 1)}" height="${h2}" rx="4"/>
        ${t.w > 90 ? `<text x="${t.x + 12}" y="${y2 + 27}" class="zl-n">${esc(t.l)}</text><text x="${t.x + 12}" y="${y2 + 50}" class="zl-v">${cur} ${short(t.v)}</text>` : ""}</g>`).join("")}
    </svg></div>`;
}

function lever(name, label, val, sub) {
  return `<label class="lever"><span>${label}<output>${Math.round(val * 100)}%</output></span><input type="range" name="${name}" min="0" max="100" step="5" value="${Math.round(val * 100)}"><small>${sub}</small></label>`;
}

function path(F, a, money) {
  const now = [a.ar.overdue && L(`${money(a.ar.overdue)} overdue`, `${money(a.ar.overdue)} متأخرة`), a.stock.outs.length && L(`${a.stock.outs.length} best sellers out of stock`, `${a.stock.outs.length} من الأكثر مبيعاً نافدة`), a.stock.deadValue && L(`${money(a.stock.deadValue)} in dead stock`, `${money(a.stock.deadValue)} في مخزون راكد`)].filter(Boolean);
  const steps = [[L("Week 1", "الأسبوع الأول"), F.slice(0, 2).map(f => f.actions[0])], [L("Day 30", "اليوم 30"), F.slice(0, 3).map(f => f.actions[1]).filter(Boolean)], [L("Day 60", "اليوم 60"), F.slice(1, 4).map(f => f.actions[2]).filter(Boolean)]];
  return `<div class="path">
    <div class="p-node now"><span>${L("Today", "اليوم")}</span><ul>${now.map(x => `<li>${x}</li>`).join("")}</ul></div>
    ${steps.map(([h, xs]) => `<div class="p-node"><span>${h}</span><ul>${xs.slice(0, 3).map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>`).join("")}
    <div class="p-node end"><span>${L("Day 90", "اليوم 90")}</span><b id="pathEnd"></b><p>${L("back in the business", "تعود إلى العمل")}</p></div>
  </div>`;
}

/* ---------- the AI write-up: anonymous summary to the n8n workflow ---------- */
export function summaryForAI(a, state) {
  return {
    language: lang(), country: state.profile.country, industry: state.profile.industry, headcount: state.profile.headcount, drivers: state.profile.drivers, apps: [...state.apps],
    currency: a.cur, kpis: a.kpis.map(k => ({ label: k.label, value: Math.round(k.value) })),
    findings: a.findings.map(f => ({ id: f.id, title: f.title.replace(/[A-Z][a-z]+ (Markets|Trading|Stores|Catering|Group|Hotels)/g, "a customer"), impact: Math.round(f.impact), tool: f.tool, actions: f.actions })),
    simulator_default: simulate(a)
  };
}
function mailForm(v, a, state) {
  const dlg = v.querySelector("#rows");
  v.querySelector("#rowsBody").innerHTML = `<h3>${L("Get the full write-up by email", "احصل على التقرير الكامل بالبريد")}</h3>
    <p class="muted">${L("An AI consultant writes it from an anonymous summary: your scores, totals and findings. No customer names, no file contents.", "يكتبه مستشار بالذكاء الاصطناعي من ملخص مجهول الهوية: الدرجات والمجاميع والنتائج. لا أسماء عملاء ولا محتوى ملفات.")}</p>
    <form class="mailf" id="mailf"><label class="f"><span>${L("Your name", "اسمك")}</span><input name="name" required></label><label class="f"><span>${L("Work email", "بريد العمل")}</span><input name="email" type="email" dir="ltr" required></label>
      <label class="consent"><input type="checkbox" name="ok" required> ${L("Send the anonymous summary to generate my write-up", "أوافق على إرسال الملخص المجهول لإعداد تقريري")}</label>
      <button class="btn primary">${L("Send me the write-up", "أرسل لي التقرير")}</button><p class="fine" id="mailMsg"></p></form>`;
  dlg.showModal();
  v.querySelector("#mailf").onsubmit = async e => {
    e.preventDefault(); const fd = new FormData(e.target), msg = v.querySelector("#mailMsg");
    if (!CONFIG.webhook) { msg.textContent = L("The email write-up is being switched on. For now, download the PDF.", "خدمة التقرير بالبريد قيد التفعيل. حمّل نسخة PDF في الوقت الحالي."); return; }
    msg.textContent = L("Sending...", "جارٍ الإرسال...");
    try {
      const r = await fetch(CONFIG.webhook, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ key: CONFIG.key, name: fd.get("name"), email: fd.get("email"), company: state.profile.company, summary: summaryForAI(a, state) }) });
      msg.textContent = r.ok ? L("Done. Check your inbox in a few minutes.", "تم. تفقد بريدك خلال دقائق.") : L("That didn't go through. Try again in a minute.", "لم يتم الإرسال. حاول مرة أخرى بعد دقيقة.");
    } catch { msg.textContent = L("That didn't go through. Try again in a minute.", "لم يتم الإرسال. حاول مرة أخرى بعد دقيقة."); }
  };
}

/* ---------- starting from scratch: a design blueprint instead of a diagnosis ---------- */
function renderBlueprint(v, state, go) {
  document.body.classList.remove("in-war");
  const c = COUNTRIES[state.profile.country]; const apps = [...state.apps];
  const tr2 = p => L(p[0], p[1]);
  const phases = [
    [L("Prepare", "التحضير"), L("Two weeks", "أسبوعان"), [L("Confirm scope and owners", "تأكيد النطاق والمسؤولين"), L("Agree success measures", "الاتفاق على مؤشرات النجاح"), L(`Register for ${c?.einvoicing?.system || "e-invoicing"} where required`, `التسجيل في ${c?.einvoicing?.system || "الفوترة الإلكترونية"} حيث يلزم`)]],
    [L("Explore", "الاستكشاف"), L("Three weeks", "ثلاثة أسابيع"), apps.map(a => L(`${appName(a)}: fit-to-standard workshop`, `${appName(a)}: ورشة مطابقة مع المعيار`))],
    [L("Realize", "التنفيذ"), L("Six to eight weeks", "من ستة إلى ثمانية أسابيع"), [L("Configure, migrate master data with the templates", "الإعداد ونقل البيانات الأساسية بالقوالب"), L("Test end to end with real cases", "اختبار شامل بحالات حقيقية")]],
    [L("Deploy", "الإطلاق"), L("Two weeks", "أسبوعان"), [L("Train by role", "التدريب حسب الدور"), L("Go live and support the first close", "الإطلاق ودعم أول إقفال")]]];
  const answers = a => (SCRATCH[a] || []).map(q => { const picked = (state.scratch || {})[a + ":" + q.k] || [];
    return `<li><span>${tr2(q.t)}</span><b>${picked.length ? picked.map(v => tr2(q.opts.find(o => o.v === v)?.t || [v, v])).join(L(", ", "، ")) : L("To decide in the workshop", "يُحدد في الورشة")}</b></li>`; }).join("");
  v.innerHTML = `<article class="ans"><header class="ans-cover"><p class="ans-meta">${esc(state.profile.company)}${L(", ", "، ")}${countryName(state.profile.country)}. ${L("Designed from scratch.", "تصميم من الصفر.")}</p>
    <h2 class="ans-big">${L(`Your setup, designed in <span>${phases.length} phases</span>.`, `إعدادك، مصمم على <span>${phases.length} مراحل</span>.`)}</h2>
    <ol class="ans-three"><li>${L(`${apps.length} areas, connected from day one so the numbers agree across them.`, `${apps.length} مجالات مترابطة من اليوم الأول لتتطابق الأرقام بينها.`)}</li>
      <li>${c?.tax?.type !== "none" ? L(`${c.tax.type} at ${c.tax.standard}% and ${c.einvoicing?.system || "local invoicing rules"} built in.`, `الضريبة بنسبة ${c.tax.standard}% و${c.einvoicing?.system || "قواعد الفوترة المحلية"} مدمجة.`) : L("Ready for VAT when it arrives.", "جاهز لضريبة القيمة المضافة عند تطبيقها.")}</li>
      <li>${L("Templates ready, so your data comes in clean the first time.", "القوالب جاهزة، لتدخل بياناتك سليمة من المرة الأولى.")}</li></ol>
    <div class="ans-tools"><button class="btn primary" onclick="print()">${L("Download the blueprint as PDF", "حمّل المخطط PDF")}</button><button class="btn ghost" onclick="location.reload()">${L("Start again", "ابدأ من جديد")}</button></div></header>
    <section class="block"><div class="block-head"><span class="kicker">${L("Roadmap", "خارطة الطريق")}</span><h3>${L("Four phases, borrowed from how SAP, Oracle and Microsoft run it", "أربع مراحل، مستوحاة من منهجيات SAP وOracle وMicrosoft")}</h3></div>
      <div class="plan four">${phases.map(([h, d, xs]) => `<div><h4>${h}<small>${d}</small></h4><ul>${xs.map(x => `<li><b>${esc(x)}</b></li>`).join("")}</ul></div>`).join("")}</div></section>
    <section class="block"><div class="block-head"><span class="kicker">${L("Design decisions", "قرارات التصميم")}</span><h3>${L("What you told me, and what it means", "ما أخبرتني به، وما يعنيه")}</h3></div>
      <div class="decisions">${apps.map(a => `<div><h4>${appName(a)}</h4><ul>${answers(a)}</ul></div>`).join("")}</div></section>
    <section class="block nextblk"><div><h3>${L("Want to run the workshops with me?", "تريد إدارة ورش العمل معي؟")}</h3><p>${L("Bring this blueprint to a 30-minute call.", "أحضر هذا المخطط إلى مكالمة مدتها 30 دقيقة.")}</p></div><a class="btn primary" href="mailto:aabusuhaiban@gmail.com?subject=AURA-VISION%20blueprint">${L("Book a call with Abedellah", "احجز مكالمة مع عبدالله")}</a></section></article>`;
}

/* ---------- since last time: every check is kept on this device, so the next one shows what moved ---------- */
function snapKey(state) { return "auraRuns:" + (state.profile.company || "").trim().toLowerCase(); }
function sinceLast(state, a, money) {
  let runs = []; try { runs = JSON.parse(localStorage.getItem(snapKey(state)) || "[]"); } catch {}
  const now = { at: new Date().toISOString(), overdue: a.ar?.overdue || 0, dead: a.stock?.deadValue || 0, outs: a.stock?.outs?.length || 0, health: state.check?.score ?? null, total: simulate(a).total };
  const prev = runs.filter(r => r.at.slice(0, 10) !== now.at.slice(0, 10)).pop();
  try { runs.push(now); localStorage.setItem(snapKey(state), JSON.stringify(runs.slice(-24))); } catch {}
  if (!prev) return `<p class="since"><b>${L("First check saved.", "تم حفظ أول فحص.")}</b> ${L("Come back with next week's files and this bar shows what moved.", "عد بملفات الأسبوع القادم وسيعرض هذا الشريط ما الذي تغيّر.")}</p>`;
  const d = (k, better) => { const x = now[k] - prev[k]; if (!x) return L("no change", "لا تغيير"); const good = better === "down" ? x < 0 : x > 0;
    return `<span class="${good ? "good" : "bad"}">${x > 0 ? "+" : "−"}${k === "health" || k === "outs" ? Math.abs(x) : money(Math.abs(x))}</span>`; };
  const when = new Date(prev.at).toLocaleDateString(L("en-GB", "ar-SA-u-nu-latn-ca-gregory"), { day: "numeric", month: "short" });
  return `<p class="since"><b>${L(`Since ${when}`, `منذ ${when}`)}</b>
    <span>${L("Overdue", "المتأخر")} ${d("overdue", "down")}</span><span>${L("Dead stock", "المخزون الراكد")} ${d("dead", "down")}</span>
    <span>${L("Best sellers out", "الأكثر مبيعاً النافدة")} ${d("outs", "down")}</span>${now.health != null && prev.health != null ? `<span>${L("Data health", "سلامة البيانات")} ${d("health", "up")}</span>` : ""}</p>`;
}

/* ---------- stay on pace: reminders to bring fresh data, by email, Telegram or WhatsApp ---------- */
const CH_ICON = {
  email: `<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>`,
  telegram: `<path d="M21 4L3 11l6 2 2 6 3-4 5 4z"/><path d="M9 13l8-6"/>`,
  whatsapp: `<path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z"/><path d="M9 9c0 3 3 6 6 6l1-1.5-2-1-1 1c-1-.5-2-1.5-2.5-2.5l1-1-1-2z"/>`
};
function paceBlock(state) {
  const p = state.pace || (state.pace = { ch: "email", every: "weekly", day: "sun" });
  const freq = [["weekly", L("Every week", "كل أسبوع")], ["biweekly", L("Every two weeks", "كل أسبوعين")], ["monthly", L("Every month", "كل شهر")]];
  const days = [["sun", L("Sunday", "الأحد")], ["mon", L("Monday", "الاثنين")], ["thu", L("Thursday", "الخميس")]];
  return `<section class="block pace" id="pace">
    <div>
      <span class="kicker">${L("Stay on pace", "ابقَ على الإيقاع")}</span>
      <h3>${L("Your numbers move every week. So should the advice.", "أرقامك تتحرك كل أسبوع، والنصيحة كذلك.")}</h3>
      <p>${L("Pick a channel and a rhythm. I'll remind you to bring fresh files, and each check shows what moved since the last one.", "اختر القناة والإيقاع. سأذكّرك بإحضار ملفات جديدة، وكل فحص يعرض ما تغيّر منذ الفحص السابق.")}</p>
      <ul class="why"><li>${L("A short reminder with the templates link", "تذكير قصير مع رابط القوالب")}</li><li>${L("Your last headline numbers, so you know what to watch", "آخر أرقامك الرئيسية لتعرف ما تراقبه")}</li><li>${L("Stop any time with one reply", "أوقفه متى شئت برد واحد")}</li></ul>
    </div>
    <form id="paceForm" novalidate>
      <span class="lbl">${L("Where", "أين")}</span>
      <div class="chan" role="radiogroup">${[["email", L("Email", "البريد")], ["telegram", "Telegram"], ["whatsapp", "WhatsApp"]].map(([k, n]) => `<button type="button" role="radio" aria-checked="${p.ch === k}" class="${p.ch === k ? "on" : ""}" data-ch="${k}"><svg viewBox="0 0 24 24" aria-hidden="true">${CH_ICON[k]}</svg>${n}</button>`).join("")}</div>
      <span class="lbl">${L("How often", "كم مرة")}</span>
      <div class="freq" data-k="every">${freq.map(([k, n]) => `<button type="button" class="${p.every === k ? "on" : ""}" data-v="${k}">${n}</button>`).join("")}</div>
      <span class="lbl">${L("On", "يوم")}</span>
      <div class="freq" data-k="day">${days.map(([k, n]) => `<button type="button" class="${p.day === k ? "on" : ""}" data-v="${k}">${n}</button>`).join("")}</div>
      <div id="paceContact">${paceContact(p)}</div>
      <label class="consent"><input type="checkbox" id="paceOk"> ${L("Send me check-in reminders. I can stop them any time.", "أرسل لي تذكيرات المتابعة، ويمكنني إيقافها متى شئت.")}</label>
      <button class="btn primary" type="submit">${L("Start my check-ins", "ابدأ المتابعة")}</button>
      <p class="msg" id="paceMsg" aria-live="polite"></p>
    </form>
  </section>`;
}
function paceContact(p) {
  if (p.ch === "email") return `<input type="email" id="paceTo" placeholder="${L("you@company.com", "you@company.com")}" dir="ltr" aria-label="${L("Work email", "بريد العمل")}">`;
  if (p.ch === "whatsapp") return `<input type="tel" id="paceTo" placeholder="+966 5x xxx xxxx" dir="ltr" aria-label="${L("WhatsApp number", "رقم واتساب")}">`;
  return `<p class="fine" style="color:rgba(255,255,255,.8)">${L("You'll open my Telegram bot and press Start. That's it.", "ستفتح بوت تيليجرام الخاص بي وتضغط Start. هذا كل شيء.")}</p>`;
}
function wirePace(v, state, a) {
  const f = v.querySelector("#paceForm"); if (!f) return; const p = state.pace;
  f.querySelectorAll(".chan button").forEach(b => b.onclick = () => { p.ch = b.dataset.ch; f.querySelectorAll(".chan button").forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-checked", x === b); }); f.querySelector("#paceContact").innerHTML = paceContact(p); });
  f.querySelectorAll(".freq").forEach(g => g.onclick = e => { const b = e.target.closest("button"); if (!b) return; p[g.dataset.k] = b.dataset.v; g.querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b)); });
  f.onsubmit = async e => {
    e.preventDefault(); const msg = f.querySelector("#paceMsg");
    if (!f.querySelector("#paceOk").checked) { msg.textContent = L("Tick the box so I'm allowed to message you.", "ضع علامة في المربع حتى يُسمح لي بمراسلتك."); return; }
    const to = f.querySelector("#paceTo")?.value.trim() || "";
    if (p.ch === "email" && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to)) { msg.textContent = L("That email doesn't look right.", "البريد الإلكتروني غير صحيح."); return; }
    if (p.ch === "whatsapp" && !/^\+?[\d\s]{8,16}$/.test(to)) { msg.textContent = L("Use the full number with the country code.", "اكتب الرقم كاملاً مع رمز الدولة."); return; }
    if (p.ch === "whatsapp" && !CONFIG.whatsapp) { msg.textContent = L("WhatsApp check-ins are being switched on. Email or Telegram work today.", "متابعة واتساب قيد التفعيل. البريد وتيليجرام متاحان اليوم."); return; }
    const id = (crypto.randomUUID?.() || String(Date.now())).replace(/-/g, "").slice(0, 16);
    const body = { key: CONFIG.key, id, channel: p.ch, to, every: p.every, day: p.day, lang: lang(), company: state.profile.company, country: state.profile.country,
      last: { overdue: Math.round(a.ar?.overdue || 0), dead: Math.round(a.stock?.deadValue || 0), health: state.check?.score ?? null, cashBack: Math.round(simulate(a).total), currency: a.cur } };
    if (!CONFIG.subscribe) { msg.textContent = L("Check-ins are being switched on. I'll keep your choice for when they are.", "المتابعة قيد التفعيل، وسأحتفظ باختيارك حتى ذلك الحين."); try { localStorage.setItem("auraPace", JSON.stringify({ ...p, to })); } catch {} return; }
    msg.textContent = L("Setting it up...", "جارٍ الإعداد...");
    try {
      const r = await fetch(CONFIG.subscribe, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (!r.ok) throw 0;
      if (p.ch === "telegram" && CONFIG.telegramBot) { msg.textContent = L("Opening Telegram. Press Start in the chat.", "جارٍ فتح تيليجرام. اضغط Start في المحادثة."); open(`https://t.me/${CONFIG.telegramBot}?start=${id}`, "_blank", "noopener"); }
      else msg.textContent = L("Done. Your first reminder arrives on the day you picked.", "تم. سيصلك أول تذكير في اليوم الذي اخترته.");
    } catch { msg.textContent = L("That didn't go through. Try again in a minute.", "لم يتم ذلك. حاول مرة أخرى بعد دقيقة."); }
  };
}
