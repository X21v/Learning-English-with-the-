
const CACHE_NAME = "english-master-v2";

const FILES_TO_CACHE = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon.svg",
  "./styles.css",

  // Content
  "./content/grammar.js",
  "./content/words.js",
  "./content/questions.js",
  "./content/questions2.js",
  "./content/reading.js",
  "./content/cloze.js",
  "./content/wordformation.js",
  "./content/listening.js",
  "./content/exam.js",

  // Core
  "./core.js",
  "./store.js",
  "./data.js",
  "./dashboard.js",

  // Views
  "./views/ui.js",
  "./views/home.js",
  "./views/learn.js",
  "./views/words.js",
  "./views/practice.js",
  "./views/listening.js",
  "./views/exam.js",
  "./views/dashboard.js",
  "./views/levelcards.js",
  "./views/player.js",
  "./app.js"
];

// Install
self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache =>
      cache.addAll(FILES_TO_CACHE)
    )
  );

  self.skipWaiting();
});

// Activate
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key => key !== CACHE_NAME)
          .map(key => caches.delete(key))
      )
    )
  );

  self.clients.claim();
});

// Fetch
self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;

  const url = new URL(event.request.url);

  // Do not cache external requests
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) return cached;

      return fetch(event.request).then(response => {
        if (response.ok && response.type === "basic") {
          const copy = response.clone();

          caches.open(CACHE_NAME).then(cache => {
            cache.put(event.request, copy);
          });
        }

        return response;
      }).catch(() => {
        if (event.request.mode === "navigate") {
          return caches.match("./index.html");
        }

        return Response.error();
      });
    })
  );
});
