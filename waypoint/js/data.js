/* WAYPOINT research base. Every rule carries its source and the date it was checked.
   "official" = the regulator's own publication; "practice" = law firm, Big Four or adviser guides; "estimate" = our working figure, shown as such. */
export const CHECKED = "2026-12-21";

const S = {
  misa: { t: "MISA Investor Guide (13th ed.)", u: "https://misa.gov.sa/app/uploads/2026/09/Investor-Guide_13-03-en.pdf", k: "official" },
  misaTax: { t: "MISA: tax laws and regulations overview", u: "https://eservices.misa.gov.sa/en/resources/taxLawsRegulationOverview", k: "official" },
  pwcSA: { t: "PwC tax summaries: Saudi Arabia", u: "https://taxsummaries.pwc.com/saudi-arabia/corporate/taxes-on-corporate-income", k: "practice" },
  mebSA: { t: "Middle East Briefing: Saudi licence types", u: "https://www.middleeastbriefing.com/news/?p=4059", k: "practice" },
  hospSA: { t: "Noblecore: tourism and hospitality licensing in Saudi Arabia (2026)", u: "https://noblecoreksa.com/?p=740", k: "practice" },
  wtw: { t: "WTW: higher Saudization requirements (Dec 2026)", u: "https://www.wtwco.com/en-sa/insights/2026/12/saudi-arabia-higher-saudization-requirements-being-rolled-out", k: "practice" },
  clyde: { t: "Clyde & Co: first Saudisation updates of 2026", u: "https://www.clydeco.com/en/insights/2026/02/the-first-saudisation-updates-of-2026-key-changes", k: "practice" },
  kpmgWage: { t: "KPMG: Nitaqat minimum wage to SAR 5,000 and 6,000", u: "https://kpmg.com/xx/en/our-insights/gms-flash-alert/2026/flash-alert-2026-281.html", k: "practice" },
  kfRiyadh: { t: "Knight Frank: The Saudi Report 2025, retail and F&B", u: "https://www.knightfrank.ae/newsroom/article/2025/11/the-saudi-report-2025---part-2-retail--fb", k: "practice" },
  uaeGov: { t: "UAE Government portal: Emiratisation targets (Nafis)", u: "https://u.ae/en/information-and-services/jobs/sector-of-employment/employment-in-the-private-sector/emiratis-employment-in-private-sector", k: "official" },
  mohre: { t: "MoHRE: Emiratisation targets", u: "https://mohre.gov.ae/en/guidance-and-awareness-portal-new/emiratisation-targets", k: "official" },
  dubaiEm: { t: "Dubai.ae: Emiratisation contributions", u: "https://www.dubai.ae/living/jobs-employment/emiratization", k: "official" },
  mebUAE: { t: "Middle East Briefing: UAE free zone vs mainland 2026", u: "https://www.middleeastbriefing.com/news/uae-free-zone-vs-mainland-2026-where-to-invest/", k: "practice" },
  wafeq: { t: "Wafeq: free zone vs mainland costs", u: "https://www.wafeq.com/en/business-hub/for-business/free-zone-vs-mainland-company-in-uae:-tax-and-accounting-differences", k: "practice" },
  pwcVAT: { t: "PwC GCC indirect tax roundup Q3 2026", u: "https://www.pwc.com/m1/en/tax/documents/2026/gcc-indirect-tax-news-roundup-q3-2026.pdf", k: "practice" },
  qfc: { t: "Qatar Financial Centre: setup", u: "https://www.qfc.qa/en/setup/", k: "official" },
  qlQA: { t: "Qatar Living: free zones vs mainland MOCI (Nov 2026)", u: "https://www.qatarliving.com/en/article/qatar-free-zones-vs-mainland-moci-setup-cost-time", k: "practice" },
  ktQA: { t: "Khaleej Times: IMF on GCC tax systems", u: "https://www.khaleejtimes.com/business/vat-income-and-corporate-taxes-imf-calls-for-more-diversified-tax-systems-across-gcc-mena", k: "practice" },
  chKW: { t: "Chambers: Equity Finance 2026, Kuwait", u: "https://chambers.com/practice-guides/guides/equity-finance-2026/kuwait/trends-and-developments", k: "practice" },
  remoteKW: { t: "RemotePeople: Kuwait company registration (Sep 2026)", u: "https://remotepeople.com/countries/kuwait/company-registration/", k: "practice" },
  tradeKW: { t: "US Trade.gov: Kuwait country commercial guide", u: "https://www.trade.gov/country-commercial-guides/kuwait-distribution-and-sales-channels", k: "official" },
  kdipa: { t: "KDIPA investment overview", u: "https://sponsored.bloomberg.com/immersive-story/kdipa/kuwaiti-investment-enters-a-digital-era-powered-by-bold-new-reforms", k: "official" },
  chBH: { t: "Chambers: Investing In 2026, Bahrain", u: "https://chambers.com/practice-guides/guides/investing-in-2026/bahrain/trends-and-developments", k: "practice" },
  commBH: { t: "Commenda: Bahrain formation cost 2026", u: "https://www.commenda.io/bahrain/incorporation-cost", k: "practice" },
  dlaBH: { t: "DLA Piper Gulf Tax Insights, Jan 2026", u: "https://www.dlapiper.com/insights/publications/gulf-tax-insights/2026/gulf-tax-insights-january-2026", k: "practice" },
  glBH: { t: "Global Law Experts: registering a company in Bahrain", u: "https://globallawexperts.com/how-to-register-a-company-in-bahrain/", k: "practice" },
  tejarah: { t: "Oman Business Platform (MOCIIP)", u: "https://www.tejarah.gov.om", k: "official" },
  obgOM: { t: "Oxford Business Group: GCC localisation (Oman)", u: "https://oxfordbusinessgroup.com/reports/oman/2025-report/economy/encouraging-results-localisation-policies-across-the-gcc-are-critical-in-creating-sustainable-employment-opportunities-for-nationals-analysis", k: "practice" },
  itrOM: { t: "International Tax Review: the GCC's emerging tax order", u: "https://www.internationaltaxreview.com/article/2amt40ohm7y3gjwqw7ojk/the-gccs-emerging-tax-order", k: "practice" },
  tamJO: { t: "Al Tamimi: Jordan's non-Jordanian investment regulation", u: "https://tamimi.com/law-update-articles/recent-updates-on-jordans-foreign-investment-regulation", k: "practice" },
  haqqJO: { t: "HAQQ: company formation in Jordan (2026)", u: "https://www.haqq.ai/blog/tasees-sharika-jordan", k: "practice" },
  delJO: { t: "Deloitte: Jordan tax highlights 2026", u: "https://www.deloitte.com/content/dam/assets-shared/docs/services/tax/2026/dttl-tax-jordanhighlights-2026.pdf", k: "practice" },
  wageJO: { t: "ARDD: Jordan minimum wage to JOD 290", u: "https://ardd-jo.org/?p=29656", k: "practice" },
  chEG: { t: "Chambers: Investing in Egypt (Jul 2026)", u: "https://chambers.com/articles/investing-in-egypt", k: "practice" },
  deelEG: { t: "Deel: entity setup in Egypt", u: "https://www.deel.com/blog/entity-setup-egypt/", k: "practice" },
  lexEG: { t: "Lex Africa: starting a business in Egypt", u: "https://lexafrica.com/insights/how-to-start-a-business-in-egypt-a-guide-for-entrepreneurs/", k: "practice" },
  wageEG: { t: "WageIndicator: Egypt minimum wage EGP 7,000", u: "https://wageindicator.org/work/minimum-wage/updates/2025/minimum-wage-increased-in-egypt-from-01-march-2025-march-01-2025/", k: "practice" },
  pop: { t: "Argaam: GCC population end-2024 (GCC-Stat)", u: "https://www.argaam.com/en/article/articledetail/id/1827299", k: "official" },
  gdp: { t: "IMF 2025 figures via list of Arab League countries by GDP", u: "https://en.wikipedia.org/wiki/List_of_Arab_League_countries_by_GDP_(nominal)", k: "practice" },
  vision: { t: "GCC localisation benchmark", u: "https://vision2030.ai/benchmark/localisation-gcc/", k: "practice" }
};
export const SOURCES = S;

