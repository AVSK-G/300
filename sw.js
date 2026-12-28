/* ===== VERSION ===== */
const CACHE_VERSION = "v18";
const CACHE_NAME = "300-cache-" + CACHE_VERSION;

/* ===== FILES TO CACHE ===== */
const FILES_TO_CACHE = [
  "./",
  "./index.html",
  "./manifest.json",
  "./assets/icon-192.png",
  "./assets/icon-512.png"
];

/* ===== AUDIO FILES ===== */
const AUDIO_GINTI = {
  "vyanjan": 36, "swar": 13, "matra": 12, "count": 100,
  "abc": 26, "art": 40, "rang": 28, "pencil": 4,
  "rubber": 4, "design": 12, "msg": 12
};
const AUDIO_FILES = [];
for (const naam in AUDIO_GINTI) {
  for (let i = 1; i <= AUDIO_GINTI[naam]; i++) {
    AUDIO_FILES.push("./audio/" + naam + "-" +
      String(i).padStart(3, "0") + ".mp3");
  }
}

/* ===== INSTALL ===== */
self.addEventListener("install", event => {
  self.skipWaiting();

  event.waitUntil(
    caches.open(CACHE_NAME).then(async cache => {
      await cache.addAll(FILES_TO_CACHE);
      // एक फाइल न मिले तो बाकी न रुकें
      await Promise.allSettled(
        AUDIO_FILES.map(f => cache.add(f))
      );
    })
  );
});

/* ===== ACTIVATE ===== */
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(k => k !== CACHE_NAME)
          .map(k => caches.delete(k))
      )
    )
  );

  self.clients.claim();
});

/* ===== MESSAGE (UPDATE BUTTON SUPPORT) ===== */
self.addEventListener("message", event => {
  if (event.data === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

/* ===== FETCH ===== */
self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;

  const url = new URL(event.request.url);

  // आवाज की फाइल: टुकड़े वाली माँग हटाकर पूरी फाइल दो और जमा करो
  if (url.pathname.endsWith(".mp3")) {
    event.respondWith(
      caches.match(url.href).then(cached => {
        if (cached) return cached;
        return fetch(url.href).then(resp => {
          if (resp && resp.status === 200) {
            const clone = resp.clone();
            caches.open(CACHE_NAME).then(cache => {
              cache.put(url.href, clone);
            });
          }
          return resp;
        });
      })
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) return cached;

      return fetch(event.request)
        .then(resp => {
          if (!resp || resp.status !== 200 || resp.type !== "basic") {
            return resp;
          }
          const clone = resp.clone();
          caches.open(CACHE_NAME).then(cache => {
            cache.put(event.request, clone);
          });
          return resp;
        })
        .catch(() => cached);
    })
  );
});
