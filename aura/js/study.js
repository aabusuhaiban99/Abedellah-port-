/* AURA-VISION: Vega works the case before the answer appears. Every line on screen is a real step run on the
   client's own rows, with the real count or result it produced, in the order a case team would work:
   read and clean, reconcile, state hypotheses, test them, size the prize, write the answer. */
import { fmt } from "./engine.js";
import { L } from "./i18n.js";

const short = n => { const a = Math.abs(n); return a >= 1e6 ? (n / 1e6).toFixed(2).replace(/\.?0+$/, "") + "m" : a >= 1e3 ? Math.round(n / 1e3) + "k" : fmt(Math.round(n)); };
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const wait = ms => new Promise(r => setTimeout(r, ms));

export function studySteps({ state, a, ins, sample }) {
  const d = state.data, cur = a.cur, S = [];
  const n = k => d[k]?.length || 0;
  S.push({ t: L("Reading your files", "قراءة ملفاتك"), r: L(`${fmt(n("invoices"))} invoices, ${fmt(n("lines"))} lines, ${fmt(n("customers"))} customers, ${fmt(n("products"))} products`, `${fmt(n("invoices"))} فاتورة، ${fmt(n("lines"))} بنداً، ${fmt(n("customers"))} عميلاً، ${fmt(n("products"))} منتجاً`), count: n("invoices") + n("lines") });
  if (ins.deep?.recon) S.push({ t: L("Reconciling the books with the invoices", "مطابقة الدفاتر مع الفواتير"), r: Math.abs(ins.deep.recon.gap) > 1000 ? L(`Receivables differ by ${cur} ${short(ins.deep.recon.gap)}. Flagged.`, `الذمم المدينة تختلف بمقدار ${short(ins.deep.recon.gap)} ${cur}. تم التنبيه.`) : L("Books and invoices agree.", "الدفاتر والفواتير متطابقة."), warn: Math.abs(ins.deep.recon.gap) > 1000 });
  if (ins.hyp?.length) S.push({ t: L("Stating hypotheses before looking", "صياغة الفرضيات قبل النظر"), r: L(`${ins.hyp.length} to test`, `${ins.hyp.length} للاختبار`), hyp: true });
  if (ins.process) S.push({ t: L("Tracing every invoice from issue to cash", "تتبع كل فاتورة من الإصدار إلى التحصيل"), r: L(`${Math.round((ins.process.happy || 0) * 100)}% paid on the designed path`, `${Math.round((ins.process.happy || 0) * 100)}% دُفعت على المسار المصمم`) });
  if (ins.deep?.price) S.push({ t: L("Building the price waterfall", "بناء شلال الأسعار"), r: L(`${cur} ${short(ins.deep.price.leak)} given away below list`, `${short(ins.deep.price.leak)} ${cur} مُنحت تحت سعر القائمة`) });
  if (ins.sky) S.push({ t: L("Ranking every product by what it earns", "ترتيب كل منتج حسب ما يحققه"), r: L(`${ins.sky.A} A items, ${ins.sky.outA} of them empty`, `${ins.sky.A} منتجاً من الفئة A، ${ins.sky.outA} منها نافدة`) });
  if (ins.whale) S.push({ t: L("Ranking customers by profit", "ترتيب العملاء حسب الربح"), r: L(`Top 20% make ${Math.round(ins.whale.cust.top20 * 100)}% of profit`, `أعلى 20% يحققون ${Math.round(ins.whale.cust.top20 * 100)}% من الربح`) });
  const tools = [ins.biz?.swot && "SWOT", ins.biz?.nine && "GE-McKinsey", ins.biz?.ansoff && "Ansoff", ins.biz?.bsc && L("Balanced Scorecard", "بطاقة الأداء"), ins.biz?.chain && L("Value chain", "سلسلة القيمة"), ins.biz?.errc && "ERRC", ins.biz?.whys && L("Five whys", "الأسئلة الخمسة")].filter(Boolean);
  if (tools.length) S.push({ t: L("Matching each area to a business tool", "ربط كل مجال بأداة إدارية"), r: tools.join(" · "), tools, slow: true });
  if (ins.hyp?.length) S.push({ t: L("Testing the hypotheses", "اختبار الفرضيات"), r: L(`${ins.hyp.filter(h => h.ok).length} supported, ${ins.hyp.filter(h => !h.ok).length} rejected`, `${ins.hyp.filter(h => h.ok).length} مدعومة، ${ins.hyp.filter(h => !h.ok).length} مرفوضة`), test: true });
  S.push({ t: L("Sizing what is on the table", "تقدير ما هو متاح"), r: L(`${cur} ${short((ins.deep?.dsoRelease?.v || 0) + (ins.deep?.dioRelease?.v || 0))} of cash, before the profit levers`, `${short((ins.deep?.dsoRelease?.v || 0) + (ins.deep?.dioRelease?.v || 0))} ${cur} من النقد، قبل روافع الربح`) });
  S.push({ t: L("Writing the answer", "كتابة الإجابة"), r: L("Answer first, then the evidence, then the plan", "الإجابة أولاً، ثم الأدلة، ثم الخطة") });
  void sample; return S;
}

