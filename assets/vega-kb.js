/* Vega's knowledge: what it can say about Abedellah, ERP, digital transformation, consulting and the 42 frameworks.
   Every number here comes from a named source, listed in SOURCES. Edit freely: plain data, no build step. */
(function () {
  const SOURCES = {
    bcg: { t: "BCG, If Failure Is Not an Option, Why Is Success So Rare? (2020)", u: "https://www.bcg.com/publications/2020/increasing-odds-of-success-in-digital-transformation" },
    bcgSectors: { t: "BCG, Learning from Successful Digital Leaders (2021)", u: "https://www.bcg.com/publications/2021/learning-from-successful-digital-leaders" },
    mck: { t: "McKinsey, Unlocking success in digital transformations (2018)", u: "https://www.mckinsey.com/capabilities/people-and-organization/our-insights/unlocking-success-in-digital-transformations" },
    mckBank: { t: "McKinsey, Why most digital banking transformations fail", u: "https://www.mckinsey.com/capabilities/mckinsey-digital/our-insights/tech-forward/why-most-digital-banking-transformations-fail-and-how-to-flip-the-odds" },
    gartner: { t: "Gartner, What IT Leaders Must Do to Avoid Disappointing ERP Initiatives", u: "https://www.gartner.com/en/information-technology/insights/what-it-leaders-must-do-to-avoid-disappointing-erp-initiatives" },
    gartnerGloss: { t: "Gartner, Enterprise Resource Planning", u: "https://www.gartner.com/en/information-technology/glossary/enterprise-resource-planning-erp" },
    sap: { t: "SAP Support, maintenance strategy for SAP Business Suite 7", u: "https://support.sap.com/onesupport" },
    odoo: { t: "Odoo, About us", u: "https://www.odoo.com/page/about-us" }
  };

  /* k: phrases and words that point to the answer. a: the answer (HTML). src: source keys. go: follow-up chips. */
  const TOPICS = [
    /* ---------- Abedellah ---------- */
    { id: "about", k: ["who is abedellah", "who is he", "about him", "tell me about abedellah", "introduce", "summary", "background", "profile", "abedellah", "who are you working for"],
      a: `<p><b>Abedellah Abusuhaiban</b> is a functional consultant based in Amman, Jordan. He takes a business from its first requirements workshop to the day the system goes live.</p>
          <p>Most recently he delivered Odoo 19 ERP implementations at Odoo HQ MENA in Dubai. Before that he worked on data protection for government and banking clients at ProTech, and helped design an internal ERP system at the Royal Scientific Society.</p>
          <p>He recently completed the <b>McKinsey.org Forward Program</b> and is aiming for technology and management consulting.</p>`,
      go: ["His Odoo work", "Education", "Get the CV", "Is he available?"] },
    { id: "odoo-work", k: ["odoo work", "his odoo work", "odoo hq", "his implementations", "his clients", "his experience", "experience", "work history", "career", "jobs", "what has he done", "projects he did", "clients"],
      a: `<p>At <b>Odoo HQ MENA</b> (Dubai, Dec 2025 to Jul 2026) he ran end-to-end Odoo 19 implementations, from discovery to go-live.</p>
          <ul><li>Four full implementations across banking, telecom and manufacturing.</li>
          <li>Configured finance (general ledger, receivables, payables), sales, inventory and HR.</li>
          <li>Turned workshop notes into working module setups, then trained 50+ users and supported go-live.</li></ul>
          <p>Earlier: <b>ProTech</b> (Veeam data protection for government and banks) and the <b>Royal Scientific Society</b> (designing an internal ERP from scratch).</p>`,
      go: ["Skills", "How does an ERP project run?", "Get the CV"], nav: "#career" },
    { id: "education", k: ["education", "degree", "university", "psut", "princess sumaya", "ib", "international baccalaureate", "cambridge high school", "school", "studied", "graduate", "gpa"],
      a: `<ul><li><b>BSc, Business Information Technology</b>, Princess Sumaya University for Technology, Amman (2021 to 2025).</li>
          <li><b>IB Diploma</b>, Cambridge High School, Amman (2019 to 2021): 37 out of 42 points.</li></ul>
          <p>He studied in English throughout and speaks Arabic and English natively.</p>`,
      go: ["Certifications", "Skills", "Get the CV"], nav: "#education" },
    { id: "skills", k: ["skills", "strengths", "good at", "competencies", "what can he do", "tools", "tech stack", "python"],
      a: `<p><b>ERP and technical:</b> Odoo implementation and configuration, ERP requirements gathering, finance modules (GL, AR, AP), inventory and supply chain, sales and CRM, data analysis and reporting in Excel, cloud fundamentals, Veeam backup and data protection.</p>
          <p><b>Consulting:</b> digital transformation, structured problem solving (SMART, MECE, hypothesis-driven), issue trees and prioritisation, Pyramid Principle communication, stakeholder management, generative AI for productivity.</p>`,
      go: ["Certifications", "Why hire him?", "Get the CV"] },
    { id: "certs", k: ["certifications", "certificates", "certified", "courses", "coursera", "badge", "credentials", "certificate"],
      a: `<ul><li>Odoo 19 Functional Certification (Odoo)</li><li>SAP Professional Fundamentals of Technology Consulting (SAP, Coursera)</li>
          <li>Data Analysis (IBM, Coursera)</li><li>Foundations of Project Management (Google, Coursera)</li><li>Introduction to Cloud Computing (IBM, Coursera)</li></ul>
          <p>Completed on 14 December 2026: the <b>McKinsey.org Forward Program</b>, ten weeks on structured problem solving, communication, adaptability and digital transformation.</p>`,
      go: ["Skills", "Get the CV"], nav: "#credentials" },
    { id: "forward", k: ["mckinsey forward", "forward program", "mckinsey.org", "mckinsey program", "what is forward", "forward"],
      a: `<p>Abedellah <b>completed the McKinsey.org Forward Program</b> on 14 December 2026: ten weeks on the skills consulting runs on.</p>
          <ul><li>He applied McKinsey's seven-step, hypothesis-led approach to a city-wide traffic case: a SMART problem statement, MECE issue trees, then impact and feasibility prioritisation.</li>
          <li>He built a digital transformation toolkit across data, technology and new ways of working, including the responsible use of generative AI.</li>
          <li>He practised executive communication with the Pyramid Principle.</li></ul>`,
      go: ["Certifications", "How to solve a case", "Get the CV"], nav: "#credentials" },
    { id: "waypoint", k: ["waypoint", "market entry", "expand", "expansion", "open in saudi", "open a branch", "new market", "feasibility", "feasibility study", "franchise", "go to the gulf"],
      a: `<p><b>WAYPOINT</b> is his second live project: a market-entry planner for Saudi Arabia, the UAE, Qatar, Kuwait, Bahrain, Oman, Jordan and Egypt.</p>
          <ul><li>You pick where you are and where you want to open, describe the business in your own words, and I interview you like an analyst.</li>
          <li>It checks each country's ownership, licensing, tax and local-hiring rules, each with its source and the date it was checked, and real companies that made a similar move.</li>
          <li>You get a verdict per country, the order and the entry mode, a five-year feasibility case, your customer field and the first 90 days, with an Excel model to take away.</li></ul>`,
      go: ["Enter the Lab", "What is AURA-VISION?"], nav: "#next" },
    { id: "next", k: ["what is he building next", "building next", "next project", "next projects", "something big", "coming soon", "secret", "what's next", "whats next", "upcoming", "launch", "aura", "aura-vision", "aura vision", "advisory erp", "project", "projects", "diagnosis"],
      a: `<p><b>AURA-VISION</b> is his first live project: an advisory ERP for the MENA region.</p>
          <ul><li>You pick the areas you run: accounting, sales, inventory, CRM, HR, projects.</li>
          <li>You bring your data through Excel templates, or design from scratch. Every row is checked, across files, with your country's tax and e-invoicing rules.</li>
          <li>You get the answer first, the money at stake, the case room tool that solves each problem, a what-if simulator and a 90-day plan.</li></ul>
          <p>Your files stay in your browser. There's a sample company if you just want to look.</p>
          <p>It lives in <b>the Lab</b>, his projects hub, next to <b>WAYPOINT</b>, and two more projects are loading.</p>
          <div class="v-actions"><a class="v-btn primary" href="projects/index.html">Enter the Lab</a></div>`,
      go: ["His Odoo work", "AI in ERP", "Contact him"], nav: "#next" },
    { id: "available", k: ["available", "availability", "notice period", "start", "when can he start", "relocate", "relocation", "remote", "where is he", "location", "based", "visa", "move to", "dubai", "saudi", "riyadh", "uae", "abroad"],
      a: `<p>He's <b>available immediately</b>. He's based in Amman, Jordan, works remotely, and is <b>open to relocation</b>, including the Gulf.</p>`,
      go: ["Get the CV", "Contact him", "Why hire him?"] },
    { id: "roles", k: ["looking for", "what role", "roles", "job he wants", "position", "target role", "goal", "career goal", "hire"],
      a: `<p>He's looking for a role in <b>technology consulting</b> or <b>management consulting</b>. ERP and functional consulting and business analysis roles are also a strong fit, since he has already delivered ERP projects end to end.</p>`,
      go: ["Why hire him?", "Get the CV", "Contact him"] },
    { id: "why", k: ["why hire", "why should", "why him", "what makes him", "stand out", "different", "value", "pitch", "convince me"],
      a: `<p>Three reasons:</p><ul>
          <li><b>He has shipped real systems.</b> He ran four ERP go-lives with real clients and real users, not just coursework.</li>
          <li><b>He works where business meets systems.</b> He can run the requirements workshop and also configure the answer himself.</li>
          <li><b>He thinks like a consultant.</b> Every week he works a public case: hypothesis first, then the analysis, then a recommendation.</li></ul>`,
      go: ["Get the CV", "Contact him", "His Odoo work"] },
    { id: "languages", k: ["languages", "arabic", "english", "speak", "bilingual"],
      a: `<p>Arabic and English, both native. He studied in English from school through university.</p>`, go: ["Education", "Get the CV"] },
    { id: "cases", k: ["case room", "weekly case", "weekly cases", "case study", "case studies", "week 1", "omnichannel", "portfolio cases"],
      a: `<p>The case room is where Abedellah works consulting problems in public, using the same four moves every time: <b>question, hypothesis, analysis, recommendation</b>.</p>
          <p>The tools live in the Theater: 42 frameworks, business models and systems, one screen each.</p>`,
      go: ["Enter the Theater", "Find a framework", "What is AURA-VISION?"], nav: "#cases" },

    /* ---------- ERP ---------- */
    { id: "erp", k: ["what is erp", "erp", "enterprise resource planning", "erp system", "erp systems", "define erp", "explain erp"],
      a: `<p>An <b>ERP</b> (enterprise resource planning) system runs a company's core operations on one shared database: finance, sales, purchasing, inventory, manufacturing, HR and projects.</p>
          <p>The point is one version of the truth. A sale updates stock, stock updates accounting, and month-end close stops being a spreadsheet exercise.</p>`,
      go: ["How does an ERP project run?", "Why do ERP projects fail?", "Odoo or SAP?"], screen: "erp-crm" },
    { id: "erp-phases", k: ["how does an erp project run", "implementation phases", "implementation steps", "erp implementation", "implement erp", "implementation process", "erp implementations", "implementations work", "implementation", "implementations", "methodology", "project phases", "roadmap", "go live", "go-live", "rollout"],
      a: `<p>Most ERP projects follow the same arc:</p><ul>
          <li><b>Discover:</b> workshops to map how the business runs today and what it needs.</li>
          <li><b>Design:</b> a fit-gap analysis. What the standard system covers, what needs configuring, what needs building.</li>
          <li><b>Configure and build:</b> set up the modules, the master data and any integrations.</li>
          <li><b>Migrate and test:</b> load clean data, then user acceptance testing on real scenarios.</li>
          <li><b>Train and go live:</b> train the users, cut over, then a few weeks of hypercare.</li></ul>
          <p>SAP calls these phases Discover, Prepare, Explore, Realize, Deploy, Run (SAP Activate).</p>`,
      go: ["Fit-gap analysis", "Data migration tips", "Why do ERP projects fail?", "ERP readiness check"], screen: "sap-activate" },
    { id: "erp-fail", k: ["why do erp projects fail", "erp failure", "erp fail", "failed implementation", "erp risks", "erp mistakes", "erp success rate", "erp statistics", "why erp fails"],
      a: `<div class="v-stat"><b>70%+</b><span>of recently implemented ERP initiatives will fail to fully meet their original business case goals by 2027, according to Gartner. As many as 25% will fail catastrophically.</span></div>
          <p>The usual causes aren't the software. They're the work around it:</p><ul>
          <li>No business owner for the outcomes, so the project becomes "an IT thing".</li>
          <li>Customising the system to copy old processes instead of adopting the standard.</li>
          <li>Dirty master data migrated as-is.</li>
          <li>Training and change management treated as an afterthought.</li></ul>`,
      src: ["gartner", "gartnerGloss"], go: ["ERP readiness check", "Change management", "Data migration tips"] },
    { id: "odoo", k: ["odoo", "what is odoo", "odoo erp", "odoo community", "odoo enterprise", "odoo 19", "odoo modules", "odoo apps"],
      a: `<p><b>Odoo</b> is a modular, open-source business suite: accounting, sales, CRM, inventory, manufacturing, HR, projects, e-commerce and more, all sharing one database. Odoo says it has <b>over 13 million users</b>.</p>
          <p>It comes as a free <b>Community</b> edition and a paid <b>Enterprise</b> edition, which adds features like Studio, the mobile apps and hosting. Companies usually start with a few apps and add more as they grow.</p>
          <p>Abedellah is Odoo 19 certified and delivered implementations at Odoo HQ.</p>`,
      src: ["odoo"], go: ["Odoo or SAP?", "His Odoo work", "How does an ERP project run?"] },
    { id: "odoo-sap", k: ["odoo or sap", "odoo vs sap", "sap vs odoo", "compare odoo", "which erp", "choose erp", "erp selection", "best erp", "select an erp", "netsuite", "dynamics", "oracle"],
      a: `<table class="v-table"><tr><th></th><th>Odoo</th><th>SAP S/4HANA</th></tr>
          <tr><td>Best for</td><td>Small to mid-size firms, fast-growing groups</td><td>Large, complex, global enterprises</td></tr>
          <tr><td>Speed</td><td>Weeks to months</td><td>Typically months to years</td></tr>
          <tr><td>Model</td><td>Open source core, modular apps</td><td>Deep industry processes, big partner ecosystem</td></tr>
          <tr><td>Watch out</td><td>Don't over-customise</td><td>Cost, complexity, the 2027 deadline</td></tr></table>
          <p>The right answer depends on process complexity, scale, budget and in-house skills. That's what a selection workshop is for.</p>`,
      go: ["SAP 2027 deadline", "What is ERP?", "ERP readiness check"] },
    { id: "sap", k: ["sap", "s/4hana", "s4hana", "s4", "ecc", "sap ecc", "2027", "sap deadline", "end of maintenance", "rise with sap", "sap 2027 deadline"],
      a: `<div class="v-stat"><b>31 Dec 2027</b><span>is the end of SAP mainstream maintenance for Business Suite 7 (including ECC 6.0). Optional extended maintenance runs until the end of 2030 at a premium of two percentage points.</span></div>
          <p>That's why so many SAP customers are planning their move to S/4HANA now.</p>`,
      src: ["sap"], go: ["Odoo or SAP?", "How does an ERP project run?"], screen: "sap-activate" },
    { id: "fitgap", k: ["fit gap", "fit-gap", "gap analysis", "configure or customize", "customisation", "customization", "customize", "standard vs custom"],
      a: `<p>A <b>fit-gap analysis</b> sorts every requirement into three buckets: <b>fit</b> (the standard system does it), <b>configure</b> (settings, workflows, reports) and <b>develop</b> (custom code).</p>
          <p>The rule Abedellah works by: standard first. Every custom build adds cost to every future upgrade, so it has to earn its place.</p>`,
      go: ["How does an ERP project run?", "Data migration tips"], screen: "fit-gap" },
    { id: "migration", k: ["data migration", "migrate data", "data migration tips", "master data", "data cleansing", "clean data", "legacy data", "opening balances"],
      a: `<ul><li><b>Clean before you move.</b> Deduplicate customers, products and vendors first. Migrating mess just makes it permanent.</li>
          <li><b>Give each data object an owner</b> in the business, not in IT.</li>
          <li><b>Do trial loads.</b> Rehearse the migration at least twice before cutover, and reconcile the totals each time.</li>
          <li><b>Move open items, not history.</b> Opening balances and open orders usually beat ten years of old transactions.</li></ul>`,
      go: ["ERP readiness check", "Why do ERP projects fail?"] },
    { id: "change", k: ["change management", "user adoption", "adoption", "training", "resistance", "train users", "end users", "people side", "kotter"],
      a: `<p>Systems don't fail at go-live. Adoption fails after it. What works:</p><ul>
          <li>A visible sponsor who explains why the change matters.</li>
          <li>Key users from each department involved from the design workshops onward.</li>
          <li>Training on the users' own scenarios, not generic demos.</li>
          <li>Hypercare: fast support in the first weeks so people don't fall back to spreadsheets.</li></ul>
          <p>BCG found that the people side (organisation, operating model, processes and culture) is usually what decides success.</p>`,
      src: ["bcg"], go: ["Digital transformation stats", "Find a framework"], screen: "kotter" },
    { id: "processes", k: ["order to cash", "procure to pay", "record to report", "o2c", "p2p", "r2r", "business processes", "end to end process", "hire to retire"],
      a: `<ul><li><b>Order to cash:</b> quote, sales order, delivery, invoice, payment.</li>
          <li><b>Procure to pay:</b> request, purchase order, goods receipt, vendor bill, payment.</li>
          <li><b>Record to report:</b> journal entries, reconciliation, closing, financial statements.</li>
          <li><b>Hire to retire:</b> recruitment, onboarding, payroll, exit.</li></ul>
          <p>ERP projects are designed process by process like this, not module by module.</p>`,
      go: ["Accounting basics", "How does an ERP project run?"], screen: "bpmn" },
    { id: "accounting", k: ["accounting basics", "general ledger", "gl", "accounts receivable", "accounts payable", "ar", "ap", "chart of accounts", "finance module", "month end close", "closing"],
      a: `<ul><li><b>General ledger (GL):</b> the master record of every financial transaction, organised by the chart of accounts.</li>
          <li><b>Accounts receivable (AR):</b> money customers owe you. Invoices, collections, aging.</li>
          <li><b>Accounts payable (AP):</b> money you owe suppliers. Bills, approvals, payments.</li></ul>
          <p>A well-configured ERP posts all three automatically from sales, purchasing and inventory, which is what shortens the month-end close.</p>`,
      go: ["Order to cash", "What is ERP?"] },
    { id: "inventory", k: ["inventory", "warehouse", "stock", "fifo", "avco", "inventory valuation", "supply chain", "scm", "stockouts"],
      a: `<p>Inventory in an ERP covers locations, routes (receive, store, pick, pack, ship), reordering rules and valuation.</p>
          <p>Valuation is the bridge to finance: <b>FIFO</b> costs stock in the order it arrived, <b>average cost (AVCO)</b> blends it. Pick one early, because it shapes margins and reporting.</p>`,
      go: ["Order to cash", "SCOR model"], screen: "scor" },
    { id: "cloud", k: ["cloud erp", "cloud vs on premise", "on premise", "saas erp", "hosting", "cloud"],
      a: `<p><b>Cloud (SaaS)</b> means faster start, automatic upgrades and no servers, but less room for deep customisation. <b>On-premise</b> gives you full control, at the cost of owning the infrastructure, the security and the upgrades.</p>
          <p>Most new mid-market projects now start in the cloud, and regulated sectors such as banks and government often still keep data on-premise or in-country.</p>`,
      go: ["Odoo or SAP?", "What is ERP?"] },

    /* ---------- Digital transformation ---------- */
    { id: "dt", k: ["digital transformation", "what is digital transformation", "digitalization", "digitisation", "digitization", "transform", "transformation"],
      a: `<p><b>Digital transformation</b> means changing how a business works, not just which software it buys. It covers processes, data, operating model and skills.</p>
          <div class="v-stat"><b>70%</b><span>of digital transformations fall short of their objectives (BCG). Only 30% met or exceeded their targets and resulted in sustainable change.</span></div>`,
      src: ["bcg"], go: ["What makes it succeed?", "Digital transformation stats", "ERP readiness check"] },
    { id: "dt-success", k: ["what makes it succeed", "success factors", "how to succeed", "make transformation work", "best practices", "six factors", "how to transform"],
      a: `<p>BCG found that getting six things right flips the odds of success from <b>30% to 80%</b>:</p><ul>
          <li>An integrated strategy with clear transformation goals</li><li>Leadership commitment from the CEO through middle management</li>
          <li>Top talent deployed on the effort</li><li>An agile governance mindset</li>
          <li>Effective monitoring of progress towards defined outcomes</li><li>A business-led, modular technology and data platform</li></ul>
          <p>Companies that covered only three or four of the six still failed.</p>`,
      src: ["bcg"], go: ["Digital transformation stats", "Change management"] },
    { id: "dt-stats", k: ["digital transformation stats", "statistics", "numbers", "data", "show me the numbers", "facts", "success rate", "failure rate", "research", "show me data"],
      a: `<div class="v-stats">
          <div class="v-stat"><b>70%</b><span>of digital transformations fall short of their objectives (BCG, 895 companies)</span></div>
          <div class="v-stat"><b>&lt;30%</b><span>of transformations succeed, according to McKinsey's research</span></div>
          <div class="v-stat"><b>70%+</b><span>of recent ERP initiatives will miss their original business case by 2027 (Gartner)</span></div>
          <div class="v-stat"><b>70%</b><span>of digital transformations exceed their original budgets (McKinsey)</span></div></div>`,
      src: ["bcg", "mck", "gartner", "mckBank"], go: ["What makes it succeed?", "ERP readiness check"] },
    { id: "ai", k: ["ai", "artificial intelligence", "generative ai", "genai", "machine learning", "automation", "rpa", "ai in erp", "use ai", "ai help"],
      a: `<p>AI only creates value in an ERP when the data underneath is clean and the processes are standard. The practical wins today are invoice and document capture, demand forecasting, anomaly detection in finance, and assistants that answer questions on company data.</p>
          <p>The consultant's job is the unglamorous part: fix the master data and the process first, then automate.</p>`,
      go: ["Data migration tips", "Digital transformation"] },

    /* ---------- Consulting ---------- */
    { id: "functional", k: ["what does a functional consultant do", "functional consultant", "functional consulting", "technical consultant", "functional vs technical", "erp consultant", "what is a functional consultant"],
      a: `<p>A <b>functional consultant</b> is the bridge between a business and its ERP system. They run the requirements workshops, map the processes, configure the modules, test real scenarios, train the users and support the go-live.</p>
          <p>A <b>technical consultant</b> writes the code: custom modules, integrations, data scripts. The functional side owns the "what" and "why", the technical side the "how". That's the role Abedellah did at Odoo HQ.</p>`,
      go: ["His Odoo work", "How does an ERP project run?", "Fit-gap analysis"] },
    { id: "consulting", k: ["consulting", "what do consultants do", "management consulting", "technology consulting", "tech consulting", "consultant", "consultancy", "strategy consulting"],
      a: `<p><b>Management consultants</b> help leaders decide what to do: strategy, operations, organisation. <b>Technology consultants</b> help them do it with systems: ERP, data, cloud, cybersecurity.</p>
          <p>The best work sits between the two. A strategy that the systems can't run is just a slide, and a system without a strategy is just an expensive tool. That's the gap Abedellah works in.</p>`,
      go: ["How to solve a case", "Big firms", "Find a framework"] },
    { id: "firms", k: ["big firms", "mbb", "big four", "big 4", "mckinsey", "bcg", "bain", "deloitte", "pwc", "ey", "kpmg", "accenture", "top consulting firms"],
      a: `<ul><li><b>MBB:</b> McKinsey, BCG and Bain, the strategy-focused "big three".</li>
          <li><b>Big Four:</b> Deloitte, PwC, EY and KPMG. Audit and tax firms with large consulting and technology practices.</li>
          <li><b>Technology specialists:</b> firms like Accenture and IBM Consulting, plus ERP partners for SAP, Oracle, Microsoft and Odoo.</li></ul>`,
      go: ["How to solve a case", "What do consultants do?"] },
    { id: "case", k: ["how to solve a case", "case interview", "case study interview", "solve a case", "structure a problem", "approach a problem", "problem solving", "hypothesis driven"],
      a: `<p>The four moves Abedellah uses on every case:</p><ul>
          <li><b>Question:</b> restate what the client is really asking, in one sentence.</li>
          <li><b>Hypothesis:</b> state your answer first, then break it into branches you can test (MECE).</li>
          <li><b>Analysis:</b> use numbers and charts to prove or kill each branch.</li>
          <li><b>Recommendation:</b> what to do on Monday, and why, answer first (the Pyramid Principle).</li></ul>`,
      go: ["MECE", "Pyramid Principle", "Find a framework"], screen: "method" },

    /* ---------- conversation ---------- */
    { id: "hello", k: ["hi", "hello", "hey", "salam", "marhaba", "good morning", "good evening", "yo"],
      a: `<p>Hi, I'm Vega, Abedellah's guide. I can answer questions about <b>ERP systems, digital transformation, consulting and business frameworks</b>, tell you about Abedellah, or hand you his CV.</p>`,
      go: ["Get the CV", "What is ERP?", "Find a framework", "Who is Abedellah?"] },
    { id: "thanks", k: ["thanks", "thank you", "thx", "great", "awesome", "cool", "nice", "perfect"],
      a: `<p>Anytime. If you'd like to talk to Abedellah himself, I can open the contact form or hand you his CV.</p>`, go: ["Contact him", "Get the CV"] },
    { id: "bot", k: ["who are you", "are you ai", "are you a bot", "are you real", "what are you", "vega", "chatgpt", "how do you work"],
      a: `<p>I'm <b>Vega</b>, the guide built into this portfolio. My answers come from notes Abedellah wrote and checked, with sources for every number, so I stay accurate rather than improvising. If I don't know something, I'll pass your question to him.</p>`,
      go: ["Ask Abedellah directly", "What can you do?"] },
    { id: "help", k: ["what can you do", "help", "menu", "options", "topics", "what do you know"],
      a: `<p>Here's what I can do:</p><ul><li>Explain ERP, Odoo, SAP and digital transformation, with real numbers</li><li>Walk you through any of the 42 frameworks in the Theater</li>
          <li>Run a quick ERP readiness check on your company</li><li>Suggest a framework for your problem</li><li>Hand you Abedellah's CV or put you in touch</li></ul>`,
      go: ["ERP readiness check", "Find a framework", "Get the CV", "Digital transformation stats"] }
  ];

  /* Short names people use for the 42 screens. */
  const ALIAS = {
    "five-forces": ["porter", "porters", "five forces", "5 forces", "competition analysis", "industry analysis"],
    "swot-pestle": ["swot", "pestle", "pest", "strengths weaknesses"], bcg: ["bcg matrix", "growth share", "cash cow", "stars and dogs"],
    "ge-mckinsey": ["ge matrix", "nine box", "9 box", "ge mckinsey"], ansoff: ["ansoff", "growth strategy", "market development", "diversification"],
    "value-chain": ["value chain", "primary activities"], "blue-ocean": ["blue ocean", "red ocean", "strategy canvas"], "three-cs": ["3c", "3cs", "three cs", "company customers competitors"],
    mece: ["mece", "mutually exclusive"], "issue-tree": ["issue tree", "logic tree", "hypothesis tree"], pyramid: ["pyramid", "pyramid principle", "minto", "answer first"],
    scqa: ["scqa", "situation complication"], pareto: ["pareto", "80/20", "80 20", "whale curve"], "root-cause": ["root cause", "5 whys", "five whys", "fishbone", "ishikawa"],
    "seven-s": ["7s", "7-s", "seven s", "mckinsey 7s"], kotter: ["kotter", "8 step", "eight step", "change model"], raci: ["raci", "moscow", "responsibility matrix", "prioritization method"],
    "okr-bsc": ["okr", "okrs", "kpi", "kpis", "balanced scorecard", "objectives and key results"], "lean-six-sigma": ["lean", "six sigma", "dmaic", "waste"],
    agile: ["agile", "scrum", "kanban", "sprint"], "ice-eisenhower": ["ice score", "eisenhower", "urgent important", "prioritise", "prioritize"],
    platform: ["platform", "marketplace", "two sided", "multi sided", "network effects"], subscription: ["saas", "subscription", "land and expand", "recurring revenue", "arr", "mrr"],
    usage: ["usage based", "consumption pricing", "pay as you go"], "razor-blade": ["razor blade", "lock in", "lock-in", "ecosystem"], franchise: ["franchise", "franchising", "licensing", "asset light"],
    ads: ["ad supported", "advertising model", "data monetisation", "data monetization"], d2c: ["d2c", "dtc", "direct to consumer", "omnichannel"], freemium: ["freemium", "upsell", "tiered pricing"],
    b2b: ["managed services", "enterprise b2b", "service level", "sla"], "fit-gap": ["fit gap"], bpmn: ["bpmn", "process map", "process mapping", "swimlane", "as is to be"],
    "sap-activate": ["sap activate", "activate methodology"], scor: ["scor", "supply chain model"], togaf: ["togaf", "enterprise architecture", "architecture"],
    modeling: ["financial model", "excel", "sql", "data modeling", "data modelling", "data engineering"], bi: ["power bi", "tableau", "dashboard", "dashboards", "business intelligence", "bi"],
    "erp-crm": ["crm", "salesforce", "hubspot"], "pm-collab": ["jira", "project management", "gantt", "ms project", "collaboration"]
  };

  /* Framework finder: a problem, and the screens that fit it. */
  const FINDER = [
    { label: "Grow revenue", ids: ["ansoff", "three-cs", "blue-ocean", "bcg"] },
    { label: "Cut costs", ids: ["pareto", "lean-six-sigma", "value-chain", "root-cause"] },
    { label: "Enter a new market", ids: ["five-forces", "swot-pestle", "ansoff", "three-cs"] },
    { label: "Structure a messy problem", ids: ["mece", "issue-tree", "scqa", "pyramid"] },
    { label: "Lead a change", ids: ["kotter", "seven-s", "raci", "okr-bsc"] },
    { label: "Prioritise work", ids: ["ice-eisenhower", "raci", "pareto", "agile"] },
    { label: "Choose or roll out a system", ids: ["fit-gap", "bpmn", "sap-activate", "togaf"] },
    { label: "Pick a business model", ids: ["platform", "subscription", "freemium", "d2c"] }
  ];

  /* ERP readiness check: six questions, scored. */
  const READINESS = [
    { q: "Is there one executive sponsor who owns the business outcomes, not just the budget?", fix: "Name one business sponsor who owns the outcomes. Without one, the project drifts into being \"an IT thing\"." },
    { q: "Are your core processes (order to cash, procure to pay, record to report) written down?", fix: "Map your core processes first. You can't configure a system around processes nobody has agreed on." },
    { q: "Is your master data (customers, products, vendors) clean and owned by someone?", fix: "Clean your master data and give each object an owner. Migrating mess just makes it permanent." },
    { q: "Have you set measurable goals, like closing the books in five days or 98% stock accuracy?", fix: "Set three to five measurable goals. They become your business case and your go-live test." },
    { q: "Is there budget and time for training and change management, not just software?", fix: "Ring-fence time and budget for training and hypercare. Adoption is where most value is lost." },
    { q: "Will you adopt standard processes before asking for custom code?", fix: "Commit to standard processes first. Every customisation adds cost to every future upgrade." }
  ];

  window.VEGA_KB = { SOURCES, TOPICS, ALIAS, FINDER, READINESS,
    CV: "assets/Abedellah-Abusuhaiban-CV.pdf", EMAIL: "aabusuhaiban@gmail.com", LINKEDIN: "" };
})();
