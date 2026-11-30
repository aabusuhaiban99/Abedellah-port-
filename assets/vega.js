/* Vega, the guide: a chat that answers from VEGA_KB (assets/vega-kb.js) and the 42 Theater screens (assets/data.js),
   hands out the CV, runs an ERP readiness check and a framework finder, and nudges visitors to get in touch.
   It talks to the 3D robot through window events: vega:open, vega:close, vega:talk (seconds), vega:tip, vega:screen (id). */
(function () {
  const KB = window.VEGA_KB, P = window.PORTFOLIO || { SCREENS: [], CATEGORIES: {} };
  if (!KB) return;
  const inTheater = /theater/.test(location.pathname);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const emit = (name, detail) => dispatchEvent(new CustomEvent(name, { detail }));
  const abs = p => new URL(p, location.href).href;
  const store = {
    get(k, d) { try { const v = sessionStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };

  /* ---------------- understanding ---------------- */
  const norm = s => (" " + String(s).toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9/+.\- ]+/g, " ").replace(/\s+/g, " ").trim() + " ");
  const stem = w => (w.length > 4 ? w.replace(/(ies)$/, "y").replace(/(es|s)$/, "") : w);
  const SCREEN_BY_ID = Object.fromEntries(P.SCREENS.map(s => [s.id, s]));
  const ENTRIES = [
    ...KB.TOPICS.map(t => ({ ...t, type: "topic" })),
    ...P.SCREENS.filter(s => !["contact"].includes(s.id)).map(s => ({
      id: "screen:" + s.id, type: "screen", screen: s.id,
      k: [s.title.replace(/[’']/g, ""), ...(KB.ALIAS[s.id] || [])]
    }))
  ];
  function score(text, keys) {
    const t = norm(text), toks = new Set(t.trim().split(" ").map(stem));
    let sc = 0;
    for (const key of keys) {
      const k = norm(key).trim();
      if (!k) continue;
      if (t.trim() === k) sc += 4;
      if (k.includes(" ")) { if (t.includes(" " + k + " ")) sc += 2 + k.split(" ").length * 1.5; }
      else if (toks.has(stem(k))) sc += k.length <= 2 ? 2.2 : 2;
    }
    return sc;
  }
  function best(text) {
    let top = null, s = 0;
    for (const e of ENTRIES) { const v = score(text, e.k); if (v > s) { s = v; top = e; } }
    return s >= 1.6 ? top : null;
  }

  /* ---------------- state ---------------- */
  const state = { last: null, lastQ: "", quiz: null, asked: store.get("vegaAsked", 0), nudged: store.get("vegaNudged", false), log: store.get("vegaLog", []) };

  /* ---------------- UI ---------------- */
  const root = document.createElement("div");
  root.className = "vega" + (inTheater ? " in-theater" : "");
  root.innerHTML = `
    <div class="vega-tip" id="vegaTip" role="status" aria-live="polite"><p></p><div class="vega-tip-chips"></div><button class="vega-x" aria-label="Dismiss">&times;</button></div>
    ${inTheater ? "" : `<div class="vega-dock" id="vegaDock"><canvas class="vega-bot" id="vegaBot" aria-hidden="true"></canvas>
      <svg class="vega-face" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="26" fill="#e8e0d2"/><rect x="13" y="22" width="38" height="20" rx="10" fill="#0a0806"/><rect x="21" y="28" width="7" height="4" rx="2" fill="#ffc15e"/><rect x="36" y="28" width="7" height="4" rx="2" fill="#ffc15e"/><rect x="28" y="36" width="8" height="1.6" rx=".8" fill="#ffc15e"/></svg></div>`}
    <button class="vega-launch" id="vegaLaunch" aria-expanded="false" aria-controls="vegaPanel"><i></i><span>Ask Vega</span></button>
    <section class="vega-panel" id="vegaPanel" role="dialog" aria-label="Chat with Vega, Abedellah's guide" hidden>
      <header class="vega-head">
        <div class="vega-av" aria-hidden="true"><i></i><i></i><b></b></div>
        <div><h2>Vega</h2><p>Abedellah's guide. ERP, transformation, consulting, frameworks.</p></div>
        <button class="vega-close" aria-label="Close the chat">&times;</button>
      </header>
      <div class="vega-log" id="vegaLog" aria-live="polite"></div>
      <div class="vega-chips" id="vegaChips"></div>
      <form class="vega-form" id="vegaForm" autocomplete="off">
        <input id="vegaIn" type="text" placeholder="Ask about ERP, consulting, a framework, or Abedellah" aria-label="Your question" maxlength="300">
        <button type="submit" aria-label="Send"><svg viewBox="0 0 24 24" width="18" height="18"><path d="M4 12h14M12 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      </form>
      <p class="vega-foot">Answers come from Abedellah's own notes, with sources for every number.</p>
    </section>`;
  document.body.append(root);
  const panel = $("#vegaPanel"), log = $("#vegaLog"), chipsEl = $("#vegaChips"), form = $("#vegaForm"), input = $("#vegaIn"), launch = $("#vegaLaunch"), tip = $("#vegaTip");

  function open(fromTip, quiet) {
    if (!panel.hidden) return;
    panel.hidden = false; root.classList.add("open"); launch.setAttribute("aria-expanded", "true");
    hideTip(); emit("vega:open");
    if (!log.children.length) {
      if (state.log.length) state.log.forEach(m => paint(m.who, m.html, false));
      else if (!quiet) say(topicHtml(KB.TOPICS.find(t => t.id === "hello")), ["Get the CV", "What is ERP?", "Find a framework", "Who is Abedellah?"]);
    }
    log.scrollTop = log.scrollHeight;
    if (!fromTip && matchMedia("(pointer: fine)").matches) setTimeout(() => input.focus(), 60);
  }
  function close() {
    if (panel.hidden) return;
    panel.hidden = true; root.classList.remove("open"); launch.setAttribute("aria-expanded", "false"); emit("vega:close"); launch.focus({ preventScroll: true });
  }
  launch.onclick = () => (panel.hidden ? open() : close());
  $(".vega-close", panel).onclick = close;
  const bot = $("#vegaBot"); if (bot) bot.onclick = () => (panel.hidden ? open() : close());
  addEventListener("keydown", e => { if (e.key === "Escape" && !panel.hidden) { close(); e.stopPropagation(); } }, true);
  addEventListener("vega:ask", e => ask(e.detail));

  function paint(who, html, animate) {
    const m = document.createElement("div");
    m.className = "vm " + who + (animate && !reduce ? " in" : "");
    m.innerHTML = html;
    log.append(m);
    // long answers: show their start, not their end
    log.scrollTop = who.startsWith("bot") && m.offsetHeight > log.clientHeight * 0.7 ? m.offsetTop - 12 : log.scrollHeight;
    return m;
  }
  function remember(who, html) {
    state.log.push({ who, html: html.replace(/<form[\s\S]*?<\/form>/g, "") });
    if (state.log.length > 40) state.log.splice(0, state.log.length - 40);
    store.set("vegaLog", state.log);
  }
  function setChips(list) {
    chipsEl.innerHTML = "";
    (list || []).forEach(l => { const b = document.createElement("button"); b.type = "button"; b.textContent = l; b.onclick = () => ask(l); chipsEl.append(b); });
  }
  let typing = null;
  function say(html, chips, after) {
    if (typing) { typing.remove(); typing = null; }
    const text = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    typing = paint("bot typing", "<i></i><i></i><i></i>", false);
    setChips([]);
    const wait = reduce ? 0 : Math.min(900, 320 + text.length * 2);
    setTimeout(() => {
      if (typing) { typing.remove(); typing = null; }
      const m = paint("bot", html, true);
      remember("bot", html);
      emit("vega:talk", Math.min(7, Math.max(1.2, text.length * 0.032)));
      setChips(chips);
      if (after) after(m);
    }, wait);
  }
  form.onsubmit = e => { e.preventDefault(); const q = input.value.trim(); if (!q) return; input.value = ""; ask(q); };

  /* ---------------- answers ---------------- */
  function sourcesHtml(keys) {
    if (!keys || !keys.length) return "";
    return `<p class="v-src">Source${keys.length > 1 ? "s" : ""}: ${keys.map(k => KB.SOURCES[k]).filter(Boolean).map(s => `<a href="${s.u}" target="_blank" rel="noopener">${esc(s.t)}</a>`).join("; ")}</p>`;
  }
  function screenLink(id, label) {
    const s = SCREEN_BY_ID[id]; if (!s) return "";
    return inTheater ? `<button class="v-btn" data-screen="${id}">${label || "Show me on screen"}</button>`
      : `<a class="v-btn" href="theater.html#${id}">${label || "Open it in the Theater"}</a>`;
  }
  function topicHtml(t) {
    let h = t.a + sourcesHtml(t.src);
    const acts = [];
    if (t.screen) acts.push(screenLink(t.screen, inTheater ? "Show me on screen" : "See it in the Theater"));
    if (t.nav && !inTheater) acts.push(`<a class="v-btn" href="${t.nav}" data-nav="${t.nav}">Show me on the page</a>`);
    if (acts.length) h += `<div class="v-actions">${acts.join("")}</div>`;
    return h;
  }
  function screenHtml(id) {
    const s = SCREEN_BY_ID[id], cat = P.CATEGORIES[s.cat];
    return `<p class="v-kicker" style="--c:${cat.color}">${esc(cat.name)}</p>
      <p><b>${esc(s.title)}</b>. ${esc(s.purpose)}</p><p>${esc(s.use)}</p>
      <p><b>Example:</b> ${esc(s.example)}</p>
      <div class="v-actions">${screenLink(id)}</div>`;
  }
  function cvHtml() {
    const canShare = !!(navigator.canShare && window.File);
    return `<p>Here's Abedellah's CV: one page, as a PDF.</p>
      <div class="v-cv">
        <div class="v-doc"><svg viewBox="0 0 24 30" width="26" height="32" aria-hidden="true"><path d="M2 1h14l6 6v22H2z" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M16 1v6h6M6 14h12M6 18h12M6 22h8" stroke="currentColor" stroke-width="1.5"/></svg>
          <div><b>Abedellah Abusuhaiban</b><span>Functional consultant, CV (PDF)</span></div></div>
        <div class="v-actions">
          <a class="v-btn primary" href="${KB.CV}" download="Abedellah-Abusuhaiban-CV.pdf" data-act="cv">Download PDF</a>
          <a class="v-btn" href="${KB.CV}" target="_blank" rel="noopener" data-act="cv">Open it</a>
          ${canShare ? `<button class="v-btn" data-act="share">Share the PDF</button>` : ""}
        </div>
        <form class="v-send" data-act="send"><label for="vegaTo">Send it to a colleague or recruiter</label>
          <div><input id="vegaTo" type="email" required placeholder="name@company.com"><button class="v-btn primary" type="submit">Send</button></div></form>
        <p class="v-note">Sending opens your email app with a link to the PDF, so it goes from your own address.</p>
      </div>`;
  }
  function contactHtml() {
    const li = KB.LINKEDIN ? `<a class="v-btn" href="${KB.LINKEDIN}" target="_blank" rel="noopener">Connect on LinkedIn</a>` : "";
    return `<p>Abedellah would be glad to hear from you, whether it's about a role, a project, or just a conversation about ERP and consulting.</p>
      <div class="v-actions">
        <a class="v-btn primary" href="mailto:${KB.EMAIL}?subject=${encodeURIComponent("Hello from your portfolio")}">Email him</a>
        <button class="v-btn" data-act="copy">Copy his email</button>
        ${li}
        <a class="v-btn" href="${inTheater ? "index.html#contact" : "#contact"}" data-nav="#contact">Write a brief</a>
      </div>
      <p class="v-note">${esc(KB.EMAIL)}. He's available immediately and happy to do a 20-minute intro call.</p>`;
  }
  function finderHtml() { return `<p>What are you trying to do? Pick the closest one and I'll suggest the frameworks that fit.</p>`; }
  function finderResult(f) {
    return `<p>For <b>${esc(f.label.toLowerCase())}</b>, start with these:</p><div class="v-list">${f.ids.map(id => {
      const s = SCREEN_BY_ID[id]; if (!s) return "";
      const c = P.CATEGORIES[s.cat].color;
      return `<div class="v-item" style="--c:${c}"><div><b>${esc(s.title)}</b><span>${esc(s.purpose)}</span></div>${screenLink(id, "Open")}</div>`;
    }).join("")}</div>`;
  }
  function quizQ() {
    const i = state.quiz.i, q = KB.READINESS[i];
    say(`<p class="v-kicker">ERP readiness check, question ${i + 1} of ${KB.READINESS.length}</p><p>${esc(q.q)}</p>`, ["Yes", "Not yet", "Stop the check"]);
  }
  function quizEnd() {
    const yes = state.quiz.yes, n = yes.filter(Boolean).length, total = KB.READINESS.length;
    const gaps = KB.READINESS.filter((q, i) => !yes[i]);
    const verdict = n === total ? "Ready to start" : n >= 4 ? "Ready, with gaps to close first" : n >= 2 ? "Not yet: fix the foundations" : "High risk";
    state.quiz = null;
    say(`<div class="v-score"><b>${n}/${total}</b><span>${verdict}</span></div>
      ${gaps.length ? `<p><b>Close these first:</b></p><ul>${gaps.map(g => `<li>${esc(g.fix)}</li>`).join("")}</ul>` : `<p>You have the foundations most ERP projects skip. Now the work is in the design and the data.</p>`}
      <p class="v-note">Why it matters: Gartner expects more than 70% of recent ERP initiatives to miss their original business case by 2027.</p>${sourcesHtml(["gartner"])}
      <p>Want Abedellah to look at your situation? He's done this four times, from the first workshop to go-live.</p>`,
      ["Contact him", "Get the CV", "Why do ERP projects fail?"]);
  }

  const INTENTS = [
    { re: /\b(cv|c\.v|resume|résumé|curriculum)\b/, run: () => { state.last = null; say(cvHtml(), ["Contact him", "Why hire him?", "Is he available?"]); } },
    { re: /(contact|reach (him|out)|email him|e-mail|get in touch|network|connect|linkedin|talk to him|call him|meet him|interview him|write a brief)/, run: () => say(contactHtml(), ["Get the CV", "Is he available?"]) },
    { re: /(readiness|ready for (an )?erp|erp check|check my company|quiz)/, run: () => { state.quiz = { i: 0, yes: [] }; say(`<p>Six quick questions, answered yes or not yet. At the end you'll get a score and the gaps to close before starting an ERP project.</p>`, [], () => quizQ()); } },
    { re: /(find a framework|which framework|what framework|recommend a framework|framework for|suggest a framework|framework finder)/, run: () => say(finderHtml(), KB.FINDER.map(f => f.label)) },
    { re: /(theat(er|re)|enter the|the room|42 screens|screens room)/, run: () => say(inTheater ? `<p>You're in it. Drag to turn the room, hover a screen and I'll point to it, or click one and I'll present it.</p>` :
        `<p>The Theater is a 3D room with 42 frameworks, business models and systems, one screen each. I'm in there too, and I'll present whichever screen you open.</p><div class="v-actions"><a class="v-btn primary" href="theater.html">Enter the Theater</a><a class="v-btn" href="theater.html#list">See them as a list</a></div>`, ["Find a framework", "What is ERP?"]) },
    { re: /^keep asking$/, run: () => say(`<p>Go ahead. ERP, digital transformation, consulting, any of the 42 frameworks, or Abedellah himself.</p>`, ["What is ERP?", "Digital transformation stats", "Find a framework"]) },
    { re: /^(ask abedellah( directly)?|pass (it|the question) (on|to him))$/, run: () => {
        const q = state.lastQ || "";
        say(`<p>Here's your question, ready to send to him:</p><blockquote class="v-quote">${esc(q || "(type your question in the email)")}</blockquote>
          <div class="v-actions"><a class="v-btn primary" href="mailto:${KB.EMAIL}?subject=${encodeURIComponent("A question from your portfolio")}&body=${encodeURIComponent(q ? q + "\n\n" : "")}">Send it to Abedellah</a></div>`, ["Get the CV", "What can you do?"]); } }
  ];
  const FOLLOW = /^(more|tell me more|go on|continue|and\??|example|examples|how do i use it\??|how to use it\??|in an erp project\??|show me on screen|see it in the theater|open it in the theater)$/;

  function ask(raw) {
    const q = String(raw).trim(); if (!q) return;
    open(true, true);
    paint("me", esc(q), true); remember("me", esc(q));
    const n = norm(q).trim();

    // readiness check in progress
    if (state.quiz) {
      if (/^(yes|y|yeah|yep|sure|we do|done)\b/.test(n)) { state.quiz.yes.push(true); }
      else if (/^(no|not yet|nope|n|not really)\b/.test(n)) { state.quiz.yes.push(false); }
      else if (/stop/.test(n)) { state.quiz = null; say(`<p>Check stopped. Ask me anything else.</p>`, ["What can you do?", "Get the CV"]); return; }
      else { state.quiz = null; }
      if (state.quiz) { state.quiz.i++; if (state.quiz.i >= KB.READINESS.length) quizEnd(); else quizQ(); return; }
    }
    const f = KB.FINDER.find(x => norm(x.label).trim() === n);
    if (f) { say(finderResult(f), ["Find a framework", "How to solve a case"]); return; }

    // follow-ups on the last framework
    if (FOLLOW.test(n) && state.last && state.last.type === "screen") {
      const s = SCREEN_BY_ID[state.last.screen];
      if (/show me|theater|screen/.test(n)) { if (inTheater) { close(); emit("vega:screen", s.id); } else location.href = "theater.html#" + s.id; return; }
      if (/erp/.test(n)) { say(`<p><b>${esc(s.title)} in an ERP project.</b> ${esc(s.fit)}</p>`, ["How do I use it?", "Show me on screen", "Find a framework"]); return; }
      say(`<p><b>How to use ${esc(s.title)}:</b></p><ol>${s.how.map(h => `<li>${esc(h)}</li>`).join("")}</ol><p class="v-note">The question it answers: ${esc(s.q)}</p>`,
        ["In an ERP project?", inTheater ? "Show me on screen" : "Open it in the Theater", "Find a framework"]);
      return;
    }
    for (const it of INTENTS) if (it.re.test(n)) { state.lastQ = q; it.run(); bump(); return; }

    const hit = best(q);
    if (!hit) {
      state.lastQ = q;
      say(`<p>I don't have a solid answer for that one, and I'd rather not guess.</p><p>Want me to pass the question to Abedellah? He'd be glad to answer it himself.</p>`,
        ["Ask Abedellah directly", "What can you do?", "What is ERP?", "Find a framework"]);
      return;
    }
    state.last = hit; state.lastQ = q;
    if (hit.type === "screen") say(screenHtml(hit.screen), ["How do I use it?", "In an ERP project?", "Find a framework"]);
    else say(topicHtml(hit), hit.go);
    bump();
  }
  // after a few questions, invite a real conversation once
  function bump() {
    state.asked++; store.set("vegaAsked", state.asked);
    if (state.asked === 4 && !state.nudged) {
      state.nudged = true; store.set("vegaNudged", true);
      setTimeout(() => say(`<p>By the way, Abedellah enjoys talking shop about ERP and consulting. If any of this is relevant to your team, he'd like to connect.</p>`, ["Contact him", "Get the CV", "Keep asking"]), 2600);
    }
  }

  /* buttons inside answers */
  log.addEventListener("click", async e => {
    const b = e.target.closest("[data-act],[data-screen],[data-nav]"); if (!b) return;
    if (b.dataset.screen) { e.preventDefault(); close(); emit("vega:screen", b.dataset.screen); return; }
    if (b.dataset.nav && !inTheater) { const t = $(b.dataset.nav); if (t) { e.preventDefault(); close(); t.scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); } return; }
    const act = b.dataset.act;
    if (act === "cv") setTimeout(() => say(`<p>There you go. If you'd like to talk to him about a role, the fastest way is a short email or the brief on this page.</p>`, ["Contact him", "Is he available?"]), 900);
    if (act === "copy") { e.preventDefault(); try { await navigator.clipboard.writeText(KB.EMAIL); b.textContent = "Copied"; } catch (err) { b.textContent = KB.EMAIL; } }
    if (act === "share") {
      e.preventDefault();
      try {
        const blob = await (await fetch(KB.CV)).blob();
        const file = new File([blob], "Abedellah-Abusuhaiban-CV.pdf", { type: "application/pdf" });
        if (navigator.canShare({ files: [file] })) await navigator.share({ files: [file], title: "Abedellah Abusuhaiban, CV", text: "CV of Abedellah Abusuhaiban, functional consultant." });
        else await navigator.share({ title: "Abedellah Abusuhaiban, CV", url: abs(KB.CV) });
      } catch (err) { /* the person closed the share sheet */ }
    }
  });
  log.addEventListener("submit", e => {
    const f = e.target.closest("form[data-act=send]"); if (!f) return;
    e.preventDefault();
    const to = f.querySelector("input").value.trim(); if (!to) return;
    const site = abs(inTheater ? "index.html" : location.pathname.split("/").pop() || "./");
    const body = `Hi,\n\nSharing the CV of Abedellah Abusuhaiban, a functional consultant (Odoo ERP) based in Amman, Jordan, available immediately and open to relocation.\n\nCV (PDF): ${abs(KB.CV)}\nPortfolio: ${site}\nEmail: ${KB.EMAIL}\n`;
    location.href = `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent("CV: Abedellah Abusuhaiban, functional consultant")}&body=${encodeURIComponent(body)}`;
    f.querySelector("button").textContent = "Opening your email";
  });

  /* ---------------- section tips on the main page ---------------- */
  let tipTimer = 0, lastTip = 0;
  function hideTip() { tip.classList.remove("on"); clearTimeout(tipTimer); }
  $(".vega-x", tip).onclick = hideTip;
  function showTip(text, chips, kind) {
    if (!panel.hidden || matchMedia("(max-width: 520px)").matches && kind !== "hello") return;
    $("p", tip).textContent = text;
    const c = $(".vega-tip-chips", tip); c.innerHTML = "";
    (chips || []).forEach(l => { const b = document.createElement("button"); b.type = "button"; b.textContent = l; b.onclick = () => { hideTip(); ask(l); }; c.append(b); });
    tip.classList.add("on"); lastTip = performance.now();
    emit("vega:tip", kind || "point"); emit("vega:talk", Math.min(4, 1 + text.length * 0.03));
    clearTimeout(tipTimer); tipTimer = setTimeout(hideTip, 7500);
  }
  if (!inTheater) {
    const TIPS = {
      career: ["Three employers, one direction. Want the short version of his Odoo work?", ["His Odoo work", "Get the CV"]],
      education: ["An IB Diploma at Cambridge High School, then a BIT degree at PSUT.", ["Skills", "Certifications"]],
      credentials: ["He's in the McKinsey.org Forward Program right now.", ["Certifications", "Why hire him?"]],
      cases: ["The Theater holds 42 frameworks. I can take you in, or find the one that fits your problem.", ["Find a framework", "Enter the Theater"]],
      contact: ["Rather talk to him directly? I can hand you his CV, or you can write the brief right here.", ["Get the CV", "Contact him"]]
    };
    const seen = new Set(store.get("vegaTips", [])), visible = new Set();
    function tryTip(id) {
      if (seen.has(id) || !visible.has(id)) return;
      const wait = 9000 - (performance.now() - lastTip);
      if (wait > 0 || !panel.hidden) { setTimeout(() => tryTip(id), Math.max(wait, 1500)); return; }
      seen.add(id); store.set("vegaTips", [...seen]);
      showTip(TIPS[id][0], TIPS[id][1], "point");
    }
    const io = new IntersectionObserver(es => es.forEach(en => {
      const id = en.target.id;
      if (en.isIntersecting) { visible.add(id); setTimeout(() => tryTip(id), 900); } else visible.delete(id);
    }), { threshold: 0.35 });
    Object.keys(TIPS).forEach(id => { const el = document.getElementById(id); if (el) io.observe(el); });
    if (!seen.has("hello")) {
      const first = document.documentElement.classList.contains("no-intro") ? 1800 : 3600;
      setTimeout(() => { if (seen.has("hello")) return; seen.add("hello"); store.set("vegaTips", [...seen]);
        showTip("Hi, I'm Vega, Abedellah's guide. Ask me about ERP, digital transformation or consulting, or grab his CV.", ["Get the CV", "What can you do?"], "hello"); }, first);
    }
  }
  window.Vega = { open, close, ask };
})();
