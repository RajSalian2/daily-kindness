"use strict";
(() => {
  const key = "daily-kindness-v1", day = 86400000;
  const $ = id => document.getElementById(id);
  const words = {
    en: {
      welcome:"A LITTLE KINDNESS, EVERY DAY", title:"Today's Kindness",
      subtitle:"One small action can make a difference.", challenge:"Your daily challenge",
      time:"Under 15 minutes", done:"Mark as done", completed:"Completed ✓",
      share:"Share", progress:"Your progress", streak:"Day streak", total:"Days completed",
      history:"Completed days", empty:"Your completed days will appear here.",
      about:"About & Privacy", poster:"Print a poster", footer:"Made for everyday kindness.",
      family:"Family", friends:"Friends", community:"Community", environment:"Environment", self:"Self",
      success:"Well done! Your progress has been saved.", copied:"Sharing text copied.",
      failed:"Sharing is unavailable. Copy the website address from your browser.",
      storage:"Your browser could not save progress. Check its storage settings.",
      skip:"Skip to content", language:"Language", light:"Switch to light mode", dark:"Switch to dark mode",
      intro:"Today's Daily Kindness", india:"India time"
    },
    hi: {
      welcome:"हर दिन थोड़ी-सी दयालुता", title:"आज की दयालुता",
      subtitle:"एक छोटा-सा काम भी बदलाव ला सकता है।", challenge:"आज की चुनौती",
      time:"15 मिनट से कम", done:"पूरा हुआ चिह्नित करें", completed:"पूरा हुआ ✓",
      share:"साझा करें", progress:"आपकी प्रगति", streak:"लगातार दिन", total:"पूरे किए गए दिन",
      history:"पूरे किए गए दिन", empty:"आपके पूरे किए गए दिन यहाँ दिखेंगे।",
      about:"परिचय और गोपनीयता", poster:"पोस्टर प्रिंट करें", footer:"हर दिन की दयालुता के लिए।",
      family:"परिवार", friends:"दोस्त", community:"समुदाय", environment:"पर्यावरण", self:"स्वयं",
      success:"बहुत अच्छा! आपकी प्रगति सहेज ली गई है।", copied:"साझा करने का संदेश कॉपी हो गया।",
      failed:"साझा करना उपलब्ध नहीं है। ब्राउज़र से साइट का पता कॉपी करें।",
      storage:"प्रगति सहेजी नहीं जा सकी। ब्राउज़र की स्टोरेज सेटिंग जाँचें।",
      skip:"मुख्य सामग्री पर जाएँ", language:"भाषा", light:"लाइट मोड चालू करें", dark:"डार्क मोड चालू करें",
      intro:"आज की Daily Kindness", india:"भारत का समय"
    }
  };
  function read() {
    try {
      const s = JSON.parse(localStorage.getItem(key)) || {};
      return {
        language:s.language === "hi" ? "hi" : "en",
        theme:["light","dark"].includes(s.theme) ? s.theme : null,
        completed:Array.isArray(s.completed) ? [...new Set(s.completed.filter(d =>
          typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d) && Number.isFinite(number(d))
        ))] : []
      };
    } catch { return {language:"en",theme:null,completed:[]}; }
  }
  let state = read();
  const t = k => words[state.language][k] || k;
  function save() {
    try { localStorage.setItem(key, JSON.stringify(state)); return true; }
    catch { return false; }
  }
  function today() {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"
    }).formatToParts(new Date());
    const p = Object.fromEntries(parts.map(v => [v.type,v.value]));
    return `${p.year}-${p.month}-${p.day}`;
  }
  function number(d) { return Math.floor(Date.parse(d + "T00:00:00Z") / day); }
  function dateAt(n) { return new Date(n * day).toISOString().slice(0,10); }
  function format(d) {
    return new Intl.DateTimeFormat(state.language === "hi" ? "hi-IN" : "en-IN", {
      timeZone:"UTC",weekday:"short",day:"numeric",month:"long",year:"numeric"
    }).format(new Date(d + "T00:00:00Z"));
  }
  function challenge(d) {
    return challenges[((number(d) % challenges.length) + challenges.length) % challenges.length];
  }
  function status(msg) { if ($("status")) $("status").textContent = msg; }
  function theme() {
    const mode = state.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    document.documentElement.dataset.theme = mode;
    const b = $("theme-toggle");
    if (b) {
      b.textContent = mode === "dark" ? "☀" : "☾";
      b.setAttribute("aria-label", t(mode === "dark" ? "light" : "dark"));
      b.title = b.getAttribute("aria-label");
    }
  }
  function shareText() {
    return `${t("intro")}\n${challenge(today())[state.language]}\n${new URL("./",location.href).href}`;
  }
  function render() {
    document.documentElement.lang = state.language;
    document.querySelectorAll("[data-i18n]").forEach(el => { el.textContent = t(el.dataset.i18n); });
    if ($("language")) {
      $("language").value = state.language;
      $("language").setAttribute("aria-label", t("language"));
    }
    document.querySelectorAll(".skip-link").forEach(el => { el.textContent = t("skip"); });
    theme();
    const d = today(), c = challenge(d);
    if ($("today-date")) $("today-date").textContent = format(d) + " · " + t("india");
    if ($("challenge-category")) $("challenge-category").textContent = t(c.category);
    if ($("challenge-text")) $("challenge-text").textContent = c[state.language];
    if ($("done-button")) {
      const done = state.completed.includes(d);
      $("done-button").disabled = done;
      $("done-button").textContent = t(done ? "completed" : "done");
    }
    if ($("whatsapp-share")) $("whatsapp-share").href = "https://wa.me/?text=" + encodeURIComponent(shareText());
    const days = new Set(state.completed);
    let n = number(d), streak = 0;
    if (!days.has(d)) n--;
    while (days.has(dateAt(n))) { streak++; n--; }
    if ($("streak")) $("streak").textContent = streak;
    if ($("total")) $("total").textContent = days.size;
    if ($("history")) {
      $("history").replaceChildren();
      [...days].sort().reverse().forEach(date => {
        const li = document.createElement("li"), time = document.createElement("time");
        time.dateTime = date; time.textContent = format(date);
        li.append(time); $("history").append(li);
      });
    }
    if ($("empty-history")) $("empty-history").hidden = days.size > 0;
  }
  $("language")?.addEventListener("change", e => {
    state.language = e.target.value === "hi" ? "hi" : "en";
    const ok = save(); render(); status(ok ? "" : t("storage"));
  });
  $("theme-toggle")?.addEventListener("click", () => {
    state.theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    const ok = save(); theme(); if (!ok) status(t("storage"));
  });
  $("done-button")?.addEventListener("click", () => {
    const d = today();
    if (!state.completed.includes(d)) {
      state.completed.push(d);
      const ok = save(); render(); status(t(ok ? "success" : "storage"));
    }
  });
  $("share-button")?.addEventListener("click", async () => {
    const text = shareText();
    if (navigator.share) {
      try { await navigator.share({title:"Daily Kindness",text}); return; }
      catch (e) { if (e.name === "AbortError") return; }
    }
    try { await navigator.clipboard.writeText(text); status(t("copied")); }
    catch { status(t("failed")); }
  });
  let displayed = today();
  function checkDate() {
    const d = today();
    if (d !== displayed) { displayed = d; render(); status(""); }
  }
  setInterval(checkDate,30000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) checkDate(); });
  addEventListener("storage", e => { if (e.key === key || e.key === null) { state = read(); render(); } });
  const media = matchMedia("(prefers-color-scheme: dark)");
  media.addEventListener?.("change", () => { if (!state.theme) theme(); });
  render();
  if ("serviceWorker" in navigator && isSecureContext) {
    navigator.serviceWorker.register("./sw.js").catch(console.warn);
  }
})();
