/* Familia Fight — service worker generado en la build (PWA offline) */
const CACHE = "ff-133k64o";
const PRECACHE = ["./","./apple-touch-icon.png","./assets/dictionaries-KNr8C5Z9.js","./assets/fonts-Yu0GrB7f.css","./assets/fredoka-latin-400-normal-17JuUzdy.woff2","./assets/fredoka-latin-400-normal-DbXSrOeS.woff","./assets/fredoka-latin-500-normal-B0JifZgm.woff2","./assets/fredoka-latin-500-normal-BL692wg7.woff","./assets/fredoka-latin-600-normal-C4zohCW5.woff2","./assets/fredoka-latin-600-normal-CcrEjrB4.woff","./assets/fredoka-latin-700-normal-BOIZVyIN.woff2","./assets/fredoka-latin-700-normal-C8FeHd3X.woff","./assets/gym-B21ezmCa.js","./assets/index-BXwQZ0Uu.css","./assets/index-_uJkjdoN.js","./assets/lilita-one-latin-400-normal-87r-Z-Re.woff2","./assets/lilita-one-latin-400-normal-DXkechA3.woff","./assets/scenes-jnuNL_Gw.js","./assets/three-BHh5hDw_.js","./favicon.svg","./icon-192.png","./icon-512.png","./index.html","./loading-fight.svg","./manifest.webmanifest"];
const SCOPE = self.registration ? self.registration.scope : self.location.href.replace(/sw\.js.*$/, '');

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) =>
        Promise.all(
          PRECACHE.map((url) =>
            cache
              .add(new Request(url, { cache: 'reload' }))
              .catch(() => cache.add(url).catch(() => undefined)),
          ),
        ),
      )
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k.startsWith('ff-') && k !== CACHE).map((k) => caches.delete(k))),
      )
      .then(() => self.clients.claim()),
  );
});

function putInCache(request, response) {
  if (!response || !response.ok || response.type === 'opaque') return;
  const copy = response.clone();
  caches.open(CACHE).then((cache) => cache.put(request, copy)).catch(() => undefined);
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  let url;
  try {
    url = new URL(req.url);
  } catch (e) {
    return;
  }
  if (url.origin !== self.location.origin) return;
  if (url.pathname.endsWith('/ws') || url.searchParams.has('ws')) return;

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          putInCache(req, res);
          return res;
        })
        .catch(async () => {
          const direct = await caches.match(req);
          if (direct) return direct;
          const root = await caches.match(new URL('./', SCOPE).href);
          if (root) return root;
          const index = await caches.match(new URL('./index.html', SCOPE).href);
          if (index) return index;
          return new Response('Sin conexión', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
        }),
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req)
        .then((res) => {
          putInCache(req, res);
          return res;
        })
        .catch(() => cached || new Response('', { status: 504 }));
    }),
  );
});
