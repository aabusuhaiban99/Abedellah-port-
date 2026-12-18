/* AURA-VISION shared model: apps, profile options, and the country rules engine. Text comes in [English, Arabic] pairs. */
import { COUNTRIES } from "../data/countries.js";
import { L, tr } from "./i18n.js";
export { COUNTRIES };

export const APPS = [
  { id: "accounting", n: ["Accounting", "المحاسبة"], reads: ["Chart of accounts, trial balance, receivables, payables", "دليل الحسابات، ميزان المراجعة، الذمم المدينة والدائنة"],
    icon: `<path d="M6 4h12v16H6z"/><path d="M9 8h6M9 12h6M9 16h3"/><path d="M15 16l1.5 1.5L19 15"/>` },
  { id: "sales", n: ["Sales", "المبيعات"], reads: ["Customers, invoices, price lists, payment terms", "العملاء، الفواتير، قوائم الأسعار، شروط الدفع"],
    icon: `<path d="M4 18l5-6 4 3 7-8"/><path d="M15 7h5v5"/>` },
  { id: "crm", n: ["CRM", "إدارة العملاء"], reads: ["Leads, opportunities, stages, win rates", "العملاء المحتملون، الفرص، المراحل، نسب الفوز"],
    icon: `<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1.2"/>` },
  { id: "inventory", n: ["Inventory", "المخزون"], reads: ["Products, stock on hand, moves, warehouses", "المنتجات، الكميات المتوفرة، الحركات، المستودعات"],
    icon: `<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/>` },
  { id: "hr", n: ["HR", "الموارد البشرية"], reads: ["Employees, salaries, leave, end-of-service", "الموظفون، الرواتب، الإجازات، نهاية الخدمة"],
    icon: `<circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-3.9 3.1-7 7-7s7 3.1 7 7"/>` },
  { id: "projects", n: ["Projects", "المشاريع"], reads: ["Projects, tasks, timesheets, budgets", "المشاريع، المهام، سجلات الوقت، الميزانيات"],
    icon: `<path d="M4 6h9M7 11h10M10 16h10"/><path d="M4 4v16"/>` }
];
export const appName = id => tr(APPS.find(a => a.id === id)?.n || id);

/* Findings that only exist when two apps are read together. Shown as the threads between cards. */
export const LINKS = [
  ["sales", "accounting", ["Who owes you, and whether revenue turns into cash", "من يدين لك، وهل تتحول المبيعات إلى نقد"]],
  ["sales", "inventory", ["Best sellers against stock-outs and dead stock", "الأكثر مبيعاً مقابل نفاد المخزون والمخزون الراكد"]],
  ["crm", "sales", ["Pipeline promises against what actually sold", "وعود الفرص البيعية مقابل ما بيع فعلاً"]],
  ["hr", "projects", ["True project margin once people cost is in", "الربح الحقيقي للمشروع بعد احتساب تكلفة الفريق"]],
  ["inventory", "accounting", ["Cash tied up in stock, by product", "النقد المحبوس في المخزون، لكل منتج"]],
  ["projects", "accounting", ["Billing gaps between work done and invoiced", "الفجوة بين العمل المنجز وما تمت فوترته"]],
  ["hr", "accounting", ["Payroll as a share of revenue, by month", "الرواتب كنسبة من الإيرادات، شهرياً"]]
];

const opt = (en, ar) => ({ v: en, t: [en, ar] });
export const INDUSTRIES = [opt("Trading and distribution", "التجارة والتوزيع"), opt("Retail", "التجزئة"), opt("Manufacturing", "التصنيع"), opt("Construction and contracting", "المقاولات والإنشاءات"), opt("Professional services", "الخدمات المهنية"), opt("Hospitality and food", "الضيافة والأغذية"), opt("Healthcare", "الرعاية الصحية"), opt("Logistics", "الخدمات اللوجستية"), opt("Technology", "التقنية"), opt("Other", "أخرى")];
export const HEADCOUNT = [opt("1 to 10", "من 1 إلى 10"), opt("11 to 50", "من 11 إلى 50"), opt("51 to 200", "من 51 إلى 200"), opt("201 to 500", "من 201 إلى 500"), opt("Over 500", "أكثر من 500")];
export const SYSTEMS = [opt("Spreadsheets", "جداول بيانات"), opt("Accounting package", "برنامج محاسبي"), opt("Legacy ERP", "نظام ERP قديم"), opt("Several disconnected tools", "عدة أدوات غير مترابطة"), opt("Nothing yet", "لا شيء بعد")];
export const DRIVERS = [opt("Cash is tight", "السيولة ضيقة"), opt("Growing fast", "نمو سريع"), opt("E-invoicing deadline", "موعد الفوترة الإلكترونية"), opt("No single view of the numbers", "لا رؤية موحدة للأرقام"), opt("Stock problems", "مشاكل في المخزون"), opt("Too much manual work", "عمل يدوي كثير"), opt("Investor or bank reporting", "تقارير للمستثمرين أو البنك")];
export const countryName = code => { const c = COUNTRIES[code]; return c ? L(c.name, c.name_ar) : ""; };

const fmt = (n, cur) => `${cur} ${Number(n).toLocaleString("en-US")}`;
const days = d => Math.round((new Date(d) - new Date()) / 864e5);
const when = d => { const n = days(d); return n < 0 ? L(`${-n} days ago`, `قبل ${-n} يوماً`) : L(`in ${n} days`, `بعد ${n} يوماً`); };