/* fx: local units per US dollar. Gulf currencies are pegged; EGP floats. */
export const COUNTRIES = {
  SA: {
    name: "Saudi Arabia", ar: "السعودية", cur: "SAR", fx: 3.75, capital: "Riyadh", cities: ["Riyadh", "Jeddah", "Dammam"],
    lonlat: [46.72, 24.71], pop: 35.3, gdppc: 37536, natPrivate: 23,
    own: { level: "mostly", text: "100% foreign ownership in most service, industrial and tech activities through a MISA licence. Pure trading (retail and wholesale) is the exception: 100% foreign needs SAR 30m capital, presence in 3+ markets and heavy localisation; with a Saudi partner it is 25% Saudi and about SAR 26.7m.", src: [S.misa, S.mebSA] },
    tradeGate: true,
    entity: "LLC under a MISA licence (service, industrial or entrepreneur track)",
    setup: { weeks: [4, 8], costUSD: [8000, 25000], text: "MISA licence typically 3 to 10 business days (issue and renewal fees suspended in 2026), commercial registration 1 to 3 days, then municipal (Balady), Civil Defense, bank, GOSI and Qiwa.", src: [S.hospSA, S.mebSA] },
    tax: { cit: 20, citText: "20% on the foreign-owned share of profits; Saudi and GCC shares pay zakat at 2.5%.", vat: 15, src: [S.misaTax, S.pwcSA, S.pwcVAT] },
    local: { text: "Nitaqat quotas by sector and size. 2026 adds 60% Saudization in nine sales roles, 70% in procurement and 30% in engineering. A Saudi counts fully at SAR 4,000 a month, rising to SAR 5,000 (Apr 2027) and SAR 6,000 (Apr 2028).", burden: 0.85, src: [S.clyde, S.wtw, S.kpmgWage] },
    wage: { front: 1500, pro: 4500 }, rentPsmUSD: 745, rentNote: "Riyadh prime and super-regional malls averaged SAR 2,795 per sqm a year in H1 2025.", rentSrc: [S.kfRiyadh],
    free: "Special Economic Zones and the Regional HQ programme (30-year tax holiday for qualifying regional HQs).",
    risk: { reg: 0.55, own: 0.45, local: 0.85, comp: 0.75, cost: 0.6, tax: 0.6, fx: 0.1 }
  },
  AE: {
    name: "United Arab Emirates", ar: "الإمارات", cur: "AED", fx: 3.6725, capital: "Dubai", cities: ["Dubai", "Abu Dhabi", "Sharjah"],
    lonlat: [55.27, 25.2], pop: 11.0, gdppc: 51935, natPrivate: 2,
    own: { level: "full", text: "100% foreign ownership on the mainland for most activities since the 2021 reform; free zones are 100% by default but cannot sell straight to mainland customers without a distributor or extra licence.", src: [S.mebUAE] },
    entity: "Mainland LLC (Department of Economy) or free-zone company",
    setup: { weeks: [2, 6], costUSD: [4000, 15000], text: "Free zone setup is faster and cheaper (licence about AED 3,000 to 8,000) than mainland (about AED 5,000 to 15,000 before office and visas). Mainland requires a physical office.", src: [S.wafeq, S.mebUAE] },
    tax: { cit: 9, citText: "9% on taxable profit above AED 375,000; qualifying free-zone income can be 0%.", vat: 5, src: [S.mebUAE, S.pwcVAT] },
    local: { text: "Firms with 50+ staff must grow Emiratis in skilled roles by 2% a year (AED 6,000 a month per missing hire). Firms with 20 to 49 staff in 14 sectors must keep at least one Emirati, or pay AED 96,000 to 108,000 a year.", burden: 0.4, src: [S.uaeGov, S.mohre, S.dubaiEm] },
    wage: { front: 1450, pro: 5000 }, rentPsmUSD: 900, rentNote: "Working figure for a regional mall or high-street unit; prime malls run far higher.", rentSrc: [], rentEst: true,
    free: "40+ free zones (DMCC, DAFZA, IFZA, Dubai Internet City and others): 100% ownership, 0% on qualifying income.",
    risk: { reg: 0.25, own: 0.15, local: 0.35, comp: 0.9, cost: 0.75, tax: 0.3, fx: 0.05 }
  },
  QA: {
    name: "Qatar", ar: "قطر", cur: "QAR", fx: 3.64, capital: "Doha", cities: ["Doha", "Al Rayyan", "Lusail"],
    lonlat: [51.53, 25.29], pop: 3.1, gdppc: 75269, natPrivate: 6,
    own: { level: "mostly", text: "100% foreign ownership in most sectors with Ministry of Commerce and Industry approval. Banking, insurance and commercial agencies are excluded. QFC and Qatar Free Zones are 100% by default.", src: [S.qlQA, S.qfc] },
    entity: "WLL through MOCI, or a QFC / Qatar Free Zones entity",
    setup: { weeks: [4, 8], costUSD: [8000, 20000], text: "Several weeks end to end where foreign-ownership approval and legalised overseas documents are needed.", src: [S.qlQA] },
    tax: { cit: 10, citText: "10% on foreign-owned profits (QFC also 10%). Qatar has not introduced VAT.", vat: 0, src: [S.ktQA, S.qfc, S.pwcVAT] },
    local: { text: "Qatarisation targets with new private-sector quotas phased in 2025 to 2027.", burden: 0.45, src: [S.vision] },
    wage: { front: 1350, pro: 5000 }, rentPsmUSD: 750, rentNote: "Working figure; Doha retail demand described as subdued.", rentSrc: [], rentEst: true,
    free: "Qatar Free Zones (20-year tax holiday) and QFC (common law, 10% tax).",
    risk: { reg: 0.4, own: 0.35, local: 0.45, comp: 0.6, cost: 0.7, tax: 0.25, fx: 0.05 }
  },
  KW: {
    name: "Kuwait", ar: "الكويت", cur: "KWD", fx: 0.307, capital: "Kuwait City", cities: ["Kuwait City", "Hawalli", "Salmiya"],
    lonlat: [47.98, 29.37], pop: 4.9, gdppc: 33164, natPrivate: 4,
    own: { level: "partner", text: "By default a foreigner holds up to 49% with a Kuwaiti partner holding 51%, or trades through a local agent. Up to 100% is possible with a KDIPA investment licence, which is scored against criteria.", src: [S.chKW, S.remoteKW, S.tradeKW] },
    entity: "WLL with a 51% Kuwaiti partner, or a KDIPA-licensed company or branch",
    setup: { weeks: [8, 20], costUSD: [12000, 35000], text: "The partner route is the common path; the KDIPA route takes longer because the licence is assessed against scoring criteria.", src: [S.remoteKW], est: true },
    tax: { cit: 15, citText: "15% corporate tax on foreign shareholders' share of profits. Kuwait has not introduced VAT.", vat: 0, src: [S.kdipa, S.pwcVAT] },
    local: { text: "Kuwaitisation quotas apply to the private sector; nationals are about 4% of private-sector workers.", burden: 0.55, src: [S.vision] },
    wage: { front: 1300, pro: 4500 }, rentPsmUSD: 650, rentNote: "Working figure.", rentSrc: [], rentEst: true,
    free: "KDIPA licence and economic zones for qualifying investors; long-term investor residency up to 15 years (Resolution 651 of 2026).",
    risk: { reg: 0.7, own: 0.8, local: 0.55, comp: 0.55, cost: 0.6, tax: 0.45, fx: 0.05 }
  },
  BH: {
    name: "Bahrain", ar: "البحرين", cur: "BHD", fx: 0.376, capital: "Manama", cities: ["Manama", "Muharraq", "Riffa"],
    lonlat: [50.58, 26.22], pop: 1.6, gdppc: 29000, gdpEst: true, natPrivate: 25,
    own: { level: "full", text: "100% foreign ownership for the vast majority of commercial activities, with no general need for a local partner. WLLs have no minimum capital.", src: [S.chBH, S.glBH] },
    entity: "WLL or single-person company through Sijilat",
    setup: { weeks: [2, 4], costUSD: [5200, 16000], text: "All-in BHD 1,940 to 6,100; government fees alone BHD 227 to 427. Name reservation 1 to 3 days.", src: [S.commBH, S.glBH] },
    tax: { cit: 0, citText: "No general corporate tax today. A 10% corporate income tax is proposed from January 2027 with high thresholds.", vat: 10, src: [S.dlaBH, S.pwcVAT] },
    local: { text: "Work-visa allocation per business through the LMRA; nationals are about a quarter of private-sector workers.", burden: 0.4, src: [S.vision] },
    wage: { front: 1100, pro: 3600 }, rentPsmUSD: 420, rentNote: "Working figure; Manama commercial market described as weak.", rentSrc: [], rentEst: true,
    free: "Bahrain International Investment Park and logistics zones.",
    risk: { reg: 0.25, own: 0.15, local: 0.35, comp: 0.4, cost: 0.4, tax: 0.15, fx: 0.05 }
  },
  OM: {
    name: "Oman", ar: "عُمان", cur: "OMR", fx: 0.3845, capital: "Muscat", cities: ["Muscat", "Sohar", "Salalah"],
    lonlat: [58.41, 23.59], pop: 5.3, gdppc: 20304, natPrivate: 12,
    own: { level: "mostly", text: "100% foreign ownership under the Foreign Capital Investment Law (Royal Decree 50/2019), except a negative list of about 37 activities.", src: [S.tejarah] },
    entity: "LLC through Invest Easy / Oman Business Platform",
    setup: { weeks: [1, 3], costUSD: [5000, 15000], text: "Online registration through the Oman Business Platform; typically 1 to 3 weeks.", src: [S.tejarah], est: true },
    tax: { cit: 15, citText: "15% corporate tax (3% for qualifying small taxpayers).", vat: 5, src: [S.itrOM, S.pwcVAT] },
    local: { text: "Sector targets: 30% Omanis in hotels and restaurants, 20% in wholesale and retail, 35% in industry; lower in free zones. The restricted-roles list was widened in January 2026.", burden: 0.6, src: [S.obgOM] },
    wage: { front: 1100, pro: 3400 }, rentPsmUSD: 380, rentNote: "Working figure.", rentSrc: [], rentEst: true,
    free: "Duqm SEZ, Sohar and Salalah free zones with lower Omanisation.",
    risk: { reg: 0.35, own: 0.3, local: 0.6, comp: 0.35, cost: 0.35, tax: 0.45, fx: 0.05 }
  },
  JO: {
    name: "Jordan", ar: "الأردن", cur: "JOD", fx: 0.709, capital: "Amman", cities: ["Amman", "Irbid", "Zarqa"],
    lonlat: [35.93, 31.95], pop: 11.7, popEst: true, gdppc: 5156, natPrivate: 75, natEst: true,
    own: { level: "mostly", text: "100% in most sectors. Some activities, including retail and wholesale trade, are capped at 50% foreign; a short list is closed. The old JOD 50,000 foreign minimum was abolished; an LLC can start with JOD 1.", src: [S.tamJO, S.haqqJO] },
    entity: "LLC registered with the Companies Control Department",
    setup: { weeks: [2, 5], costUSD: [3000, 9000], text: "Registration fee 0.2% of capital (minimum JOD 250) plus stamp duty, then chamber membership and tax registration.", src: [S.tamJO], est: true },
    tax: { cit: 21, citText: "21% including the national contribution tax for most sectors.", vat: 16, src: [S.delJO] },
    local: { text: "Some professions are closed to non-Jordanians; minimum wage JOD 290 a month from January 2025.", burden: 0.35, src: [S.wageJO] },
    wage: { front: 650, pro: 1600 }, rentPsmUSD: 220, rentNote: "Working figure.", rentSrc: [], rentEst: true,
    free: "Aqaba Special Economic Zone and development zones with reduced tax.",
    risk: { reg: 0.4, own: 0.4, local: 0.3, comp: 0.45, cost: 0.2, tax: 0.6, fx: 0.1 }
  },
  EG: {
    name: "Egypt", ar: "مصر", cur: "EGP", fx: 50, fxFloat: true, capital: "Cairo", cities: ["Cairo", "Giza", "Alexandria"],
    lonlat: [31.24, 30.04], pop: 107, popEst: true, gdppc: 3904, natPrivate: 95, natEst: true,
    own: { level: "mostly", text: "100% foreign ownership in most sectors under Investment Law 72 of 2017, through GAFI. Importing for trade and some Sinai activities are restricted, and an LLC needs at least one Egyptian manager.", src: [S.chEG, S.deelEG] },
    entity: "LLC or one-person company through GAFI",
    setup: { weeks: [4, 12], costUSD: [3000, 10000], text: "GAFI one-stop shop; security clearance for foreign managers can take weeks or months.", src: [S.lexEG], est: true },
    tax: { cit: 22.5, citText: "22.5% corporate tax.", vat: 14, src: [S.chEG] },
    local: { text: "Minimum wage EGP 7,000 a month from March 2025.", burden: 0.3, src: [S.wageEG] },
    wage: { front: 260, pro: 950 }, rentPsmUSD: 160, rentNote: "Working figure; Cairo mall rents rose 7% to 11% in Q1 2025.", rentSrc: [], rentEst: true,
    free: "SCZone (Suez Canal Economic Zone) and public free zones.",
    risk: { reg: 0.6, own: 0.4, local: 0.25, comp: 0.6, cost: 0.15, tax: 0.6, fx: 0.85 }
  }
};
export const ORDER = ["SA", "AE", "QA", "KW", "BH", "OM", "JO", "EG"];

