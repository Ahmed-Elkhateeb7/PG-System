const CACHE_VERSION = 'v3';
const SHELL_CACHE = `pg-system-shell-${CACHE_VERSION}`;
const ASSETS_CACHE = `pg-system-assets-${CACHE_VERSION}`;
const FONTS_CACHE = `pg-system-fonts-${CACHE_VERSION}`;

const VALID_CACHES = new Set([SHELL_CACHE, ASSETS_CACHE, FONTS_CACHE]);

const SHELL_FILES = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icon.svg',
  '/pwa-192x192.png',
  '/pwa-512x512.png',
  '/pwa-maskable-512x512.png',
  '/apple-touch-icon.png',
  '/assets/aistudio/IMG-20261222-WA0081_9e53aadf.jpg',
  '/assets/aistudio/IMG-20261224-WA0010_9727be5c.jpg',
  '/assets/aistudio/IMG-20261224-WA0011_9846448d.jpg',
  '/assets/aistudio/IMG-20261224-WA0012_74823d13.jpg',
  '/assets/aistudio/IMG-20261224-WA0013_45be4d90.jpg',
];

function isFontRequest(url) {
  return (
    url.origin === 'https://fonts.googleapis.com' ||
    url.origin === 'https://fonts.gstatic.com'
  );
}

function isImmutableAsset(url) {
  return url.pathname.startsWith('/assets/');
}

function isCacheableResponse(response) {
  return Boolean(response && (response.status === 200 || response.type === 'opaque'));
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) =>
        Promise.allSettled(
          SHELL_FILES.map((fileUrl) =>
            fetch(new Request(fileUrl, {cache: 'reload'}))
              .then((res) => (res.ok ? cache.put(fileUrl, res) : undefined))
              .catch(() => undefined),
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
        Promise.all(
          keys
            .filter((key) => !VALID_CACHES.has(key))
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || typeof data !== 'object') return;

  if (data.type === 'SKIP_WAITING') {
    self.skipWaiting();
    return;
  }

  if (data.type === 'CACHE_URLS' && Array.isArray(data.urls)) {
    const urls = data.urls.filter(
      (item) => typeof item === 'string' && item.length > 0,
    );
    event.waitUntil(
      Promise.allSettled(
        urls.map(async (rawUrl) => {
          try {
            const parsed = new URL(rawUrl, self.location.origin);
            if (parsed.origin === self.location.origin) {
              const cache = await caches.open(ASSETS_CACHE);
              const existing = await cache.match(parsed.href);
              if (!existing) {
                const res = await fetch(parsed.href);
                if (res.ok) await cache.put(parsed.href, res);
              }
            } else if (isFontRequest(parsed)) {
              const cache = await caches.open(FONTS_CACHE);
              const existing = await cache.match(parsed.href);
              if (!existing) {
                const res = await fetch(parsed.href, {mode: 'no-cors'});
                if (isCacheableResponse(res)) {
                  await cache.put(parsed.href, res);
                }
              }
            }
          } catch {
            // Skip individual failed asset silently
          }
        }),
      ),
    );
  }
});

self.addEventListener('fetch', (event) => {
  const {request} = event;

  if (request.method !== 'GET') return;

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  // Never intercept API routes or sw.js itself
  if (url.origin === self.location.origin) {
    if (url.pathname.startsWith('/api/') || url.pathname === '/sw.js') {
      return;
    }
  }

  // Google Fonts (Cairo): Cache-First for full offline typography
  if (isFontRequest(url)) {
    event.respondWith(
      caches.open(FONTS_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        if (cached) return cached;
        try {
          const response = await fetch(request);
          if (isCacheableResponse(response)) {
            cache.put(request, response.clone());
          }
          return response;
        } catch {
          return cached || Response.error();
        }
      }),
    );
    return;
  }

  // Ignore other external origins (e.g. linked HR/Quality systems)
  if (url.origin !== self.location.origin) return;

  // Navigation requests (HTML): Network-First so new Vercel deploys load immediately,
  // falling back to cached app shell when offline.
  const isNavigation =
    request.mode === 'navigate' ||
    (request.headers.get('accept') || '').includes('text/html');

  if (isNavigation) {
    event.respondWith(
      caches.open(SHELL_CACHE).then(async (cache) => {
        try {
          const networkResponse = await fetch(request);
          if (networkResponse && networkResponse.ok) {
            cache.put('/index.html', networkResponse.clone());
          }
          return networkResponse;
        } catch {
          const cachedIndex =
            (await cache.match('/index.html')) ||
            (await cache.match('/')) ||
            (await cache.match(request));
          if (cachedIndex) return cachedIndex;
          return Response.error();
        }
      }),
    );
    return;
  }

  // Hashed Vite bundles (/assets/*): Cache-First
  if (isImmutableAsset(url)) {
    event.respondWith(
      caches.open(ASSETS_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        if (cached) return cached;
        try {
          const networkResponse = await fetch(request);
          if (networkResponse && networkResponse.ok) {
            cache.put(request, networkResponse.clone());
          }
          return networkResponse;
        } catch {
          return Response.error();
        }
      }),
    );
    return;
  }

  // Other same-origin static files (manifest, icons, etc.): Stale-While-Revalidate
  event.respondWith(
    caches.open(SHELL_CACHE).then(async (cache) => {
      const cached = await cache.match(request);
      const networkFetch = fetch(request)
        .then((response) => {
          if (response && response.ok) {
            cache.put(request, response.clone());
          }
          return response;
        })
        .catch(() => undefined);

      if (cached) {
        event.waitUntil(networkFetch);
        return cached;
      }

      const fresh = await networkFetch;
      return fresh || Response.error();
    }),
  );
});
