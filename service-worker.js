const CACHE = 'jose-molina-v7';
const CACHE_PREFIX = 'jose-molina-';
const ASSETS = [
  '/', '/index.html', '/sobre-mi.html', '/especialidades.html',
  '/enfoque.html', '/trayectoria.html', '/contacto.html',
  '/styles.css?v=7', '/script.js?v=7', '/manifest.webmanifest',
  '/assets/brand/logo-symbol-color-160.webp',
  '/assets/icons/favicon.svg', '/assets/icons/favicon-64.png', '/assets/icons/icon-192.png', '/assets/icons/icon-512.png',
  '/assets/images/jose-molina-perfil.webp', '/assets/images/jose-molina-exterior.webp', '/assets/images/consulta-hero.webp',
  '/assets/fonts/serif-regular.otf', '/assets/fonts/serif-italic.otf',
  '/assets/fonts/sans-regular.otf', '/assets/fonts/sans-bold.otf'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin || event.request.destination === 'video' || url.pathname.endsWith('.mp4')) return;

  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request).then(response => {
        if (response.ok) caches.open(CACHE).then(cache => cache.put(event.request, response.clone()));
        return response;
      }).catch(() => caches.match(event.request).then(cached => cached || caches.match('/index.html')))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then(cached => {
      const network = fetch(event.request).then(response => {
        if (response.ok) caches.open(CACHE).then(cache => cache.put(event.request, response.clone()));
        return response;
      });
      return cached || network;
    })
  );
});