/* Sector profiles: what drives the economics and the extra time to open. */
export const SECTORS = {
  tech: { name: "Tech, software and services", ar: "التقنية والبرمجيات والخدمات", fitWeeks: [2, 4], rentSqm: 60, b2b: true,
    words: ["software", "saas", "app", "platform", "tech", "it ", "erp", "consult", "agency", "digital", "ai", "cloud", "fintech", "marketing", "development", "برمج", "تطبيق", "منصة", "تقني", "استشار"] },
  food: { name: "Food, cafés and restaurants", ar: "الأغذية والمقاهي والمطاعم", fitWeeks: [10, 16], rentSqm: 180, b2b: false,
    words: ["restaurant", "cafe", "café", "coffee", "food", "burger", "bakery", "kitchen", "dessert", "shawarma", "juice", "catering", "مطعم", "مقهى", "قهوة", "طعام", "مخبز", "حلويات"] },
  retail: { name: "Retail and e-commerce", ar: "التجزئة والتجارة الإلكترونية", fitWeeks: [6, 10], rentSqm: 120, b2b: false,
    words: ["shop", "store", "retail", "fashion", "clothing", "cosmetic", "beauty", "e-commerce", "ecommerce", "online store", "boutique", "perfume", "متجر", "ملابس", "تجميل", "عطور", "تجزئة"] },
  trade: { name: "Trading, manufacturing and logistics", ar: "التجارة والتصنيع والخدمات اللوجستية", fitWeeks: [6, 12], rentSqm: 400, b2b: true,
    words: ["import", "export", "distribut", "wholesale", "factory", "manufactur", "logistic", "warehouse", "supply", "trading", "freight", "استيراد", "تصدير", "توزيع", "مصنع", "مستودع", "جملة"] }
};

