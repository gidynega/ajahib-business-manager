
/* =========================================
   AJAHIB BUSINESS MANAGER
   IMPROVED OFFLINE SUPPORT
========================================= */

const CACHE_NAME = "ajahib-app-v2";

const APP_FILES = [
  "/ajahib-business-manager/",
  "/ajahib-business-manager/index.html",
  "/ajahib-business-manager/manifest.json",
  "/ajahib-business-manager/icon-192.png",
  "/ajahib-business-manager/icon-512.png",
  "/ajahib-business-manager/apple-touch-icon.png"
];

const EXTERNAL_FILES = [
  "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"
];

// Install application files individually.
self.addEventListener("install", event => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);

      await Promise.all(
        APP_FILES.map(async file => {
          try {
            const response = await fetch(
              new Request(file, { cache: "reload" })
            );

            if (response.ok) {
              await cache.put(file, response);
            }
          } catch (error) {
            console.warn("Could not cache:", file, error);
          }
        })
      );

      // Cache the Supabase library for offline startup.
      await Promise.all(
        EXTERNAL_FILES.map(async file => {
          try {
            const request = new Request(file, {
              mode: "no-cors",
              cache: "reload"
            });

            const response = await fetch(request);

            if (response) {
              await cache.put(request, response);
            }
          } catch (error) {
            console.warn("Could not cache external file:", file);
          }
        })
      );

      await self.skipWaiting();
    })()
  );
});

// Activate the new application cache.
self.addEventListener("activate", event => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();

      await Promise.all(
        keys
          .filter(
            key =>
              key.startsWith("ajahib-app-") &&
              key !== CACHE_NAME
          )
          .map(key => caches.delete(key))
      );

      await self.clients.claim();
    })()
  );
});

// Handle application requests.
self.addEventListener("fetch", event => {
  const request = event.request;

  if (request.method !== "GET") return;

  const url = new URL(request.url);

  const isAppFile =
    url.origin === self.location.origin &&
    url.pathname.startsWith("/ajahib-business-manager/");

  const isSupabaseLibrary =
    url.href === EXTERNAL_FILES[0];

  if (!isAppFile && !isSupabaseLibrary) return;

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE_NAME);

      try {
        const response = await fetch(request);

        if (response && (response.ok || response.type === "opaque")) {
          await cache.put(request, response.clone());
        }

        return response;

      } catch (error) {
        const cached = await cache.match(request, {
          ignoreSearch: true
        });

        if (cached) {
          return cached;
        }

        // Offline page fallback.
        if (request.mode === "navigate") {
          const home = await cache.match(
            "/ajahib-business-manager/index.html"
          );

          if (home) return home;
        }

        return new Response(
          "Ajahib Business Manager: This resource is not available offline. Please reconnect to the internet.",
          {
            status: 503,
            headers: {
              "Content-Type": "text/plain; charset=utf-8"
            }
          }
        );
      }
    })()
  );
});
