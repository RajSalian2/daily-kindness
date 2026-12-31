"use strict";
// Dates are India calendar dates represented as UTC day numbers for arithmetic.
window.KindnessProgress = (() => {
  const day = 86400000;
  const number = d => Math.floor(Date.parse(d + "T00:00:00Z") / day);
  const dateAt = n => new Date(n * day).toISOString().slice(0,10);
  function summarize(records,today) {
    const end = number(today);
    const dates = [...new Set(records.map(r => r.date))]
      .filter(d => Number.isFinite(number(d)) && number(d) <= end)
      .map(number).sort((a,b) => a-b);
    const freezes = new Set();
    let balance=0, run=0, best=0, actsInRun=0, last=null;
    function fillUntil(next) {
      if (last === null || next <= last + 1) return;
      const gap = next - last - 1;
      const used = run > 0 ? Math.min(gap,balance) : 0;
      for (let i=1;i<=used;i++) freezes.add(dateAt(last + i));
      balance -= used; run += used; best = Math.max(best,run);
      if (used < gap) { run = 0; actsInRun = 0; }
      last = next - 1;
    }
    for (const n of dates) {
      fillUntil(n);
      run++; actsInRun++; last=n;
      if (actsInRun % 7 === 0) balance = Math.min(2,balance + 1);
      best = Math.max(best,run);
    }
    // Today can still be completed, so only fill gaps through yesterday.
    fillUntil(end);
    return {balance,current:run,best,freezes};
  }
  return {summarize};
})();
