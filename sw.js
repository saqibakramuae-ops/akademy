/* Akademy service worker — makes the site installable (PWA) and work offline.
   Strategy: NETWORK-FIRST for same-origin GET requests, so students always see
   the latest content when online (important — the site is updated often), and
   fall back to the cached copy only when offline. */
const CACHE = 'akademy-v1';
const CORE = [
  './', './index.html',
  './data.js', './notes-data.js', './calc-data.js', './a2a.js', './a2a-data.js',
  './a2a.css', './be-chart.js', './audit-data.js', './site.webmanifest',
  './assets/logo.png', './assets/logo-mini.png',
  './assets/icon-192.png', './assets/icon-512.png', './assets/apple-touch-icon.png'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(CORE).catch(() => {})).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  let url;
  try { url = new URL(req.url); } catch (_) { return; }
  if (url.origin !== self.location.origin) return; // don't touch cross-origin

  // Network-first: fresh content when online, cache fallback when offline.
  e.respondWith(
    fetch(req).then(res => {
      if (res && res.status === 200 && res.type === 'basic') {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
      }
      return res;
    }).catch(() =>
      caches.match(req).then(hit =>
        hit || (req.mode === 'navigate' ? caches.match('./index.html') : undefined)
      )
    )
  );
});