/* Case library: real entries only, each with its source. outcome: won | mixed | exited | early */
export const CASES = [
  { id: "foodics", name: "Foodics", from: "SA", to: ["AE", "EG", "JO", "KW"], sector: "tech", outcome: "won", years: "2017–2022",
    what: "Riyadh restaurant-software company opened Dubai in 2017 and Cairo in 2020, then bought Jordan's POSRocket in 2022 to lead in Jordan, Kuwait and Oman.",
    lesson: "Win the home market first, then enter the next country with an office on the ground; buy the local runner-up where building would be slow.",
    src: [{ t: "MENAbytes: Foodics expands to Egypt", u: "https://www.menabytes.com/foodics-egypt/" }, { t: "The National: Foodics acquires POSRocket", u: "https://www.thenationalnews.com/business/start-ups/2022/01/09/saudi-start-up-foodics-acquires-jordans-posrocket" }] },
  { id: "tabby", name: "Tabby", from: "AE", to: ["SA"], sector: "tech", outcome: "won", years: "2019–2026",
    what: "Founded in the UAE in 2019; moved its headquarters to Riyadh in 2023 once about 80% of users were Saudi; valued at US$6.5bn in 2026 and profitable since 2023.",
    lesson: "Put the headquarters where most of the customers and the regulator are; Saudi licences unlocked bigger products.",
    src: [{ t: "Arab News: Tabby raises $233m", u: "https://www.arabnews.com/business/saudi-fintech-firm-tabby-raises-233m-to-expand-financial-services-3001646" }, { t: "Arab News: Tabby unicorn", u: "https://www.arabnews.pk/node/2401311/business-economy" }] },
  { id: "swvl", name: "Swvl", from: "EG", to: ["SA", "AE", "QA", "KW"], sector: "tech", outcome: "mixed", years: "2017–2026",
    what: "Egyptian transit start-up expanded to 115 cities in 18 countries, then collapsed and exited markets. It rebuilt around the GCC, where revenue rose 87% and dollar-pegged revenue reached 37%.",
    lesson: "Expand one market at a time and only where margins work; Gulf currencies protect a business from home-currency swings.",
    src: [{ t: "Startoops and Ups of Dubai: behind Swvl", u: "https://startoopsandupsofdubai.substack.com/p/behind-swvl-analysis-of-the-biggest" }, { t: "WeeTracker: Swvl's comeback (Jun 2026)", u: "https://weetracker.com/2026/06/17/swvl-turnaround-us-uk-expansion/" }] },
  { id: "fetchr", name: "Fetchr", from: "AE", to: ["SA", "BH"], sector: "trade", outcome: "exited", years: "2012–2021",
    what: "Dubai courier app valued near US$300m pivoted its turnaround to Saudi Arabia, then received a disputed US$100m VAT and zakat bill from the Saudi authority and was declared insolvent.",
    lesson: "Get Saudi tax and zakat registration right from day one; a tax dispute can end a company faster than competition.",
    src: [{ t: "Gulf Business / Bloomberg: Fetchr faces liquidation", u: "https://gulfbusiness.com/2021/transport/top-backer-of-dubai-app-fetchr-warns-startup-faces-liquidation/" }] },
  { id: "kitopi", name: "Kitopi", from: "AE", to: ["SA", "KW", "BH", "QA"], sector: "food", outcome: "won", years: "2019–2025",
    what: "Dubai cloud-kitchen operator entered Saudi Arabia in 2019 with a market-entry partner and grew to 200+ brands across the Gulf; it exited the US after the pandemic.",
    lesson: "Use an on-the-ground setup partner for Saudi licensing and stay in markets where delivery demand is proven.",
    src: [{ t: "Setup in Saudi: Kitopi in Saudi Arabia", u: "https://www.setupinsaudi.com/en/news/success-stories/kitopi-powering-growth-of-cloud-kitchens-in-saudi-arabia" }] },
  { id: "pickl", name: "Pickl (Yolk Brands)", from: "AE", to: ["BH", "QA", "EG", "SA", "JO"], sector: "food", outcome: "won", years: "2019–2025",
    what: "Dubai burger brand reached five countries mainly through franchise partners: Sky Restaurants holds Saudi, Egypt and Kuwait; Al Maysarah took Jordan.",
    lesson: "For food, a strong local franchise partner gets you into several countries without the capital or the licences of owning every site.",
    src: [{ t: "Arabian Business: Pickl launches in Saudi Arabia", u: "https://www.arabianbusiness.com/industries/travel-hospitality/pickl-launches-saudi-arabia" }, { t: "Zawya: Yolk Brands enters Jordan", u: "https://www.zawya.com/en/press-release/companies-news/yolk-brands-expands-its-regional-footprint-bringing-pickl-and-bonbird-to-jordan-gfapmv8k" }] },
  { id: "carrefour", name: "Carrefour (Majid Al Futtaim)", from: "AE", to: ["JO", "OM", "BH", "KW"], sector: "retail", outcome: "exited", years: "2024–2025",
    what: "The franchise closed in Jordan in November 2024 after a boycott campaign, then in Oman, Bahrain and Kuwait; the 36 Jordanian stores were reopened under MAF's own brand, HyperMax.",
    lesson: "Brand origin and public sentiment are real risks; owning a local brand gave MAF a way to keep the stores.",
    src: [{ t: "Khaleej Times: Carrefour exits 4 countries", u: "https://www.khaleejtimes.com/carrefour-exits-4-countries-hypermax-expands" }, { t: "Zawya / Reuters: franchisee suspends Jordan", u: "https://www.zawya.com/en/business/retail-and-consumer/carrefour-franchisee-suspends-operations-in-jordan-ubnax0ma" }] },
  { id: "ubereats", name: "Uber Eats", from: null, to: ["SA", "EG", "AE"], sector: "food", outcome: "exited", years: "2017–2020",
    what: "Launched in several Saudi cities, then closed Saudi Arabia and Egypt and handed its UAE business to Careem after a hard look at the numbers.",
    lesson: "Delivery is won by local scale; a global name is not enough without local understanding.",
    src: [{ t: "Arab News: Uber Eats halts services in Saudi Arabia", u: "https://www.arabnews.pk/node/1669436/business-economy" }] },
  { id: "shgardi", name: "Shgardi", from: "SA", to: ["SA"], sector: "food", outcome: "exited", years: "2019–2025",
    what: "Saudi delivery app shut down in October 2025 after 7m orders, blaming price dumping in a market dominated by three players.",
    lesson: "In consolidated markets, a challenger needs a niche or deep capital; price wars favour the leaders.",
    src: [{ t: "Argaam: Shgardi announces shutdown", u: "https://www.argaam.com/en/article/articledetail/id/1852537" }] },
  { id: "deliveroo", name: "Deliveroo (DoorDash)", from: null, to: ["QA"], sector: "food", outcome: "exited", years: "2026",
    what: "DoorDash wound down Deliveroo in Qatar in 2026, where Talabat dominates.",
    lesson: "Small markets with one dominant platform are hard to crack late.",
    src: [{ t: "Gulf News: Deliveroo exits Qatar", u: "https://gulfnews.com/business/retail/deliveroo-exits-qatar-in-global-pullback-from-four-markets-1.500456651" }] },
  { id: "aramex", name: "Aramex", from: "JO", to: ["AE", "SA", "EG"], sector: "trade", outcome: "won", years: "1982–today",
    what: "Founded in Amman in 1982 as the regional partner of global couriers; first Arab company on NASDAQ (1997). Now based in Dubai, with Saudi Arabia, Egypt and the UAE its largest markets.",
    lesson: "Partner with the giants instead of fighting them, and move the base to where the regional flows are.",
    src: [{ t: "Dealroom: Aramex, the Middle East's first start-up", u: "https://dealroom.co/news/122957-aramex-the-middle-east-s-first-startup-sparking-an-ecosystem/" }] },
  { id: "chipotle", name: "Chipotle", from: null, to: ["SA"], sector: "food", outcome: "early", years: "2026",
    what: "Entered Riyadh in August 2026 through franchise operator Alshaya Group at Sidra, next to Granada Mall.",
    lesson: "Global brands enter Saudi Arabia through large regional franchise operators.",
    src: [{ t: "Nation's Restaurant News: Chipotle debuts in Saudi Arabia", u: "https://www.nrn.com/fast-casual/chipotle-makes-its-debut-in-saudi-arabia" }] },
  { id: "barbar", name: "Barbar", from: null, to: ["SA"], sector: "food", outcome: "won", years: "2024–2025",
    what: "Lebanese casual restaurant opened a third Riyadh branch after Olaya and Al Yasmeen.",
    lesson: "Prove one city, then add branches in the same city before adding a country.",
    src: [{ t: "Zawya: Barbar opens third Riyadh branch", u: "https://zawya.com/en/press-release/companies-news/barbar-lebanese-restaurant-opens-its-third-branch-in-othman-bin-affan-riyadh-saudi-arabia-darxv6pu" }] }
];

