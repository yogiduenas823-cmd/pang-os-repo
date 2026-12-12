const CACHE_NAME = 'pang-os-kiosk-v1';
const CORE_ASSETS = [
  './',
  './index.html',
  './kiosk.js',
  './manifest.webmanifest',
  './icon.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => key.startsWith('pang-os-kiosk-') && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  const networkResponse = fetch(request);
  event.respondWith(networkResponse.catch(async () => {
    const cachedResponse = await caches.match(request);
    if (cachedResponse) return cachedResponse;
    if (request.mode === 'navigate') {
      return caches.match(new URL('./index.html', self.registration.scope));
    }
    throw new Error(`No offline copy is available for ${url.pathname}`);
  }));
  event.waitUntil(networkResponse.then((response) => {
    if (!response.ok) return;
    return caches.open(CACHE_NAME)
      .then((cache) => cache.put(request, response.clone()));
  }, () => undefined));
});