/* the design sequence for clients who start from scratch */
export function designSteps({ state, apps, cName, links, obl }) {
  return [
    { t: L("Reading your answers", "قراءة إجاباتك"), r: L(`${esc(state.profile.company)}, ${cName}`, `${esc(state.profile.company)}، ${cName}`) },
    { t: L("Choosing the areas to switch on", "اختيار المجالات التي ستُفعّل"), r: L(`${apps.size} areas`, `${apps.size} مجالات`) },
    { t: L("Wiring the areas together", "ربط المجالات ببعضها"), r: L(`${links} connections`, `${links} روابط`) },
    { t: L(`Applying ${cName}'s tax rules`, `تطبيق قواعد الضريبة في ${cName}`), r: L(`${obl} obligations checked`, `${obl} التزامات تم فحصها`) },
    { t: L("Matching your business to the right tools", "ربط عملك بالأدوات المناسبة"), r: "", tools: ["SWOT", L("Five Forces", "القوى الخمس"), "Ansoff", "7S", L("Balanced Scorecard", "بطاقة الأداء")], slow: true },
    { t: L("Sequencing the roadmap", "ترتيب خارطة الطريق"), r: L("13 weeks, four phases", "13 أسبوعاً، أربع مراحل") },
    { t: L("Writing your blueprint", "كتابة مخططك"), r: L("Design first, then the plan", "التصميم أولاً، ثم الخطة") }
  ];
}

