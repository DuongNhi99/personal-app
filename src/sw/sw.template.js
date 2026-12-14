/* Personal Hub service worker.
 *
 * Source: src/sw/sw.template.js. `npm run build` stamps a fresh BUILD_ID into
 * public/sw.js (scripts/stamp-sw.mjs), so every deploy is a new worker version
 * and old caches are cleaned up on activation.
 *
 * Strategies
 *   HTML pages            network-first, cached copy when offline, then the offline page
 *   /_next/static/*       cache-first (file names are content-hashed, never change)
 *   images, icons, fonts  stale-while-revalidate, capped
 *   admin, /api, RSC      never cached: stale admin data must not look current
 */

const BUILD_ID = "__BUILD_ID__";
const PREFIX = "personal-hub";
const CACHES = {
  precache: `${PREFIX}-precache-${BUILD_ID}`,
  pages: `${PREFIX}-pages-${BUILD_ID}`,
  assets: `${PREFIX}-assets-${BUILD_ID}`,
  images: `${PREFIX}-images-${BUILD_ID}`,
};
const META_CACHE = `${PREFIX}-meta`;
const LOCALES = ["vi", "en"];
const DEFAULT_LOCALE = "vi";
const PRECACHE_URLS = [
  "/vi/offline",
  "/en/offline",
  "/manifest.webmanifest",
  "/icons/favicon.svg",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
];
const LIMITS = { pages: 60, images: 120 };
const NETWORK_TIMEOUT_MS = 5000;

// ---------------------------------------------------------------- lifecycle

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHES.precache).then((cache) =>
      Promise.all(
        PRECACHE_URLS.map((url) =>
          fetch(new Request(url, { cache: "reload" }))
            .then((response) => (response.ok ? cache.put(url, response) : undefined))
            .catch(() => undefined),
        ),
      ),
    ),
  );
  // No skipWaiting() here: a new version waits until the user chooses
  // "Update now", so nobody is reloaded in the middle of typing.
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keep = new Set([...Object.values(CACHES), META_CACHE]);
      const names = await caches.keys();
      await Promise.all(names.filter((name) => name.startsWith(PREFIX) && !keep.has(name)).map((name) => caches.delete(name)));
      if (self.registration.navigationPreload) await self.registration.navigationPreload.enable();
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("message", (event) => {
  const data = event.data || {};
  if (data.type === "SKIP_WAITING") self.skipWaiting();
  if (data.type === "SET_LOCALE" && LOCALES.includes(data.locale)) {
    event.waitUntil(caches.open(META_CACHE).then((cache) => cache.put("/__locale", new Response(data.locale))));
  }
});

// ---------------------------------------------------------------- helpers

async function preferredLocale(url) {
  const fromPath = url.pathname.split("/")[1];
  if (LOCALES.includes(fromPath)) return fromPath;
  try {
    const stored = await (await caches.open(META_CACHE)).match("/__locale");
    const value = stored ? await stored.text() : "";
    if (LOCALES.includes(value)) return value;
  } catch {
    /* fall through */
  }
  return DEFAULT_LOCALE;
}

async function trim(cacheName, max) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - max; i++) await cache.delete(keys[i]);
}

function withTimeout(promise, ms) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("timeout")), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

function isAdmin(url) {
  return /^\/(vi|en)\/admin(\/|$)/.test(url.pathname);
}

function isRsc(request, url) {
  return request.headers.get("RSC") === "1" || url.searchParams.has("_rsc");
}

async function offlineFallback(url) {
  const locale = await preferredLocale(url);
  const cached = await caches.match(`/${locale}/offline`);
  return (
    cached ||
    new Response("<!doctype html><meta charset=utf-8><title>Offline</title><p>Offline", {
      status: 503,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    })
  );
}

// ---------------------------------------------------------------- strategies

