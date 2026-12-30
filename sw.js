// Hält die App offline bereit. Die Version setzt tests/version.py nach jeder Änderung an den Dateien.
const VERSION = "mondblatt-b1ae8de055";
const DATEIEN = ["./", "index.html", "app.css", "app.js", "heute.js", "blatt.js", "kern.js", "orakel.js", "begriffe.js", "mondjahre.js", "manifest.webmanifest", "icons/icon-192.png", "icons/apple-touch-icon.png"];
self.addEventListener("install", ev => ev.waitUntil(caches.open(VERSION).then(c => c.addAll(DATEIEN.map(d => new Request(d, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", ev => ev.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("mondblatt-") && x !== VERSION).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", ev => {
  const u = new URL(ev.request.url);
  if (ev.request.method !== "GET" || u.origin !== location.origin) return;
  ev.respondWith(caches.open(VERSION).then(c => c.match(ev.request, { ignoreSearch: true })).then(r => r ?? fetch(ev.request)));
});
