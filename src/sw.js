// Service worker: cache the app shell so BlinkTransfer runs with no network.
// Runtime-caches same-origin GETs (including Vite's hashed assets) on first use.

const CACHE = 'blinktransfer-v4';
const SHELL = ['./', './index.html', './manifest.json', './icon-192.svg', './icon-512.svg', './styles.css', './main.js',
  './lib/codec.js', './lib/fountain.js', './lib/frame.js', './lib/qr.js', './lib/utils.js',
  './lib/optical-kit.js', './lib/frame-kit.js'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(SHELL))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('blinktransfer-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(
    caches.match(request).then(
      (hit) =>
        hit ||
        fetch(request)
          .then((response) => {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(request, copy)).catch(() => {});
            return response;
          })
          .catch(() => caches.match('./index.html')),
    ),
  );
});
