'use strict';

const CACHE_NAME = 'insight-hub-v7-3-mushaf-610-24';
const CACHE_PREFIX = 'insight-hub-v7-3-';

const APP_SHELL = [
  './',
  './index.html',
  './style.css?v=ihdashboard19',
  './app.js?v=mushaf6103',
  './manifest.json',
  './assets/mushaf/mushaf-layout.json',
  './assets/mushaf/mushaf-words.json',
  './assets/mushaf/indopak-nastaleeq.ttf'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys
        .filter(key =>
          key.startsWith(CACHE_PREFIX) &&
          key !== CACHE_NAME
        )
        .map(key => caches.delete(key))
    );
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;

  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  const isAppAsset = url.pathname.endsWith('/app.js') || url.pathname.endsWith('/style.css');

  if (request.mode === 'navigate' || isAppScript) {
    event.respondWith((async () => {
      try {
        const response = await fetch(request, {
          cache: 'no-store'
        });

        if (response && response.ok) {
          const cache = await caches.open(CACHE_NAME);
          const key = request.mode === 'navigate'
            ? './index.html'
            : request;
          await cache.put(key, response.clone());
        }

        return response;
      } catch (error) {
        const cache = await caches.open(CACHE_NAME);
        const key = request.mode === 'navigate'
          ? './index.html'
          : request;

        return (await cache.match(key)) || Response.error();
      }
    })());

    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request);

    if (cached) return cached;

    const response = await fetch(request);

    if (response && response.ok) {
      await cache.put(request, response.clone());
    }

    return response;
  })());
});
