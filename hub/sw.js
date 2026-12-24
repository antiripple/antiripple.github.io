// Always asks the website first, so the app shows the newest list.
// The saved copy is only used when there is no internet.
var CACHE = "app-hub";
self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  if (/\/downloads\//.test(e.request.url)) return;
  e.respondWith(
    fetch(e.request.url, { cache: "no-cache" }).then(function (r) {
      if (r.ok) { var copy = r.clone(); e.waitUntil(caches.open(CACHE).then(function (c) { return c.put(e.request.url, copy); })); }
      return r;
    }).catch(function () {
      return caches.match(e.request.url).then(function (r) { return r || Response.error(); });
    })
  );
});
