/* Ask GodGom service worker — offline survival cards, places and demo answers.
   API calls (/api/*) always go to the network and are never cached.
   Bump VERSION whenever the caching below changes: the new worker precaches
   afresh and deletes the older kg-app-* caches.
   Cross-origin files (Google Fonts, the Galmuri pixel font on jsDelivr, YouTube)
   are not handled here, so offline text may fall back to a system font. */
const VERSION = "kg-app-20261011-6";

// App shell, precached all-or-nothing so the worker never installs half-working.
// Stored under bare paths on purpose: the ?v= tokens in app/index.html can change
// without touching this file. Offline, a versioned request (app.css?v=…) that is not
// cached yet falls back to these through ignoreSearch, and app.js posts the exact
// URLs it loaded ("warm" message) so those get cached as well.
const SHELL = [
  "/app/",
  "/app/manifest.webmanifest",
  "/assets/css/style.css",
  "/assets/css/pages.css",
  "/app/app.css",
  "/app/content.js",
  "/app/app.js",
  "/app/tools.js",
  "/assets/img/px/sprite-godgom-face.png",
  "/assets/img/px/sprite-godgom-walk.png",
  "/assets/img/px/icon-chat.svg",
  "/assets/img/px/icon-tmoney.svg",
  "/assets/img/px/icon-palace.svg",
  "/favicon.ico",
];
const CARD_KEYS = ["arrival", "tmoney", "subway", "taxi", "store", "kiosk", "atm", "wifi", "pharmacy", "help", "jjimjilbang", "korean"];
const PLACE_KEYS = ["palace", "han-river", "namsan", "blossom", "market"];
const MEDIA = [
  ...CARD_KEYS.map((k) => `/assets/img/cards/${k}.webp`),
  ...PLACE_KEYS.map((k) => `/assets/img/places/${k}.webp`),
  "/icon-192.png", // installed-app icon / splash
  "/icon-512.png",
];

// Store a response; for a versioned URL (?v=…) drop the copies of the same file
// cached under other tokens (or the bare precached path), so one copy is kept.
async function store(cache, req, res) {
  await cache.put(req, res);
  const url = new URL(req.url);
  if (!url.search) return;
  const keys = await cache.keys(req, { ignoreSearch: true });
  await Promise.all(keys.filter((k) => k.url !== url.href).map((k) => cache.delete(k)));
}

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(VERSION);
    await cache.addAll(SHELL.map((u) => new Request(u, { cache: "reload" })));
    // media is best-effort: a single failed image must not break install
    await Promise.allSettled(MEDIA.map((u) => cache.add(u)));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k.startsWith("kg-app-") && k !== VERSION).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

// app.js sends the same-origin URLs the page loaded before this worker controlled it.
self.addEventListener("message", (event) => {
  const d = event.data;
  if (!d || d.type !== "warm" || !Array.isArray(d.urls)) return;
  event.waitUntil((async () => {
    const cache = await caches.open(VERSION);
    await Promise.allSettled(d.urls.slice(0, 50).map(async (u) => {
      const url = new URL(String(u), self.location.origin);
      url.hash = "";
      if (url.origin !== self.location.origin || url.pathname.startsWith("/api/") || url.pathname.endsWith("/sw.js")) return;
      const req = new Request(url.href);
      if (await cache.match(req)) return;
      const res = await fetch(req);
      if (res.ok && res.type === "basic") await store(cache, req, res);
    }));
  })());
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;      // fonts, YouTube etc. go straight to the network
  if (url.pathname.startsWith("/api/")) return;          // never cache API responses

  if (req.mode === "navigate") {
    // network first so new deploys show up; cached page when offline
    event.respondWith((async () => {
      try {
        const fresh = await fetch(req);
        // only a real copy of the app shell may replace the cached one:
        // never a 404/5xx page, a redirect, or another /app/... path
        if (fresh.ok && fresh.type === "basic" && !fresh.redirected && url.pathname === "/app/") {
          const copy = fresh.clone();
          event.waitUntil(caches.open(VERSION).then((c) => c.put("/app/", copy)));
        }
        return fresh;
      } catch {
        const cache = await caches.open(VERSION);
        return (await cache.match(req, { ignoreSearch: true })) || (await cache.match("/app/")) || Response.error();
      }
    })());
    return;
  }

  // static assets: stale-while-revalidate
  event.respondWith((async () => {
    const cache = await caches.open(VERSION);
    const hit = await cache.match(req);
    const update = fetch(req).then((res) => {
      if (res && res.ok && res.type === "basic") return store(cache, req, res.clone()).then(() => res, () => res);
      return res;
    }).catch(() => null);
    event.waitUntil(update);
    return hit || (await update) || (await cache.match(req, { ignoreSearch: true })) || Response.error();
  })());
});
