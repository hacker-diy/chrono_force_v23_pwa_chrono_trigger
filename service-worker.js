const CACHE_NAME = "chrono-force-trigger-v26";
const OLD_CACHE_PREFIXES = ["chrono-force", "chrono-force-trigger"];
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./404.html",
  "./manifest.json",
  "./Clock-icon-192.png",
  "./Clock-icon-512.png",
  "./favicon.ico",
  "./sf-ui-display-light-58646b33e0551.woff",
  "./sf-ui-display-medium-58646be638f96.woff",
  "./sf-ui-display-semibold-58646eddcae92.woff",
  "./sf-ui-display-thin-58646e9b26e8b.woff",
  "./sf-ui-display-ultralight-58646b19bf205.woff"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.map(key => {
        const isOldChronoCache = OLD_CACHE_PREFIXES.some(prefix => key.indexOf(prefix) === 0);
        if (key !== CACHE_NAME && isOldChronoCache) return caches.delete(key);
        return Promise.resolve(false);
      })))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(request, { cache: "no-store" }).then(response => {
      if (response && response.ok) {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
      }
      return response;
    }).catch(() => {
      return caches.match(request).then(cached => cached || caches.match("./index.html"));
    })
  );
});
