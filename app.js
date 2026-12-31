"use strict";
(() => {
  const key = "daily-kindness-v1", day = 86400000;
  const $ = id => document.getElementById(id);
  const categories = ["family","friends","community","environment","self"];
  const locales = KINDNESS_LOCALES;
  const codes = Object.keys(locales);
  function read() {
    try {
      const s = JSON.parse(localStorage.getItem(key)) || {};
      return {
        language:codes.includes(s.language) ? s.language : "en",
        theme:["light","dark"].includes(s.theme) ? s.theme : null,
        category:categories.includes(s.category) ? s.category : null,
        completed:Array.isArray(s.completed) ? [...new Set(s.completed.filter(d =>
          typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d) &&
          Number.isFinite(number(d)) && dateAt(number(d)) === d
        ))] : []
      };
    } catch { return {language:"en",theme:null,category:null,completed:[]}; }
  }
  let state = read();
  const t = k => locales[state.language].ui[k] || locales.en.ui[k] || k;
  function save() {
    try { localStorage.setItem(key,JSON.stringify(state)); return true; }
    catch { return false; }
  }
  function today() {
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", {
      timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"
    }).formatToParts(new Date()).map(v => [v.type,v.value]));
    return `${p.year}-${p.month}-${p.day}`;
  }
  function number(d) { return Math.floor(Date.parse(d + "T00:00:00Z") / day); }
  function dateAt(n) { return new Date(n * day).toISOString().slice(0,10); }
  function format(d) {
    try {
      return new Intl.DateTimeFormat(state.language, {
        timeZone:"UTC",weekday:"short",day:"numeric",month:"long",year:"numeric"
      }).format(new Date(d + "T00:00:00Z"));
    } catch { return d; }
  }
  function selected(d) {
    const daily = challenges[((number(d) % challenges.length) + challenges.length) % challenges.length];
    if (!state.category || state.category === daily.category) return daily;
    const pool = challenges.filter(c => c.category === state.category);
    return pool[((number(d) % pool.length) + pool.length) % pool.length];
  }
  function challengeText(c) { return locales[state.language].challenges[c.id - 1] || c.en; }
  function status(msg) { if ($("status")) $("status").textContent = msg; }
  function theme() {
    const mode = state.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    document.documentElement.dataset.theme = mode;
    const b = $("theme-toggle");
    if (b) {
      b.textContent = mode === "dark" ? "☀" : "☾";
      b.setAttribute("aria-label",t(mode === "dark" ? "light" : "dark"));
      b.title = b.getAttribute("aria-label");
    }
  }
  function shareText() {
    return `${t("intro")}\n${challengeText(selected(today()))}\n${new URL("./",location.href).href}`;
  }

  // A searchable, keyboard-accessible language dialog shared by every page.
  const oldSelect = $("language");
  let languageButton, dialog, search, list, noResults;
  const englishNames = new Intl.DisplayNames(["en"],{type:"language"});
  const normalize = s => s.toLocaleLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
  function fillLanguages() {
    if (!list) return;
    const query = normalize(search.value.trim());
    list.replaceChildren();
    for (const code of codes) {
      const name = locales[code].name;
      let english;
      try { english = englishNames.of(code); } catch { english = code; }
      if (query && !normalize(name + " " + english + " " + code).includes(query)) continue;
      const b = document.createElement("button");
      b.type = "button"; b.className = "language-option";
      b.lang = code; b.textContent = name + (name === english ? "" : " · " + english);
      b.setAttribute("aria-pressed",String(code === state.language));
      b.addEventListener("click",() => {
        state.language = code;
        const ok = save(); dialog.close(); render(); status(ok ? "" : t("storage"));
      });
      list.append(b);
    }
    noResults.hidden = list.childElementCount > 0;
  }
  if (oldSelect) {
    languageButton = document.createElement("button");
    languageButton.type = "button"; languageButton.id = "language-button";
    languageButton.setAttribute("aria-haspopup","dialog");
    oldSelect.replaceWith(languageButton);
    document.querySelector('label[for="language"]')?.remove();
    dialog = document.createElement("dialog");
    dialog.className = "language-dialog";
    dialog.setAttribute("aria-labelledby","language-dialog-title");
    dialog.innerHTML = '<div class="dialog-heading"><h2 id="language-dialog-title"></h2><button type="button" id="close-languages"></button></div><label for="language-search" id="search-label"></label><input id="language-search" type="search" autocomplete="off"><div id="language-list" class="language-list"></div><p id="no-languages" role="status" hidden></p>';
    document.body.append(dialog);
    search = $("language-search"); list = $("language-list"); noResults = $("no-languages");
    $("close-languages").addEventListener("click",() => dialog.close());
    search.addEventListener("input",fillLanguages);
    languageButton.addEventListener("click",() => {
      search.value = ""; fillLanguages(); dialog.showModal(); search.focus();
    });
    dialog.addEventListener("close",() => languageButton.focus());
  }
  function render() {
    document.documentElement.lang = state.language;
    document.querySelectorAll("[data-i18n]").forEach(el => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll(".skip-link").forEach(el => { el.textContent = t("skip"); });
    if (languageButton) {
      languageButton.textContent = locales[state.language].name + " ▾";
      languageButton.setAttribute("aria-label",t("language") + ": " + locales[state.language].name);
      $("language-dialog-title").textContent = t("selectLanguage");
      $("close-languages").textContent = t("close");
      $("search-label").textContent = t("search");
      search.placeholder = t("search");
      noResults.textContent = t("noResults");
    }
    theme();
    const d = today(), c = selected(d), done = state.completed.includes(d);
    if ($("today-date")) $("today-date").textContent = format(d) + " · " + t("india");
    if ($("challenge-category")) $("challenge-category").textContent = t(c.category);
    if ($("challenge-text")) $("challenge-text").textContent = challengeText(c);
    if ($("done-button")) {
      $("done-button").disabled = done;
      $("done-button").textContent = t(done ? "completed" : "done");
    }
    document.querySelectorAll("[data-category]").forEach(b => {
      const cat = b.dataset.category;
      b.textContent = t(cat); b.disabled = done;
      b.setAttribute("aria-pressed",String(cat === c.category));
    });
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
        time.dateTime = date; time.textContent = format(date); li.append(time); $("history").append(li);
      });
    }
    if ($("empty-history")) $("empty-history").hidden = days.size > 0;
  }
  document.querySelectorAll("[data-category]").forEach(b => b.addEventListener("click",() => {
    if (state.completed.includes(today())) return;
    state.category = b.dataset.category;
    const ok = save(); render(); status(ok ? "" : t("storage"));
    const card = document.querySelector(".challenge");
    if (card) {
      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
      card.scrollIntoView({behavior:reduced ? "instant" : "smooth",block:"start"});
      card.focus({preventScroll:true});
    }
  }));
  document.querySelector(".category-picker")?.addEventListener("toggle",e => {
    if (e.currentTarget.open) {
      e.currentTarget.scrollIntoView({
        behavior:matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
        block:"nearest"
      });
    }
  });
  $("theme-toggle")?.addEventListener("click",() => {
    state.theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    const ok = save(); theme(); if (!ok) status(t("storage"));
  });
  $("done-button")?.addEventListener("click",() => {
    const d = today();
    if (!state.completed.includes(d)) {
      state.completed.push(d);
      const ok = save(); render(); status(t(ok ? "success" : "storage"));
    }
  });
  $("share-button")?.addEventListener("click",async () => {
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
  document.addEventListener("visibilitychange",() => { if (!document.hidden) checkDate(); });
  addEventListener("storage",e => { if (e.key === key || e.key === null) { state = read(); render(); } });
  matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change",() => { if (!state.theme) theme(); });
  render();
  if ("serviceWorker" in navigator && isSecureContext) {
    let controlled = Boolean(navigator.serviceWorker.controller);
    navigator.serviceWorker.addEventListener("controllerchange",() => {
      if (controlled) location.reload();
      controlled = true;
    });
    navigator.serviceWorker.register("./sw.js").then(reg => {
      // Check periodically while online, including installed app windows.
      const update = () => { if (navigator.onLine) reg.update().catch(() => {}); };
      update(); setInterval(update,60 * 60 * 1000);
      addEventListener("online",update);
      document.addEventListener("visibilitychange",() => { if (!document.hidden) update(); });
    }).catch(console.warn);
  }
})();
