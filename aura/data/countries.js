/* MENA tax and e-invoicing rules, researched 18 Dec 2026. verified=false means check before relying on it. */
export const COUNTRIES = {
 "SA": {
  "name": "Saudi Arabia",
  "name_ar": "المملكة العربية السعودية",
  "currency": "SAR",
  "tax": {
   "type": "VAT",
   "standard": 15,
   "verified": true
  },
  "registration": {
   "mandatory_over": 375000,
   "voluntary_over": 187500,
   "currency": "SAR",
   "verified": true
  },
  "tax_id": {
   "label": "VAT number",
   "pattern": "^3\\d{13}3$",
   "length": 15,
   "note": "15 digits; pattern assumes the common 3...3 form, verify",
   "verified": false
  },
  "einvoicing": {
   "system": "FATOORA (ZATCA)",
   "model": "Clearance for B2B, reporting for B2C",
   "status": "Phase 2 integration in waves. Wave 24: turnover over SAR 375k must integrate by 30 Jun 2026. Wave 25: turnover over SAR 187.5k in 2022-2025 must integrate by 1 Feb 2027.",
   "verified": true
  },
  "filing": "Quarterly; monthly if taxable supplies exceed SAR 40m",
  "sources": [
   "https://zatca.gov.sa/en/MediaCenter/News/Pages/Wave25-E-invoicing.aspx",
   "https://www.ey.com/en_gl/technical/tax-alerts/saudi-arabia-announces-24th-wave-of-phase-2-e-invoicing-integration"
  ]
 },
 "AE": {
  "name": "United Arab Emirates",
  "name_ar": "الإمارات العربية المتحدة",
  "currency": "AED",
  "tax": {
   "type": "VAT",
   "standard": 5,
   "verified": true
  },
  "tax_id": {
   "label": "TRN",
   "length": 15,
   "verified": false
  },
  "einvoicing": {
   "system": "UAE Electronic Invoicing System (Peppol, via Accredited Service Provider)",
   "model": "Decentralised 5-corner, reporting to FTA",
   "status": "Phase 1: revenue AED 50m or more, appoint ASP by 30 Oct 2026, live 1 Jan 2027. Phase 2: revenue below AED 50m, ASP by 31 Mar 2027, live 1 Jul 2027. Government entities live 1 Oct 2027. Applies regardless of VAT registration unless excluded.",
   "verified": true
  },
  "sources": [
   "https://kpmg.com/us/en/taxnewsflash/news/2026/07/tnf-uae-phased-implementation-of-e-invoicing-beginning-january-1-2027.html",
   "https://mof.gov.ae/en/news/ministry-of-finance-issues-uae-electronic-invoicing-guidelines-to-support-national-rollout/"
  ]
 },
 "BH": {
  "name": "Bahrain",
  "name_ar": "البحرين",
  "currency": "BHD",
  "tax": {
   "type": "VAT",
   "standard": 10,
   "verified": true
  },
  "registration": {
   "mandatory_over": 37500,
   "currency": "BHD",
   "verified": true
  },
  "einvoicing": {
   "system": "Not yet mandated (NBR)",
   "status": "No official e-invoicing timeline as of mid-2026.",
   "verified": true
  },
  "sources": [
   "https://taxsummaries.pwc.com/bahrain/corporate/other-taxes",
   "https://www.pwc.com/m1/en/tax/documents/2026/gcc-indirect-tax-news-roundup-quarter-one-2026.pdf"
  ]
 },
 "OM": {
  "name": "Oman",
  "name_ar": "عُمان",
  "currency": "OMR",
  "tax": {
   "type": "VAT",
   "standard": 5,
   "verified": true,
   "note": "0% on basic food, medicines and medical equipment from 1 Oct 2026"
  },
  "einvoicing": {
   "system": "Fawtara (Peppol, 5-corner)",
   "status": "Decision 189/2026: mandatory from 1 Apr 2027 if annual supplies exceed OMR 5m; from 1 Oct 2027 for all others.",
   "verified": true
  },
  "sources": [
   "https://sovos.com/regulatory-updates/vat/oman-fawtara-rollout-timelines-revised/",
   "https://europe.thomsonreuters.com/pt/compliance/regulatory-updates/oman"
  ]
 },
 "QA": {
  "name": "Qatar",
  "name_ar": "قطر",
  "currency": "QAR",
  "tax": {
   "type": "none",
   "standard": 0,
   "verified": true,
   "note": "No VAT in force. Excise applies to some goods."
  },
  "einvoicing": {
   "system": "Draft law approved by Cabinet 6 May 2026",
   "status": "Not yet in force.",
   "verified": true
  },
  "sources": [
   "https://www.fiscal-requirements.com/news/5769-qatar-vat-status?country_id=50"
  ]
 },
 "KW": {
  "name": "Kuwait",
  "name_ar": "الكويت",
  "currency": "KWD",
  "tax": {
   "type": "none",
   "standard": 0,
   "verified": true,
   "note": "No VAT; not in the 2026-2030 fiscal plan."
  },
  "einvoicing": {
   "system": "None announced",
   "verified": true
  },
  "sources": [
   "https://www.vatupdate.com/2026/07/24/kuwait-keeps-vat-off-the-table-no-adoption-in-the-2026-2030-fiscal-plan/"
  ]
 },
 "JO": {
  "name": "Jordan",
  "name_ar": "الأردن",
  "currency": "JOD",
  "tax": {
   "type": "General Sales Tax",
   "standard": 16,
   "reduced": [
    1,
    2,
    4,
    5,
    10
   ],
   "verified": true
  },
  "einvoicing": {
   "system": "JoFotara (ISTD)",
   "model": "Clearance, QR issued by ISTD",
   "status": "Mandatory for all sales-tax-registered businesses (B2B, B2C, B2G) since 1 Apr 2025.",
   "verified": true
  },
  "sources": [
   "https://www.vatupdate.com/?p=341868",
   "https://www.odoo.com/documentation/master/applications/finance/fiscal_localizations/jordan.html"
  ]
 },
 "EG": {
  "name": "Egypt",
  "name_ar": "مصر",
  "currency": "EGP",
  "tax": {
   "type": "VAT",
   "standard": 14,
   "reduced": [
    5
   ],
   "verified": true
  },
  "registration": {
   "mandatory_over": 500000,
   "currency": "EGP",
   "verified": true
  },
  "einvoicing": {
   "system": "ETA e-Invoice (B2B, B2G) and e-Receipt (B2C)",
   "model": "Clearance; qualified e-signature required",
   "status": "Mandatory for VAT-registered businesses; B2C e-receipts expanding in groups.",
   "verified": true
  },
  "filing": "Monthly",
  "sources": [
   "https://taxsummaries.pwc.com/egypt/corporate/other-taxes",
   "https://www.avalara.com/us/en/vatlive/country-guides/africa-and-middle-east/egypt-vat/egyptian-e-invoicing.html"
  ]
 },
 "LB": {
  "name": "Lebanon",
  "name_ar": "لبنان",
  "currency": "LBP",
  "tax": {
   "type": "VAT",
   "standard": 11,
   "verified": true,
   "note": "Rise to 12% approved by Cabinet but not in force as of mid-2026."
  },
  "einvoicing": {
   "system": "None mandated",
   "verified": false
  },
  "sources": [
   "https://taxsummaries.pwc.com/Lebanon/Corporate/Other-taxes"
  ]
 },
 "PS": {
  "name": "Palestine",
  "name_ar": "فلسطين",
  "currency": "ILS",
  "tax": {
   "type": "VAT",
   "standard": 16,
   "verified": true
  },
  "einvoicing": {
   "system": "Not researched",
   "verified": false
  },
  "sources": [
   "https://taxsummaries.pwc.com/Palestinian-territories/Individual/Other-taxes"
  ]
 },
 "IQ": {
  "name": "Iraq",
  "name_ar": "العراق",
  "currency": "IQD",
  "tax": {
   "type": "Sales tax on selected goods and services",
   "standard": null,
   "verified": false
  },
  "einvoicing": {
   "system": "Not researched",
   "verified": false
  },
  "sources": []
 },
 "MA": {
  "name": "Morocco",
  "name_ar": "المغرب",
  "currency": "MAD",
  "tax": {
   "type": "VAT",
   "standard": 20,
   "reduced": [
    10
   ],
   "verified": true
  },
  "einvoicing": {
   "system": "DGI programme",
   "status": "Framework in progress; launch dates not final.",
   "verified": true
  },
  "sources": [
   "https://taxsummaries.pwc.com/morocco/corporate/other-taxes",
   "https://www.vatcalc.com/morocco/morocco-e-invoicing-2026/"
  ]
 },
 "DZ": {
  "name": "Algeria",
  "name_ar": "الجزائر",
  "currency": "DZD",
  "tax": {
   "type": "VAT",
   "standard": 19,
   "reduced": [
    9
   ],
   "verified": true
  },
  "einvoicing": {
   "system": "Planned CTC mandate",
   "status": "Unlikely before 2027.",
   "verified": true
  },
  "sources": [
   "https://www.vatupdate.com/2026/07/25/global-vat-rates-by-country-2026-standard-and-reduced-rates/",
   "https://www.vatcalc.com/?p=48461"
  ]
 },
 "TN": {
  "name": "Tunisia",
  "name_ar": "تونس",
  "currency": "TND",
  "tax": {
   "type": "VAT",
   "standard": 19,
   "reduced": [
    13,
    7
   ],
   "verified": true
  },
  "einvoicing": {
   "system": "El Fatoora (TTN)",
   "status": "Mandatory for goods; extended to services by Finance Law 2026.",
   "verified": true
  },
  "sources": [
   "https://kpmg.com/us/en/taxnewsflash/news/2026/01/tunisia-expanded-e-invoicing-mandate-services-goods.html"
  ]
 },
 "LY": {
  "name": "Libya",
  "name_ar": "ليبيا",
  "currency": "LYD",
  "tax": {
   "type": "none",
   "standard": 0,
   "verified": true,
   "note": "No VAT (PwC lists NA)."
  },
  "einvoicing": {
   "system": "None",
   "verified": false
  },
  "sources": [
   "https://taxsummaries.pwc.com/quick charts/value-added-tax-vat-rates"
  ]
 }
};
