/* App-shell cache. Bump VERSION when files change. API calls are never cached. */
const VERSION = "getsetgo-v4";
const SHELL = ["./","index.html","css/style.css","js/config.js","js/geo.js","js/data.js","js/bandit.js","js/advisor.js","js/lastmile.js","js/app.js","js/pwa.js","manifest.webmanifest","icons/icon.svg"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin || url.pathname.startsWith("/api/")) return; // Open-Meteo / TfL go straight to network
  e.respondWith(
    caches.match(req).then(hit => hit || fetch(req).then(res => {
      const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); return res;
    }).catch(() => req.mode === "navigate" ? caches.match("index.html") : undefined))
  );
});