/* Market context lines with sources, used in the customer field. */
export const MARKET = {
  SA: [{ t: "Saudi food service worth about US$26.6bn in 2024, projected near US$51.6bn by 2033.", s: { t: "Setup in Saudi", u: "https://www.setupinsaudi.com/en/news/success-stories/kitopi-powering-growth-of-cloud-kitchens-in-saudi-arabia" } },
       { t: "Riyadh mall occupancy reached 92% in Q1 2025.", s: { t: "Arab News / Knight Frank", u: "https://www.arabnews.pk/node/2603093/business-economy" } }],
  AE: [{ t: "Dubai's leading malls run 95% to 98% occupied.", s: { t: "Khaleej Times / Cushman & Wakefield", u: "https://www.khaleejtimes.com/rents-at-dubai-malls-fashion-avenue-rise-7-to-dh2038-per-sqft-report" } }],
  QA: [{ t: "Online food delivery is led by Talabat; Deliveroo left in 2026.", s: { t: "Gulf News", u: "https://gulfnews.com/business/retail/deliveroo-exits-qatar-in-global-pullback-from-four-markets-1.500456651" } }],
  EG: [{ t: "Cairo mall rents rose 7.4% (prime) and 11.4% (community) in Q1 2025.", s: { t: "JLL", u: "https://www.jll.com/en-sa/insights/market-dynamics/cairo-retail" } }]
};
