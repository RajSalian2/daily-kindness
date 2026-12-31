"use strict";
(() => {
  const toggle = document.getElementById("menu-toggle");
  if (!toggle) return;
  // The sidebar links also serve as the mobile drawer's navigation.
  const sidebarNav = document.querySelector(".site-sidebar .site-navigation");
  if (!sidebarNav) return;
  const drawer = document.createElement("dialog");
  drawer.id = "nav-drawer";
  drawer.className = "nav-drawer";
  drawer.setAttribute("aria-labelledby","drawer-title");
  drawer.innerHTML = '<div class="drawer-header"><h2 id="drawer-title" data-i18n="navigation">Navigation</h2><button type="button" id="close-drawer" data-i18n="close">Close</button></div>';
  const nav = sidebarNav.cloneNode(true);
  nav.querySelectorAll("a").forEach((link,i) => link.style.setProperty("--order",i));
  drawer.append(nav);
  const languageSlot = document.createElement("div");
  languageSlot.className = "sidebar-language drawer-language";
  drawer.append(languageSlot);
  document.body.append(drawer);
  toggle.setAttribute("aria-controls",drawer.id);
  toggle.addEventListener("click",() => {
    drawer.showModal();
    toggle.setAttribute("aria-expanded","true");
  });
  let closing = false;
  function closeDrawer(after) {
    if (closing) return;
    closing = true;
    function finish() {
      drawer.classList.remove("is-closing");
      if (drawer.open) drawer.close();
      closing = false;
      after?.();
    }
    if (KindnessMotion.reduced() || !window.CSS?.supports("animation-name","drawer-close")) {
      finish(); return;
    }
    drawer.classList.add("is-closing");
    setTimeout(finish,300);
  }
  drawer.querySelector("button").addEventListener("click",() => closeDrawer());
  drawer.addEventListener("cancel",e => { e.preventDefault(); closeDrawer(); });
  drawer.addEventListener("click",e => {
    if (e.target === drawer) closeDrawer();
  });
  nav.addEventListener("click",e => {
    const link=e.target.closest("a");
    if (!link || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    closeDrawer(() => location.assign(link.href));
  });
  drawer.addEventListener("close",() => {
    toggle.setAttribute("aria-expanded","false");
    toggle.focus();
  });
  const desktop = matchMedia("(min-width: 900px)");
  desktop.addEventListener?.("change",e => { if (e.matches && drawer.open) drawer.close(); });
})();