async function handleNavigation(event, url) {
  const { request } = event;

  // Admin pages: always live. Offline means the offline page, never a stale copy.
  if (isAdmin(url)) {
    try {
      return (await event.preloadResponse) || (await fetch(request));
    } catch {
      return offlineFallback(url);
    }
  }

  const network = (async () => (await event.preloadResponse) || fetch(request))();
  const store = (response) => {
    const type = response.headers.get("Content-Type") || "";
    if (response.ok && response.type === "basic" && type.includes("text/html")) {
      const copy = response.clone();
      event.waitUntil(
        caches
          .open(CACHES.pages)
          .then((cache) => cache.put(url.pathname + url.search, copy))
          .then(() => trim(CACHES.pages, LIMITS.pages)),
      );
    }
    return response;
  };

  try {
    return store(await withTimeout(network, NETWORK_TIMEOUT_MS));
  } catch {
    const cache = await caches.open(CACHES.pages);
    const cached = (await cache.match(url.pathname + url.search)) || (await cache.match(url.pathname));
    if (cached) {
      // Slow network: show the saved copy now, refresh it in the background.
      event.waitUntil(network.then(store).catch(() => undefined));
      return cached;
    }
    // Nothing saved: a slow network is still better than the offline page.
    try {
      return store(await network);
    } catch {
      /* really offline */
    }

    // "/" redirects to the saved language online; offline, open that home page if we have it.
    if (url.pathname === "/") {
      const home = await cache.match(`/${await preferredLocale(url)}`);
      if (home) return home;
    }
    return offlineFallback(url);
  }
}

async function cacheFirst(request, cacheName) {
  const cached = await caches.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) {
    const copy = response.clone();
    caches.open(cacheName).then((cache) => cache.put(request, copy));
  }
  return response;
}

async function staleWhileRevalidate(event, cacheName, limit) {
  const { request } = event;
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  const network = fetch(request)
    .then((response) => {
      if (response.ok) {
        cache.put(request, response.clone()).then(() => trim(cacheName, limit));
      }
      return response;
    })
    .catch(() => undefined);
  if (cached) {
    event.waitUntil(network);
    return cached;
  }
  return (await network) || Response.error();
}

// ---------------------------------------------------------------- routing

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/_next/webpack-hmr")) return;

  if (request.mode === "navigate") {
    event.respondWith(handleNavigation(event, url));
    return;
  }

  // Router payloads depend on request headers; leave them to Next.js. When one
  // fails offline, Next falls back to a full navigation, which lands above.
  if (isRsc(request, url) || isAdmin(url)) return;

  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(cacheFirst(request, CACHES.assets));
    return;
  }

  if (
    request.destination === "image" ||
    request.destination === "font" ||
    url.pathname.startsWith("/_next/image") ||
    url.pathname.startsWith("/icons/")
  ) {
    event.respondWith(staleWhileRevalidate(event, CACHES.images, LIMITS.images));
  }
});

// ---------------------------------------------------------------- push (future-ready)
//
// Nothing subscribes yet: no permission is ever requested on page load. When a
// free Web Push setup (VAPID keys + a subscriptions table) is added, payloads
// should look like:
//   { "title": { "vi": "...", "en": "..." }, "body": { "vi": "...", "en": "..." }, "path": "/blog/slug" }
// and each user gets the text in their saved language.

self.addEventListener("push", (event) => {
  if (!event.data) return;
  event.waitUntil(
    (async () => {
      let payload;
      try {
        payload = event.data.json();
      } catch {
        return;
      }
      const locale = await preferredLocale(new URL(self.location.origin));
      const pick = (value) => (value && typeof value === "object" ? value[locale] || value[DEFAULT_LOCALE] : value);
      const path = typeof payload.path === "string" && payload.path.startsWith("/") ? payload.path : "";
      await self.registration.showNotification(pick(payload.title) || "Personal Hub", {
        body: pick(payload.body) || "",
        icon: "/icons/icon-192.png",
        badge: "/icons/icon-192.png",
        lang: locale,
        data: { url: `/${locale}${path}` },
      });
    })(),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || "/", self.location.origin).href;
  event.waitUntil(
    (async () => {
      const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      const existing = windows.find((client) => client.url === target);
      if (existing) return existing.focus();
      return self.clients.openWindow(target);
    })(),
  );
});
