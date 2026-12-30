/* Offline-Cache nur für Stokkie (räumt nur eigene Caches auf). Aufnahmen liegen getrennt und bleiben bei Updates erhalten. */
const V = "stokkie-v1", A = "stokkie-audio-v1";
const SHELL = ["./", "index.html", "style.css", "app.js", "engine.js", "meerkat.js", "speech.js", "social.js", "vendor/lib.js", "vendor/rubik.woff2", "kurs.json", "scene.svg", "manifest.webmanifest", "icon-192.png", "apple-touch-icon.png", "favicon-32.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("stokkie-") && k !== V && k !== A).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const req = e.request; if (req.method !== "GET") return;
  const url = new URL(req.url), scope = new URL(self.registration.scope);
  if (url.origin !== location.origin || !url.pathname.startsWith(scope.pathname)) return;
  if (url.pathname.includes("/audio/")) { // Aufnahmen ändern sich nie: Cache zuerst
    e.respondWith(caches.open(A).then(c => c.match(req.url).then(hit => hit || fetch(req.url).then(r => { if (r.status === 200) c.put(req.url, r.clone()); return r; })))); return;
  }
  e.respondWith(fetch(req).then(r => { if (r.ok) { const c = r.clone(); caches.open(V).then(ca => ca.put(req, c)); } return r; }).catch(() => caches.open(V).then(c => c.match(req, { ignoreSearch: true }))));
});