/* What this company must do, from country and annual revenue. Every line carries its source. */
export function obligations(code, revenue) {
  const c = COUNTRIES[code]; if (!c) return [];
  const out = []; const cur = c.currency; const r = Number(revenue) || 0;
  const src = c.sources?.[0]; const name = countryName(code);
  if (c.tax.type === "none") out.push({ level: "info", title: L(`No VAT in ${c.name} today`, `لا توجد ضريبة قيمة مضافة في ${name} حالياً`), body: L(c.tax.note || "", ""), src });
  else out.push({ level: "info", title: L(`${c.tax.type} at ${c.tax.standard}%`, `${c.tax.type === "VAT" ? "ضريبة القيمة المضافة" : "الضريبة العامة على المبيعات"} بنسبة ${c.tax.standard}%`), body: c.tax.reduced ? L(`Reduced rates: ${c.tax.reduced.join("%, ")}%.`, `نسب مخفضة: ${c.tax.reduced.join("%، ")}%.`) : "", src });
  if (c.registration && r) {
    const m = c.registration.mandatory_over;
    if (r > m) out.push({ level: "must", title: L("You must be tax registered", "التسجيل الضريبي إلزامي عليك"), body: L(`Revenue above ${fmt(m, cur)} makes registration mandatory.`, `الإيرادات التي تتجاوز ${fmt(m, cur)} تجعل التسجيل إلزامياً.`), src });
    else if (c.registration.voluntary_over && r > c.registration.voluntary_over) out.push({ level: "may", title: L("You may register voluntarily", "يمكنك التسجيل اختيارياً"), body: L(`Between ${fmt(c.registration.voluntary_over, cur)} and ${fmt(m, cur)}.`, `بين ${fmt(c.registration.voluntary_over, cur)} و${fmt(m, cur)}.`), src });
  }
  const e = c.einvoicing || {};
  if (code === "SA") {
    if (r > 187500) out.push({ level: "must", title: L("ZATCA Phase 2 applies to you", "المرحلة الثانية من فاتورة (زاتكا) تنطبق عليك"), body: L(`Taxpayers over SAR 187,500 in any of 2022 to 2025 must integrate with FATOORA by 1 Feb 2027 (${when("2027-02-01")}), once notified.`, `المكلفون الذين تجاوزت إيراداتهم 187,500 ريال في أي سنة من 2022 إلى 2025 عليهم الربط مع منصة فاتورة بحلول 1 فبراير 2027 (${when("2027-02-01")})، بعد إبلاغهم.`), src: c.sources[0], deadline: "2027-02-01" });
    else out.push({ level: "may", title: L("Phase 1 e-invoicing still applies", "المرحلة الأولى من الفوترة الإلكترونية تنطبق عليك"), body: L("Generate and store invoices electronically with the required fields and QR code.", "إصدار الفواتير وحفظها إلكترونياً بالحقول المطلوبة ورمز الاستجابة السريعة."), src });
  } else if (code === "AE") {
    if (r >= 50e6) out.push({ level: "must", title: L("E-invoicing goes live for you on 1 Jan 2027", "تبدأ الفوترة الإلكترونية لديك في 1 يناير 2027"), body: L(`Revenue of AED 50m or more: an Accredited Service Provider was due by 30 Oct 2026. Go-live is ${when("2027-01-01")}.`, `إيرادات 50 مليون درهم أو أكثر: كان يجب تعيين مزود خدمة معتمد بحلول 30 أكتوبر 2026. الإطلاق ${when("2027-01-01")}.`), src: c.sources[0], deadline: "2027-01-01" });
    else out.push({ level: "must", title: L("E-invoicing goes live for you on 1 Jul 2027", "تبدأ الفوترة الإلكترونية لديك في 1 يوليو 2027"), body: L(`Appoint an Accredited Service Provider by 31 Mar 2027 (${when("2027-03-31")}). Applies whether or not you are VAT registered.`, `عيّن مزود خدمة معتمداً بحلول 31 مارس 2027 (${when("2027-03-31")}). ينطبق ذلك سواء كنت مسجلاً في ضريبة القيمة المضافة أم لا.`), src: c.sources[0], deadline: "2027-03-31" });
  } else if (code === "OM") {
    const big = r > 5e6;
    out.push({ level: "must", title: L(`Fawtara e-invoicing from ${big ? "1 Apr 2027" : "1 Oct 2027"}`, `الفوترة الإلكترونية (فوترة) اعتباراً من ${big ? "1 أبريل 2027" : "1 أكتوبر 2027"}`), body: big ? L("Annual supplies above OMR 5m.", "توريدات سنوية تتجاوز 5 ملايين ريال عماني.") : L("Annual supplies of OMR 5m or less.", "توريدات سنوية بحد أقصى 5 ملايين ريال عماني."), src: c.sources[0], deadline: big ? "2027-04-01" : "2027-10-01" });
  } else if (e.status) {
    out.push({ level: /mandatory/i.test(e.status) ? "must" : "info", title: e.system, body: L(e.status, /mandatory/i.test(e.status) ? "الفوترة الإلكترونية إلزامية للمسجلين ضريبياً." : "لم تُعلن مواعيد إلزامية نهائية بعد."), src });
  }
  if (c.filing) out.push({ level: "info", title: L("Filing", "الإقرارات"), body: L(c.filing, code === "SA" ? "ربع سنوي، وشهري إذا تجاوزت التوريدات الخاضعة 40 مليون ريال" : code === "EG" ? "شهري" : c.filing), src });
  return out.map(o => ({ ...o, verified: c.tax.verified !== false }));
}
