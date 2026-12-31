"use strict";
const PREFIX = "daily-kindness:" + self.registration.scope + ":";
const CACHE = PREFIX + "v2";
const files = ["./","./index.html","./about.html","./poster.html","./styles.css",
  "./app.js","./challenges.js","./locales.js","./print.js","./manifest.webmanifest","./assets/icon-192.png",
  "./assets/icon-512.png","./assets/social-preview.png","./assets/site-qr.svg"];
self.addEventListener("install", e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await c.addAll(files.map(f => new Request(new URL(f,self.registration.scope),{cache:"reload"})));
    await self.skipWaiting();
  })());
});
self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    await Promise.all((await caches.keys()).filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || !r.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const hit = await c.match(r,{ignoreSearch:true});
    if (hit) return hit;
    try { return await fetch(r); }
    catch {
      if (r.mode === "navigate") return (await c.match(new URL("./index.html",self.registration.scope))) || Response.error();
      return Response.error();
    }
  })());
});
