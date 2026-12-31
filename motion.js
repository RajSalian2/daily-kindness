"use strict";
// Every effect is optional. The app performs its action even without animation APIs.
window.KindnessMotion = (() => {
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canAnimate = el => el && typeof el.animate === "function" && !reduced();
  const counters = new WeakMap(), observers = new WeakMap();
  let themeTransition;

  async function swap(card,change) {
    if (!canAnimate(card)) { change(); return; }
    let first, second, changed=false;
    card.classList.add("is-flipping");
    try {
      first=card.animate([{transform:"perspective(900px) rotateY(0deg)"},{transform:"perspective(900px) rotateY(90deg)"}],
        {duration:225,easing:"ease-in",fill:"forwards"});
      await first.finished;
      change(); changed=true;
      second=card.animate([{transform:"perspective(900px) rotateY(-90deg)"},{transform:"perspective(900px) rotateY(0deg)"}],
        {duration:225,easing:"ease-out"});
      first.cancel();
      await second.finished;
    } catch {
      if (!changed) change();
    } finally {
      first?.cancel(); second?.cancel(); card.classList.remove("is-flipping");
    }
  }
  function count(el,from,to,format=String) {
    if (!el) return;
    const prior=counters.get(el);
    if (prior) cancelAnimationFrame(prior);
    if (reduced() || !window.requestAnimationFrame || from === to) {
      el.textContent=format(to); return;
    }
    const start=performance.now(), duration=550;
    function frame(now) {
      const p=Math.min(1,(now-start)/duration);
      el.textContent=format(Math.round(from+(to-from)*(1-Math.pow(1-p,3))));
      if (p < 1) counters.set(el,requestAnimationFrame(frame));
      else { counters.delete(el); el.textContent=format(to); }
    }
    counters.set(el,requestAnimationFrame(frame));
  }
  function done(button,tick) {
    if (tick) {
      tick.removeAttribute("hidden");
      if (!reduced()) {
        tick.classList.remove("tick-playing");
        void tick.getBoundingClientRect();
        tick.classList.add("tick-playing");
      }
    }
    if (!canAnimate(button)) return;
    const rect=button.getBoundingClientRect(), layer=document.createElement("div");
    layer.className="confetti-layer"; layer.setAttribute("aria-hidden","true");
    document.body.append(layer);
    const colors=["#176b50","#8fe0b6","#f3bd50","#ef7991","#75bde8"];
    for (let i=0;i<28;i++) {
      const piece=document.createElement("i");
      piece.style.background=colors[i%colors.length];
      piece.style.left=(rect.left+rect.width/2)+"px";
      piece.style.top=(rect.top+rect.height/2)+"px";
      layer.append(piece);
      const x=(Math.random()-.5)*Math.min(innerWidth,650);
      const y=70+Math.random()*240, lift=70+Math.random()*150;
      piece.animate([
        {transform:"translate(0,0) rotate(0)",opacity:1},
        {transform:`translate(${x*.55}px,-${lift}px) rotate(${x}deg)`,opacity:1,offset:.4},
        {transform:`translate(${x}px,${y}px) rotate(${x*3}deg)`,opacity:0}
      ],{duration:1000,easing:"ease-out"});
    }
    setTimeout(() => layer.remove(),1100);
  }
  function badge(title,unlocked) {
    const toast=document.createElement("div");
    toast.className="badge-toast"; toast.setAttribute("role","status");
    const strong=document.createElement("strong"), text=document.createElement("span");
    strong.textContent=title; text.textContent=unlocked;
    toast.append(strong,text); document.body.append(toast);
    setTimeout(() => toast.remove(),2400);
  }
  function calendar(grid,direction) {
    if (reduced()) return;
    const sign=document.documentElement.dir === "rtl" ? -1 : 1;
    if (direction && canAnimate(grid)) {
      grid.animate([{transform:`translateX(${direction*sign*16}px)`,opacity:0},
        {transform:"translateX(0)",opacity:1}],{duration:280,easing:"ease-out"});
    }
    grid.querySelectorAll(".calendar-day.done").forEach((cell,i) => {
      if (canAnimate(cell)) cell.animate([
        {transform:"scale(.7)",opacity:0},{transform:"scale(1)",opacity:1}
      ],{duration:220,delay:i*20,easing:"ease-out",fill:"backwards"});
    });
  }
  function chart(el) {
    observers.get(el)?.disconnect();
    if (reduced() || !("IntersectionObserver" in window)) return;
    const observer=new IntersectionObserver(entries => {
      if (!entries.some(e => e.isIntersecting)) return;
      observer.disconnect();
      el.querySelectorAll(".chart-bar.filled").forEach(bar => {
        if (canAnimate(bar)) bar.animate([{transform:"scaleX(0)"},{transform:"scaleX(1)"}],
          {duration:500,easing:"ease-out"});
      });
    },{threshold:.15});
    observers.set(el,observer); observer.observe(el);
  }
  function theme(button,change) {
    if (reduced() || !document.startViewTransition) { change(); return; }
    themeTransition?.skipTransition();
    const rect=button.getBoundingClientRect();
    const x=rect.left+rect.width/2, y=rect.top+rect.height/2;
    const radius=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
    const root=document.documentElement;
    root.style.setProperty("--reveal-x",x+"px");
    root.style.setProperty("--reveal-y",y+"px");
    root.style.setProperty("--reveal-radius",radius+"px");
    root.classList.add("theme-transition");
    let transition;
    try { transition=document.startViewTransition(change); }
    catch { root.classList.remove("theme-transition"); change(); return; }
    themeTransition=transition;
    transition.finished.catch(() => {}).finally(() => {
      if (themeTransition === transition) {
        root.classList.remove("theme-transition"); themeTransition=null;
      }
    });
  }
  return {reduced,swap,count,done,badge,calendar,chart,theme};
})();
