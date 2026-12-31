"use strict";
// Page-specific views use the same saved records as Today.
window.KindnessViews = (() => {
  let monthOffset = 0, weekOffset = 0, context, shownMonth = "";
  const $ = id => document.getElementById(id);
  function addDays(date,n) { return context.dateAt(context.number(date) + n); }
  function label(date,options) {
    try {
      return new Intl.DateTimeFormat(context.state.language,{timeZone:"UTC",...options})
        .format(new Date(date + "T00:00:00Z"));
    } catch { return date; }
  }
  function calendar() {
    const grid = $("calendar-grid");
    if (!grid) return;
    const {today,state,t,dateAt,number,progress} = context;
    const now = today();
    const [year,month] = now.split("-").map(Number);
    const firstDate = new Date(Date.UTC(year,month - 1 + monthOffset,1));
    const first = firstDate.toISOString().slice(0,10);
    const next = new Date(Date.UTC(firstDate.getUTCFullYear(),firstDate.getUTCMonth() + 1,1)).toISOString().slice(0,10);
    const firstDone = state.completed.map(r => r.date).sort()[0];
    const done = new Set(state.completed.map(r => r.date));
    $("calendar-month").textContent = label(first,{month:"long",year:"numeric"});
    grid.replaceChildren();
    // Monday is the first column.
    const weekday = (firstDate.getUTCDay() + 6) % 7;
    for (let i=0;i<7;i++) {
      const head = document.createElement("div");
      head.className = "calendar-heading";
      head.textContent = label(addDays("2024-01-01",i),{weekday:"short"});
      grid.append(head);
    }
    for (let i=0;i<weekday;i++) {
      const blank = document.createElement("div");
      blank.setAttribute("aria-hidden","true"); grid.append(blank);
    }
    for (let n=number(first);n<number(next);n++) {
      const date = dateAt(n), cell = document.createElement("div");
      const kind = done.has(date) ? "done" : progress.freezes.has(date) ? "frozen" :
        firstDone && date >= firstDone && date < now ? "missed" : "neutral";
      cell.className = "calendar-day " + kind;
      cell.textContent = label(date,{day:"numeric"});
      const description = t(kind === "done" ? "doneDay" : kind === "frozen" ? "frozen" :
        kind === "missed" ? "missed" : "neutralDay");
      cell.setAttribute("role","group");
      cell.setAttribute("aria-label",label(date,{dateStyle:"full"}) + " · " + description);
      cell.title = description;
      if (date === now) cell.setAttribute("aria-current","date");
      grid.append(cell);
    }
    $("next-month").disabled = monthOffset >= 0;
    if (first !== shownMonth) {
      KindnessMotion.calendar(grid,shownMonth ? (first > shownMonth ? 1 : -1) : 0);
      shownMonth = first;
    }
  }
  function weekly() {
    const chart = $("weekly-chart");
    if (!chart) return;
    const {today,state,t} = context;
    const now = today();
    const weekday = (new Date(now + "T00:00:00Z").getUTCDay() + 6) % 7;
    const first = addDays(now,-weekday + weekOffset * 7);
    const done = new Set(state.completed.map(r => r.date));
    $("week-range").textContent = label(first,{day:"numeric",month:"short"}) + " – " +
      label(addDays(first,6),{day:"numeric",month:"short",year:"numeric"});
    chart.replaceChildren();
    let total = 0;
    for (let i=0;i<7;i++) {
      const date = addDays(first,i), completed = done.has(date);
      if (completed) total++;
      const row = document.createElement("div"), name = document.createElement("span");
      const track = document.createElement("div"), bar = document.createElement("div");
      row.className = "chart-row"; track.className = "chart-track";
      bar.className = "chart-bar" + (completed ? " filled" : "");
      name.textContent = label(date,{weekday:"short"});
      track.setAttribute("aria-label",completed ? t("doneDay") : t("noAct"));
      track.append(bar); row.append(name,track); chart.append(row);
    }
    $("week-total").textContent = total.toLocaleString(state.language);
    $("next-week").disabled = weekOffset >= 0;
    KindnessMotion.chart(chart);
  }
  function badges() {
    const list = $("badge-list");
    if (!list) return;
    const {state,t,number} = context;
    const dates = [...new Set(state.completed.map(r => r.date))].sort();
    const best = context.progress.best;
    const definitions = [
      {label:t("firstAct"),value:dates.length,target:1},
      ...[3,7,30,100,365].map(n => ({label:t("streak") + " · " + n,value:best,target:n})),
      ...["family","friends","community","environment","self"].map(cat => ({
        label:t(cat) + " · 10",value:state.completed.filter(r => r.category === cat).length,target:10
      }))
    ];
    list.replaceChildren();
    definitions.forEach(b => {
      const item=document.createElement("article"), title=document.createElement("h3");
      const progress=document.createElement("progress"), text=document.createElement("p");
      item.className="badge-item"; title.textContent=b.label;
      progress.max=b.target; progress.value=Math.min(b.value,b.target);
      progress.setAttribute("aria-label",b.label);
      text.textContent = (b.value >= b.target ? t("unlocked") : t("inProgress")) +
        " · " + Math.min(b.value,b.target) + "/" + b.target;
      item.append(title,progress,text);
      if (b.value >= b.target) {
        const share = document.createElement("button");
        share.type = "button"; share.textContent = t("shareImage");
        share.addEventListener("click",() => shareImage({
          title:b.label,subtitle:t("unlocked"),badge:true
        },"daily-kindness-badge.png"));
        item.append(share);
      }
      list.append(item);
    });
  }
  function render(ctx) {
    context = ctx;
    calendar(); weekly(); badges();
    if ($("settings-theme")) $("settings-theme").value = ctx.state.theme || "system";
  }
  function bind() {
    $("prev-month")?.addEventListener("click",() => { monthOffset--; calendar(); });
    $("next-month")?.addEventListener("click",() => { if (monthOffset < 0) monthOffset++; calendar(); });
    $("prev-week")?.addEventListener("click",() => { weekOffset--; weekly(); });
    $("next-week")?.addEventListener("click",() => { if (weekOffset < 0) weekOffset++; weekly(); });
    $("settings-language")?.addEventListener("click",() => $("language-button")?.click());
    $("share-week")?.addEventListener("click",() => {
      const {today,state,t} = context, now = today();
      const weekday = (new Date(now + "T00:00:00Z").getUTCDay() + 6) % 7;
      const first = addDays(now,-weekday + weekOffset * 7);
      const done = new Set(state.completed.map(r => r.date));
      const bars = Array.from({length:7},(_,i) => {
        const date = addDays(first,i);
        return {label:label(date,{weekday:"short"}),done:done.has(date)};
      });
      shareImage({
        title:t("navWeekly"),subtitle:$("week-range").textContent + " · " + $("week-total").textContent,
        bars
      },"daily-kindness-week.png");
    });
  }
  async function shareImage(data,filename) {
    try {
      const result = await KindnessImages.share(data,filename);
      if (result !== "cancelled") context.status(context.t(result === "shared" ? "sharedImage" : "imageDownloaded"));
    } catch { context.status(context.t("imageFailed")); }
  }
  return {render,bind};
})();
