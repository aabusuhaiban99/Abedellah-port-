/* English and Arabic. L(en, ar) picks the current language; tr([en, ar]) does the same for stored pairs.
   Numbers stay in Western digits, as most Gulf business documents use them. */
let current = "en";
try { current = localStorage.getItem("auraLang") || (navigator.language || "").startsWith("ar") && "ar" || "en"; } catch {}

export const lang = () => current;
export const L = (en, ar) => (current === "ar" && ar ? ar : en);
export const tr = p => (Array.isArray(p) ? L(p[0], p[1]) : p);

const listeners = new Set();
export function onLang(fn) { listeners.add(fn); }
export function setLang(x) {
  current = x === "ar" ? "ar" : "en";
  try { localStorage.setItem("auraLang", current); } catch {}
  apply();
  listeners.forEach(fn => fn(current));
}

/* static text in index.html carries data-i18n="key" */
const STATIC = {
  markSub: ["Advisory ERP, by Abedellah Abusuhaiban", "نظام ERP استشاري، من عبدالله أبو صهيبان"],
  back: ["Back to the Lab", "العودة إلى المختبر"],
  vegaWho: ["Vega", "فيغا"],
  heroTitle: ["Read your business<br>like a consultant would.", "اقرأ عملك<br>كما يقرؤه المستشار."],
  heroSub: ["Choose the areas you run. Bring your data or start from scratch. Get the answer, the evidence behind it and a plan you can act on Monday.",
    "اختر المجالات التي تديرها. أحضر بياناتك أو ابدأ من الصفر. واحصل على الإجابة، والدليل عليها، وخطة تبدأ بتنفيذها يوم الأحد."],
  start: ["Start the diagnosis", "ابدأ التشخيص"],
  demo: ["Try a sample company", "جرّب شركة نموذجية"],
  trust: ["Your files are checked in your browser. Only anonymous summaries reach the AI, and only when you say so.",
    "تُفحص ملفاتك داخل متصفحك. لا يصل إلى الذكاء الاصطناعي إلا ملخص مجهول الهوية، وبموافقتك فقط."],
  r1: ["Profile", "الملف"], r1s: ["Who you are, where you operate", "من أنت وأين تعمل"],
  r2: ["Apps", "المجالات"], r2s: ["The areas to read", "ما سنقرؤه"],
  r3: ["Data", "البيانات"], r3s: ["Templates, checks, fixes", "قوالب وفحص وتصحيح"],
  r4: ["Answer", "الإجابة"], r4s: ["Dashboard, flow, plan", "لوحة ومسار وخطة"],
  working: ["I'm putting the finishing touches on your workspace.", "أضع اللمسات الأخيرة على مساحة عملك."],
  hello: ["Welcome. I read businesses for a living. Tell me where you operate and which areas you run, and I'll do the rest.",
    "أهلاً بك. عملي أن أقرأ الشركات. أخبرني أين تعمل وما المجالات التي تديرها، وأترك الباقي عليّ."],
  langBtn: ["العربية", "English"]
};
export const S = k => tr(STATIC[k]);

export function apply() {
  const h = document.documentElement;
  h.lang = current; h.dir = current === "ar" ? "rtl" : "ltr";
  document.querySelectorAll("[data-i18n]").forEach(el => { const v = STATIC[el.dataset.i18n]; if (v) el.innerHTML = tr(v); });
  const b = document.querySelector(".lang"); if (b) { b.textContent = S("langBtn"); b.lang = current === "ar" ? "en" : "ar"; }
}
