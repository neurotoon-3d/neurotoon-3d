const CACHE_NAME = 'neurotoon-3d-v10';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      const hadOld = keys.some((k) => k !== CACHE_NAME);
      return Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
        .then(() => self.clients.claim())
        .then(() => {
          if (!hadOld) return;
          return self.clients.matchAll({ type: 'window', includeUncontrolled: false })
            .then((clients) => Promise.all(clients.map((c) => (typeof c.navigate === 'function' ? c.navigate(c.url).catch(() => {}) : Promise.resolve()))));
        });
    })
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // Never intercept external cloud sync APIs (Firebase / Supabase / ntfy.sh)
  if (url.origin !== self.location.origin || /firebaseio\.com|firebasedatabase\.app|supabase\.co|ntfy\.sh/i.test(url.hostname)) {
    return;
  }

  const isNav = req.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('.html');
  if (isNav) {
    event.respondWith(
      fetch(req, { cache: 'no-cache' })
        .then((resp) => {
          if (resp && resp.status === 200 && resp.type === 'basic') {
            const copy = resp.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy));
          }
          return resp;
        })
        .catch(() => caches.match(req).then((r) => r || caches.match('./index.html')))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => {
      const netFetch = fetch(req).then((resp) => {
        if (resp && resp.status === 200 && resp.type === 'basic') {
          const copy = resp.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy));
        }
        return resp;
      }).catch(() => cached);
      return cached || netFetch;
    })
  );
});
