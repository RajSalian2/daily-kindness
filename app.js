"use strict";
(async () => {
  const key = "daily-kindness-v1", day = 86400000;
  const $ = id => document.getElementById(id);
  const categories = ["family","friends","community","environment","self"];
  const locales = KINDNESS_LOCALE_DATA;
  const codes = Object.keys(KINDNESS_LANGUAGES);
  const loads = new Map();
  function loadLocale(code) {
    if (!codes.includes(code)) return Promise.reject(new Error("Unknown language"));
    if (locales[code]) return Promise.resolve(locales[code]);
    if (loads.has(code)) return loads.get(code);
    const promise = new Promise((resolve,reject) => {
      const script = document.createElement("script");
      script.src = "./locales/" + encodeURIComponent(code) + ".js";
      script.onload = () => {
        script.remove();
        if (locales[code]) resolve(locales[code]);
        else reject(new Error("Language file was empty"));
      };
      script.onerror = () => { script.remove(); reject(new Error("Language unavailable")); };
      document.head.append(script);
    });
    loads.set(code,promise);
    promise.catch(() => loads.delete(code));
    return promise;
  }
  function validDate(d) {
    return typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d) &&
      Number.isFinite(number(d)) && dateAt(number(d)) === d;
  }
  function readRecords(records) {
    const byId = new Map();
    if (!Array.isArray(records)) return [];
    for (const entry of records) {
      const date = typeof entry === "string" ? entry : entry?.date;
      if (!validDate(date)) continue;
      const id = typeof entry === "object" && entry ? entry.challengeId : null;
      const cat = typeof entry === "object" && entry ? entry.category : null;
      const record = {
        date,
        challengeId:Number.isInteger(id) && challenges.some(c => c.id === id) ? id : null,
        category:categories.includes(cat) ? cat : null,
        contentVersion:entry?.contentVersion === 2 ? 2 : 1,
        entryId:typeof entry?.entryId === "string" && entry.entryId.length <= 100
          ? entry.entryId : "daily:" + date,
        time:typeof entry?.time === "string" && Number.isFinite(Date.parse(entry.time))
          ? entry.time : null,
        type:entry?.type === "bonus" ? "bonus" : "daily"
      };
      if (typeof entry?.reflection === "string") {
        const reflection = entry.reflection.replace(/[\r\n]+/g," ").trim().slice(0,160);
        if (reflection) record.reflection = reflection;
      }
      if (!byId.has(record.entryId)) byId.set(record.entryId,record);
    }
    return [...byId.values()];
  }
  function read() {
    try {
      const s = JSON.parse(localStorage.getItem(key)) || {};
      return {
        language:codes.includes(s.language) ? s.language : "en",
        theme:["light","dark"].includes(s.theme) ? s.theme : null,
        category:categories.includes(s.category) && s.categoryDate === today() ? s.category : null,
        categoryDate:validDate(s.categoryDate) ? s.categoryDate : null,
        completed:readRecords(s.completed),
        reminderTime:/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(s.reminderTime) ? s.reminderTime : "09:00",
        swap:validDate(s.swap?.date) && challenges.some(c => c.id === s.swap.challengeId)
          ? {date:s.swap.date,challengeId:s.swap.challengeId} : null,
        bonus:s.bonus?.date === today() && challenges.some(c => c.id === s.bonus.challengeId)
          ? {date:s.bonus.date,challengeId:s.bonus.challengeId,
            entryId:typeof s.bonus.entryId === "string" ? s.bonus.entryId : null} : null
      };
    } catch { return {language:"en",theme:null,category:null,categoryDate:null,completed:[],swap:null,reminderTime:"09:00"}; }
  }
  let state = read();
  let swapping = false;
  await loadLocale("en");
  try { await loadLocale(state.language); }
  catch { state.language = "en"; }
  const t = k => locales[state.language].ui[k] || KindnessExtra[state.language]?.[k] ||
    KindnessExtra.en[k] || locales.en.ui[k] || k;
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
  function dailySelected(d) {
    const completed = state.completed.find(r => r.date === d && r.type === "daily");
    if (completed?.challengeId) return challenges.find(c => c.id === completed.challengeId);
    const daily = challenges[((number(d) % challenges.length) + challenges.length) % challenges.length];
    const swapped = state.swap?.date === d && challenges.find(c => c.id === state.swap.challengeId);
    if (swapped && (!state.category || state.categoryDate !== d || swapped.category === state.category)) return swapped;
    if (!state.category || state.categoryDate !== d || state.category === daily.category) return daily;
    const pool = challenges.filter(c => c.category === state.category);
    return pool[((number(d) % pool.length) + pool.length) % pool.length];
  }
  function selected(d) {
    if (state.bonus?.date === d) return challenges.find(c => c.id === state.bonus.challengeId);
    return dailySelected(d);
  }
  function activeRecord(d) {
    if (state.bonus?.date === d) return state.completed.find(r => r.entryId === state.bonus.entryId);
    return state.completed.find(r => r.date === d && r.type === "daily");
  }
  function nextBonus(d) {
    const cat = state.categoryDate === d && state.category ? state.category : selected(d).category;
    const pool = challenges.filter(c => c.category === cat);
    const used = new Set();
    let last = null;
    const ordered=[...state.completed].sort((a,b) =>
      a.date.localeCompare(b.date) || (a.time || "").localeCompare(b.time || "") ||
      (a.type === b.type ? 0 : a.type === "daily" ? -1 : 1));
    for (const r of ordered) {
      if (!pool.some(c => c.id === r.challengeId)) continue;
      if (used.size === pool.length) used.clear();
      used.add(r.challengeId); last = r.challengeId;
    }
    if (used.size === pool.length) used.clear();
    const start = pool.findIndex(c => c.id === last);
    for (let i=1;i<=pool.length;i++) {
      const c = pool[(start + i + pool.length) % pool.length];
      if (!used.has(c.id)) return c;
    }
    return pool[0];
  }
  function openReflection(record,button) {
    if (!record) return;
    KindnessReflection.open(record,button,t,(r,text) => {
      if (text) r.reflection = text; else delete r.reflection;
      const ok=save(); render();
      status(ok ? t(text ? "reflectionSaved" : "reflectionDeleted") : t("storage"));
    });
  }
  function challengeText(c,record) {
    const original=record?.contentVersion !== 2 && record?.challengeId === c.id
      ? window.KindnessArchive?.[c.id] : null;
    if (original) return state.language === "hi" ? original.hi : original.en;
    return locales[state.language].challenges[c.id - 1] || c.en;
  }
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

  // A searchable, keyboard-accessible language dialog shared by every page.
  const oldSelect = $("language");
  let languageButton, dialog, search, list, noResults, languageOpener;
  const englishNames = new Intl.DisplayNames(["en"],{type:"language"});
  const normalize = s => s.toLocaleLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
  function fillLanguages() {
    if (!list) return;
    const query = normalize(search.value.trim());
    list.replaceChildren();
    for (const code of codes) {
      const name = KINDNESS_LANGUAGES[code].name;
      let english;
      try { english = englishNames.of(code); } catch { english = code; }
      if (query && !normalize(name + " " + english + " " + code).includes(query)) continue;
      const b = document.createElement("button");
      b.type = "button"; b.className = "language-option";
      b.lang = code; b.textContent = name + (name === english ? "" : " · " + english);
      b.setAttribute("aria-pressed",String(code === state.language));
      b.addEventListener("click",async () => {
        try { await loadLocale(code); }
        catch {
          noResults.hidden = false;
          noResults.textContent = "Language unavailable offline. Connect to the internet and try again.";
          return;
        }
        state.language = code;
        cacheLanguage(code);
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
    const label = document.querySelector('label[for="language"]');
    if (label) { label.removeAttribute("for"); label.id = "sidebar-language-label"; }
    languageButton.setAttribute("aria-labelledby","sidebar-language-label language-button");
    const slot = document.querySelector(".drawer-language");
    let drawerButton;
    if (slot && label) {
      slot.append(label.cloneNode(true));
      slot.firstChild.id = "drawer-language-label";
      drawerButton = languageButton.cloneNode(true);
      drawerButton.id = "drawer-language-button";
      drawerButton.setAttribute("aria-labelledby","drawer-language-label drawer-language-button");
      slot.append(drawerButton);
    }
    dialog = document.createElement("dialog");
    dialog.className = "language-dialog";
    dialog.setAttribute("aria-labelledby","language-dialog-title");
    dialog.innerHTML = '<div class="dialog-heading"><h2 id="language-dialog-title"></h2><button type="button" id="close-languages"></button></div><label for="language-search" id="search-label"></label><input id="language-search" type="search" autocomplete="off"><div id="language-list" class="language-list"></div><p id="no-languages" role="status" hidden></p>';
    document.body.append(dialog);
    search = $("language-search"); list = $("language-list"); noResults = $("no-languages");
    $("close-languages").addEventListener("click",() => dialog.close());
    search.addEventListener("input",fillLanguages);
    const openLanguages = e => {
      languageOpener = document.activeElement === document.body ? e.currentTarget : document.activeElement;
      search.value = ""; fillLanguages(); dialog.showModal(); search.focus();
    };
    languageButton.addEventListener("click",openLanguages);
    drawerButton?.addEventListener("click",openLanguages);
    dialog.addEventListener("close",() => languageOpener?.focus());
  }
  function render() {
    document.documentElement.lang = state.language;
    document.documentElement.dir = KINDNESS_LANGUAGES[state.language].dir;
    document.querySelectorAll("[data-i18n]").forEach(el => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll("[data-i18n-aria]").forEach(el => {
      el.setAttribute("aria-label",t(el.dataset.i18nAria));
    });
    document.querySelectorAll(".skip-link").forEach(el => { el.textContent = t("skip"); });
    if (languageButton) {
      languageButton.textContent = KINDNESS_LANGUAGES[state.language].name + " ▾";
      languageButton.setAttribute("aria-label",t("language") + ": " + KINDNESS_LANGUAGES[state.language].name);
      const drawerButton = $("drawer-language-button");
      if (drawerButton) drawerButton.textContent = languageButton.textContent;
      $("language-dialog-title").textContent = t("selectLanguage");
      $("close-languages").textContent = t("close");
      $("search-label").textContent = t("search");
      search.placeholder = t("search");
      noResults.textContent = t("noResults");
    }
    theme();
    const d = today(), c = selected(d), record = activeRecord(d), done = Boolean(record);
    if (state.categoryDate && state.categoryDate !== d) {
      state.category = null; state.categoryDate = null; save();
    }
    if (state.swap && state.swap.date !== d) { state.swap = null; save(); }
    if ($("today-date")) $("today-date").textContent = format(d) + " · " + t("india");
    if ($("challenge-category")) $("challenge-category").textContent = t(c.category);
    if ($("challenge-text")) $("challenge-text").textContent = challengeText(c,record);
    if ($("done-button")) {
      $("done-button").disabled = done;
      $("done-button").textContent = t(done ? "completed" : "done");
    }
    $("completion-tick")?.toggleAttribute("hidden",!done);
    document.querySelectorAll("[data-category]").forEach(b => {
      const cat = b.dataset.category;
      b.textContent = t(cat);
      // After the daily act, categories choose the next bonus category.
      b.disabled = swapping;
      b.setAttribute("aria-pressed",String(cat === "all" ? !state.category : cat === state.category));
    });
    const progress = KindnessProgress.summarize(state.completed,d);
    window.KindnessCard?.update({
      date:format(d),category:t(c.category),challenge:challengeText(c,record),
      streak:progress.current.toLocaleString(state.language),streakLabel:t("cardStreak"),
      site:new URL("./",location.href).href,rtl:document.documentElement.dir === "rtl",
      language:state.language
    },t);
    if ($("streak")) $("streak").textContent = progress.current;
    if ($("streak-flame")) $("streak-flame").classList.toggle("active",progress.current > 0);
    if ($("freeze-balance")) $("freeze-balance").textContent = progress.balance;
    if ($("reminder-time")) $("reminder-time").value = state.reminderTime;
    const dailyDone = state.completed.some(r => r.date === d && r.type === "daily");
    if ($("swap-button")) {
      $("swap-button").hidden = dailyDone;
      $("swap-button").disabled = dailyDone || state.swap?.date === d;
    }
    if ($("another-button")) {
      $("another-button").hidden = !dailyDone || !done;
      $("another-button").textContent = t("doAnother");
    }
    if ($("reflection-button")) {
      $("reflection-button").hidden = !record;
      $("reflection-button").textContent = t(record?.reflection ? "editReflection" : "addReflection");
    }
    if ($("total")) $("total").textContent = state.completed.length;
    window.KindnessViews?.render({state,t,today,number,dateAt,format,day,progress,status,
      recordText:r => {
        const c=challenges.find(c => c.id === r.challengeId);
        return c ? challengeText(c,r) : t("dailyAct");
      }, openReflection});
  }
  document.querySelectorAll("[data-category]").forEach(b => b.addEventListener("click",() => {
    if (swapping) return;
    state.category = b.dataset.category === "all" ? null : b.dataset.category;
    state.categoryDate = state.category ? today() : null;
    const ok = save(); render(); status(ok ? "" : t("storage"));
    const card = document.querySelector(".challenge");
    if (card && !state.completed.some(r => r.date === today() && r.type === "daily")) {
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
  $("theme-toggle")?.addEventListener("click",e => {
    KindnessMotion.theme(e.currentTarget,() => {
      state.theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      const ok = save(); theme(); if (!ok) status(t("storage"));
    });
  });
  $("settings-theme")?.addEventListener("change",e => {
    state.theme = ["light","dark"].includes(e.target.value) ? e.target.value : null;
    const ok = save(); theme(); render(); status(ok ? "" : t("storage"));
  });
  $("done-button")?.addEventListener("click",() => {
    const d = today();
    if (!swapping && !activeRecord(d)) {
      const before = KindnessProgress.summarize(state.completed,d);
      const previousBadges = earnedBadges(d);
      const c = selected(d);
      const isBonus = state.bonus?.date === d;
      const entryId = isBonus
        ? "bonus:" + (globalThis.crypto?.randomUUID?.() || Date.now() + ":" + Math.random().toString(36).slice(2))
        : "daily:" + d;
      state.completed.push({entryId,date:d,time:new Date().toISOString(),challengeId:c.id,contentVersion:2,
        category:c.category,type:isBonus ? "bonus" : "daily"});
      if (isBonus) state.bonus.entryId=entryId;
      const ok = save(); render(); status(t(ok ? "success" : "storage"));
      const after = KindnessProgress.summarize(state.completed,d);
      KindnessMotion.done($("done-button"),$("completion-tick"));
      KindnessMotion.count($("streak"),before.current,after.current,n => n.toLocaleString(state.language));
      const newBadges = [...earnedBadges(d)].filter(([id]) => !previousBadges.has(id));
      if (newBadges.length) KindnessMotion.badge(newBadges[0][1],t("unlocked"));
    }
  });
  $("another-button")?.addEventListener("click",() => {
    const d=today();
    if (swapping || !activeRecord(d) || !state.completed.some(r => r.date === d && r.type === "daily")) return;
    const c=nextBonus(d);
    state.bonus={date:d,challengeId:c.id,entryId:null};
    const ok=save(); render(); status(ok ? "" : t("storage"));
    $("done-button")?.focus();
  });
  $("reflection-button")?.addEventListener("click",e => openReflection(activeRecord(today()),e.currentTarget));
  function earnedBadges(d) {
    const result = new Map();
    const best = KindnessProgress.summarize(state.completed,d).best;
    if (state.completed.length) result.set("first",t("firstAct"));
    for (const n of [3,7,30,100,365]) {
      if (best >= n) result.set("streak-" + n,t("streak") + " · " + n);
    }
    for (const cat of categories) {
      if (new Set(state.completed.filter(r => r.category === cat && r.challengeId !== null)
        .map(r => r.challengeId)).size >= 10) result.set(cat,t(cat) + " · 10");
    }
    return result;
  }
  $("swap-button")?.addEventListener("click",async () => {
    const d = today();
    if (swapping || state.swap?.date === d || state.completed.some(r => r.date === d)) return;
    swapping = true;
    const current = selected(d), pool = challenges.filter(c => c.category === current.category);
    const index = pool.findIndex(c => c.id === current.id);
    const next = pool[(index + 1) % pool.length];
    state.swap = {date:d,challengeId:next.id};
    const ok = save();
    try {
      await KindnessMotion.swap(document.querySelector(".challenge"),() => {
        render(); status(ok ? t("swapped") : t("storage"));
      });
    } finally { swapping = false; }
  });
  function download(blob,filename) {
    const url = URL.createObjectURL(blob), a = document.createElement("a");
    a.href=url; a.download=filename; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url),1000);
  }
  $("reminder-form")?.addEventListener("submit",e => {
    e.preventDefault();
    const time = $("reminder-time").value;
    if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time)) return;
    let start = Date.parse(today() + "T" + time + ":00+05:30");
    if (start <= Date.now()) start += day;
    const stamp = d => d.toISOString().replace(/[-:]/g,"").replace(/\.\d{3}/,"");
    const url = new URL("./",location.href).href;
    const uid = Date.now() + "-" + Math.random().toString(36).slice(2) + "@daily-kindness";
    const lines = ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Daily Kindness//Reminder//EN",
      "BEGIN:VEVENT","UID:" + uid,"DTSTAMP:" + stamp(new Date()),
      "DTSTART:" + stamp(new Date(start)),"DURATION:PT5M","RRULE:FREQ=DAILY",
      "SUMMARY:Daily Kindness","DESCRIPTION:" + url,"BEGIN:VALARM","ACTION:DISPLAY",
      "DESCRIPTION:Daily Kindness","TRIGGER:PT0M","END:VALARM","END:VEVENT","END:VCALENDAR",""];
    download(new Blob([lines.join("\r\n")],{type:"text/calendar;charset=utf-8"}),"daily-kindness-reminder.ics");
    state.reminderTime = time; save(); status(t("reminderDownloaded"));
  });
  $("export-backup")?.addEventListener("click",() => {
    const backup = {app:"Daily Kindness",version:1,exportedAt:new Date().toISOString(),data:state};
    download(new Blob([JSON.stringify(backup,null,2)],{type:"application/json"}),"daily-kindness-backup-" + today() + ".json");
    status(t("backupDownloaded"));
  });
  $("import-backup")?.addEventListener("change",async e => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      if (file.size > 5 * 1024 * 1024) throw new Error("File too large");
      const backup = JSON.parse(await file.text());
      if (backup.app !== "Daily Kindness" || backup.version !== 1 || !Array.isArray(backup.data?.completed)) {
        throw new Error("Invalid backup");
      }
      const incoming = readRecords(backup.data.completed).filter(r => r.date <= today());
      const language = codes.includes(backup.data.language) ? backup.data.language : state.language;
      if (!confirm(t("importConfirm"))) return;
      try { await loadLocale(language); state.language = language; cacheLanguage(language); } catch {}
      const merged = new Map(state.completed.map(r => [r.entryId,r]));
      for (const record of incoming) {
        const existing = merged.get(record.entryId);
        if (!existing) merged.set(record.entryId,record);
        else {
          if (existing.challengeId === null) existing.challengeId = record.challengeId;
          if (existing.category === null) existing.category = record.category;
          if (!existing.reflection && record.reflection) existing.reflection = record.reflection;
        }
      }
      state.completed = [...merged.values()];
      state.theme = ["light","dark"].includes(backup.data.theme) ? backup.data.theme : null;
      const time = backup.data.reminderTime;
      if (typeof time === "string" && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time)) state.reminderTime = time;
      const ok = save(); render(); status(ok ? t("imported") : t("storage"));
    } catch { status(t("invalidBackup")); }
    finally { e.target.value = ""; }
  });
  let displayed = today();
  function checkDate() {
    const d = today();
    if (d !== displayed) { displayed = d; render(); status(""); }
  }
  setInterval(checkDate,30000);
  document.addEventListener("visibilitychange",() => { if (!document.hidden) checkDate(); });
  addEventListener("storage",async e => {
    if (e.key !== key && e.key !== null) return;
    const next = read();
    try { await loadLocale(next.language); } catch { next.language = "en"; }
    state = next; cacheLanguage(state.language); render();
  });
  matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change",() => { if (!state.theme) theme(); });
  function cacheLanguage(code) {
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.ready.then(reg => {
      reg.active?.postMessage({type:"CACHE_LANGUAGE",code});
    }).catch(() => {});
  }
  // Save migrated records with unknown fields left explicitly null.
  save();
  window.KindnessViews?.bind();
  render();
  if ("serviceWorker" in navigator && isSecureContext) {
    let controlled = Boolean(navigator.serviceWorker.controller);
    navigator.serviceWorker.addEventListener("controllerchange",() => {
      if (controlled) location.reload();
      controlled = true;
    });
    navigator.serviceWorker.register("./sw.js").then(reg => {
      cacheLanguage(state.language);
      // Check periodically while online, including installed app windows.
      const update = () => { if (navigator.onLine) reg.update().catch(() => {}); };
      update(); setInterval(update,60 * 60 * 1000);
      addEventListener("online",update);
      document.addEventListener("visibilitychange",() => { if (!document.hidden) update(); });
    }).catch(console.warn);
  }
})();
