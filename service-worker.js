
const CACHE_NAME = "ajahib-app-v1";

const APP_FILES = [
  "/ajahib-business-manager/",
  "/ajahib-business-manager/index.html",
  "/ajahib-business-manager/manifest.json",
  "/ajahib-business-manager/icon-192.png",
  "/ajahib-business-manager/icon-512.png",
  "/ajahib-business-manager/apple-touch-icon.png"
];

// Install and cache the application shell
self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_FILES))
      .then(() => self.skipWaiting())
  );
});

// Activate and remove old application caches
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key => key.startsWith("ajahib-app-") && key !== CACHE_NAME)
          .map(key => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

// Handle application requests
self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);

  // Only handle GET requests from this website
  if (
    request.method !== "GET" ||
    url.origin !== self.location.origin
  ) {
    return;
  }

  // Do not interfere with requests outside this app
  if (!url.pathname.startsWith("/ajahib-business-manager/")) {
    return;
  }

  // For page navigation, prefer the network and fall back to cache
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then(response => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then(cache => {
              cache.put(
                "/ajahib-business-manager/index.html",
                copy
              );
            });
          }
          return response;
        })
        .catch(async () => {
          return (
            await caches.match(request) ||
            await caches.match("/ajahib-business-manager/index.html")
          );
        })
    );
    return;
  }

  // For other same-origin files, use cache first
  event.respondWith(
    caches.match(request).then(cached => {
      if (cached) return cached;

      return fetch(request).then(response => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => {
            cache.put(request, copy);
          });
        }
        return response;
      });
    })
  );
});
