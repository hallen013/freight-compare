/*
 * Freight Compare — service worker (offline support).
 *
 * Strategy: every app file is downloaded once into a versioned cache and then served from it,
 * so the app works 100% offline after the first visit.
 *
 * IMPORTANT: whenever you change any file of the app, increase CACHE_VERSION below.
 * That is what makes installed copies fetch the new files.
 */
var CACHE_VERSION = 'v1.1.1';
var CACHE_NAME = 'freight-compare-' + CACHE_VERSION;

var APP_FILES = [
  './',
  './index.html',
  './css/style.css',
  './js/calc.js',
  './js/app.js',
  './locales/pt-BR.js',
  './locales/en-US.js',
  './locales/es.js',
  './manifest.webmanifest',
  './icons/favicon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      // cache: 'reload' skips the browser HTTP cache so we never store stale copies
      return cache.addAll(APP_FILES.map(function (url) {
        return new Request(url, { cache: 'reload' });
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) {
        return k.indexOf('freight-compare-') === 0 && k !== CACHE_NAME;
      }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;
  if (new URL(req.url).origin !== self.location.origin) return;

  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (cached) {
      if (cached) return cached;
      return fetch(req).catch(function () {
        if (req.mode === 'navigate') return caches.match('./index.html');
        return Response.error();
      });
    })
  );
});
