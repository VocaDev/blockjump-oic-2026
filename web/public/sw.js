/* Diplomark service worker.
   Rules:
   - /api/* is NEVER cached or served from cache: verification and staff data always come from the network.
     Offline, an /api call fails like any network error and the page shows its own error state.
   - Hashed build assets (/_next/static/*) and the icons: cache-first (their URLs change when their content does).
   - Pages: network-first. Offline, the last copy of that page is shown if we have one, else /offline.html.
     A cached page shell holds no API data; it fetches again and shows "cannot reach the server".
   Bump VERSION to drop old caches. */
const VERSION = "ura-v1";
const STATIC = `${VERSION}-static`;
const PAGES = `${VERSION}-pages`;
const PRECACHE = ["/offline.html", "/pwa-icon/any-192", "/pwa-icon/any-512", "/pwa-icon/maskable-512", "/pwa-icon/apple-180"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(STATIC).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => !k.startsWith(VERSION)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;           // chain RPC, explorers, fonts CDN: untouched
  if (url.pathname.startsWith("/api/")) return;              // never cache API answers
  if (url.pathname === "/sw.js") return;

  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/pwa-icon/")) {
    event.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(STATIC).then((c) => c.put(req, copy)); }
        return res;
      })),
    );
    return;
  }

  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          // Only the landing and login pages are kept; staff and verify pages are never stored on the device.
          const publicPage = url.pathname === "/" || url.pathname === "/login";
          if (res.ok && publicPage) { const copy = res.clone(); caches.open(PAGES).then((c) => c.put(req, copy)); }
          return res;
        })
        .catch(() => caches.match(req).then((hit) => hit || caches.match("/offline.html"))),
    );
  }
});
