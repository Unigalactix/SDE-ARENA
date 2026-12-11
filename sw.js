/* Lightweight offline-ready Service Worker for Somehow We Manage */
const CACHE = 'somehow-we-manage-v11';
const CORE = [
  './',
  './index.html',
  './manifest.json',
  './assets/favicon.svg',
  './styles/theme.css',
  './styles/office.css',
  './styles/academy.css',
  './src/main.js',
  './src/core/state.js',
  './src/core/sfx.js',
  './src/data/office-data.js',
  './src/data/curriculum.js',
  './src/features/characters.js',
  './src/features/office-canvas.js',
  './src/features/academy.js',
  './src/features/dsa-sandbox.js',
  './src/features/topic-sandbox.js',
  './src/features/whiteboard-lab.js',
  './src/features/war-room.js',
  './src/features/share-card.js',
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request)
      .then(res => {
        if (res.ok && event.request.url.startsWith(self.location.origin)) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(event.request, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});