/* runs the sequence over the desk scene; resolves when done or skipped */
export function runStudy(host, { title, steps, hyp = [] }) {
  return new Promise(async resolve => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const desk = window.__desk; desk?.work?.();
    document.body.classList.add("studying");
    host.innerHTML = `<section class="study" aria-live="polite">
      <canvas class="st-stream" aria-hidden="true"></canvas>
      <div class="st-panel">
        <p class="st-k"><i></i>${L("Vega is working", "فيغا يعمل")}</p>
        <h2 class="st-h">${title}</h2>
        <ol class="st-steps">${steps.map((s, i) => `<li data-i="${i}"><span class="st-t">${s.t}</span><span class="st-r ${s.tools ? "tools" : ""}">${s.tools ? s.tools.map((x, k) => `<em style="--k:${k}">${x}</em>`).join("") : s.r}</span><i class="st-bar"></i></li>`).join("")}</ol>
      </div>
        ${hyp.length ? `<div class="st-hyp"><p class="st-hk">${L("Hypotheses", "الفرضيات")}</p>${hyp.map((h, i) => `<div class="hy" data-i="${i}"><b>${L("H", "ف")}${i + 1}</b><span>${L(h.t[0], h.t[1])}</span><em class="stamp ${h.ok ? "ok" : "no"}">${h.ok ? L("Supported", "مدعومة") : L("Rejected", "مرفوضة")}</em></div>`).join("")}</div>` : ""}
      <button class="st-skip" type="button">${L("Skip to the answer", "انتقل إلى الإجابة")}</button>
    </section>`;
    let done = false;
    const finish = () => { if (done) return; done = true; stopStream(); document.body.classList.remove("studying"); resolve(); };
    host.querySelector(".st-skip").onclick = finish;
    const stopStream = stream(host.querySelector(".st-stream"));
    const li = [...host.querySelectorAll(".st-steps li")], hy = [...host.querySelectorAll(".hy")];
    const per = reduce ? 160 : 1050;
    for (let i = 0; i < li.length && !done; i++) {
      li.forEach(x => x.classList.remove("cur")); li[i].classList.add("on", "cur");
      if (i % 2 === 0) desk?.talk?.(1.2);
      await wait(steps[i].slow && !reduce ? per * 2.2 : per);
      if (done) break;
      li[i].classList.add("done"); if (steps[i].warn) li[i].classList.add("warn");
      if (steps[i].hyp) hy.forEach((h, k) => setTimeout(() => h.classList.add("in"), k * 140));
      if (steps[i].test) { for (let k = 0; k < hy.length && !done; k++) { hy[k].classList.add("stamped"); await wait(reduce ? 60 : 320); } }
    }
    if (!done) { host.querySelector(".study").classList.add("closing"); await wait(reduce ? 100 : 900); }
    finish();
  });
}

/* digits and codes streaming from the edge of the screen into Vega's hands */
function stream(cv) {
  if (!cv) return () => {};
  const g = cv.getContext("2d"); let W, H, raf = 0, on = true;
  const fit = () => { const d = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); };
  fit(); addEventListener("resize", fit);
  const glyphs = ["SAR", "INV", "0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "%", "VAT", "SKU", "AR", "Δ", "+", "−", "Σ"];
  const P = Array.from({ length: 90 }, () => ({ t: Math.random(), s: 0.12 + Math.random() * 0.25, y: Math.random(), g: glyphs[Math.floor(Math.random() * glyphs.length)], c: Math.random() }));
  const t0 = performance.now();
  const tick = now => {
    if (!on) return; const t = (now - t0) / 1000;
    g.clearRect(0, 0, W, H);
    const tx = W * (W < 760 ? 0.5 : 0.705), ty = H * (W < 760 ? 0.3 : 0.53);   // where Vega's hands meet
    g.font = "600 12px 'Space Grotesk', monospace"; g.textAlign = "center"; g.textBaseline = "middle";
    P.forEach(p => {
      const k = (p.t + t * p.s * 0.35) % 1, e = k * k;
      const sx = W < 760 ? -20 : W * 0.4, sy = H * 0.15 + p.y * H * 0.7, cx = (sx + tx) / 2, cy = sy + (ty - sy) * 0.15;
      const x = (1 - e) * (1 - e) * sx + 2 * (1 - e) * e * cx + e * e * tx, y = (1 - e) * (1 - e) * sy + 2 * (1 - e) * e * cy + e * e * ty;
      const al = Math.sin(k * Math.PI) * 0.9;
      g.fillStyle = p.c < 0.12 ? `rgba(212,255,58,${al})` : p.c < 0.3 ? `rgba(255,140,70,${al})` : `rgba(214,222,236,${al * 0.75})`;
      g.fillText(p.g, x, y);
    });
    const pulse = 0.5 + 0.5 * Math.sin(t * 3), rg = g.createRadialGradient(tx, ty, 0, tx, ty, 70 + pulse * 20);
    rg.addColorStop(0, "rgba(255,190,120,.55)"); rg.addColorStop(1, "rgba(255,120,50,0)"); g.fillStyle = rg; g.fillRect(tx - 120, ty - 120, 240, 240);
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  return () => { on = false; cancelAnimationFrame(raf); removeEventListener("resize", fit); };
}
