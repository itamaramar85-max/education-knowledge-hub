importScripts('./release.js');

const cacheName = 'education-hub-' + self.educationRelease.version;
const assets = [
  './', './index.html', './managers.html', './teachers.html', './Multiplication_Game.html',
  './release.js', './contact.js', './app.js', './catalog.js', './lessons.js', './tiles.css', './brand.css', './logo.png', './quiz-builder.html', './quiz-builder.js', './quiz.css',
  './organizational-email.html', './accessibility.html', './accessibility.css',
  './content/managers.js', './content/teachers.js', './manifest.webmanifest',
  './icon-192.png', './icon-512.png', './managers.webmanifest', './teachers.webmanifest',
  './managers-192.png', './managers-512.png', './teachers-192.png', './teachers-512.png'
].map((path) => new URL(path, self.registration.scope).href);

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(cacheName).then((cache) =>
    cache.addAll(assets.map((url) => new Request(url, { cache: 'reload' })))
  ).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys
    .filter((key) => key.startsWith('education-hub-') && key !== cacheName)
    .map((key) => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || !url.href.startsWith(self.registration.scope)) return;
  const asset = url.origin + url.pathname;
  if (!assets.includes(asset)) return;

  event.respondWith((async () => {
    try {
      const response = await fetch(request, { cache: 'no-cache' });
      if (response.ok) return response;
      if (response.status < 500) return response;
    } catch {
      // The latest complete cached release is available offline.
    }
    const cache = await caches.open(cacheName);
    return await cache.match(asset) || Response.error();
  })());
});
