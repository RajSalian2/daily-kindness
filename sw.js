"use strict";
const PREFIX = "daily-kindness:" + self.registration.scope + ":";
const CACHE = PREFIX + "v11";
const files = ["./","./index.html","./calendar.html","./weekly.html","./badges.html","./settings.html",
  "./about.html","./poster.html","./styles.css","./motion.js","./navigation.js","./views.js","./progress.js","./images.js",
  "./share-card.js","./extra-ui.js","./reflection.js","./app.js","./challenges.js","./challenge-archive.js","./languages.js","./locales/en.js","./print.js","./manifest.webmanifest","./assets/icon-192.png",
  "./assets/icon-512.png","./assets/social-preview.png","./assets/site-qr.svg"];
self.addEventListener("install", e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await c.addAll(files.map(f => new Request(new URL(f,self.registration.scope),{cache:"reload"})));
    // Carry previously used languages forward, refreshing their files when possible.
    for (const name of await caches.keys()) {
      if (!name.startsWith(PREFIX) || name === CACHE) continue;
      const old = await caches.open(name);
      for (const request of await old.keys()) {
        if (!isLanguageFile(request.url)) continue;
        try {
          const fresh = await fetch(request.url,{cache:"reload"});
          if (!fresh.ok) throw new Error("Language unavailable");
          await c.put(request.url,fresh);
        } catch {
          const saved = await old.match(request);
          if (saved) await c.put(request,saved);
        }
      }
    }
    await self.skipWaiting();
  })());
});
self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    await Promise.all((await caches.keys()).filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});
function isLanguageFile(url) {
  const base = new URL("./locales/",self.registration.scope).href;
  return url.startsWith(base) && /^[A-Za-z]{2,3}(?:-[A-Za-z]{2,4})?\.js$/.test(url.slice(base.length));
}
self.addEventListener("message", e => {
  if (e.data?.type !== "CACHE_LANGUAGE" || typeof e.data.code !== "string") return;
  const url = new URL("./locales/" + e.data.code + ".js",self.registration.scope).href;
  if (!isLanguageFile(url)) return;
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    if (!await cache.match(url)) {
      const response = await fetch(url);
      if (response.ok) await cache.put(url,response);
    }
  })().catch(() => {}));
});
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || !r.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const hit = await c.match(r,{ignoreSearch:true});
    if (hit) return hit;
    try {
      const response = await fetch(r);
      if (response.ok && isLanguageFile(r.url)) await c.put(r,response.clone());
      return response;
    }
    catch {
      if (r.mode === "navigate") return (await c.match(new URL("./index.html",self.registration.scope))) || Response.error();
      return Response.error();
    }
  })());
});
