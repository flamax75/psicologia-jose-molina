const CACHE = 'jose-molina-v2';
const ASSETS = [
  './', './index.html', './sobre-mi.html', './especialidades.html',
  './enfoque.html', './trayectoria.html', './contacto.html',
  './styles.css', './script.js', './manifest.webmanifest',
  './assets/icons/logo-mark.svg', './assets/icons/favicon.svg',
  './assets/images/consulta-hero.webp', './assets/images/equilibrio-editorial.webp',
  './assets/fonts/serif-regular.otf', './assets/fonts/serif-italic.otf',
  './assets/fonts/sans-regular.otf', './assets/fonts/sans-bold.otf'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key)))));
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  if (event.request.destination === 'video' || new URL(event.request.url).pathname.endsWith('.mp4')) return;
  event.respondWith(
    caches.match(event.request).then(cached => cached || fetch(event.request).then(response => {
      const copy = response.clone();
      caches.open(CACHE).then(cache => cache.put(event.request, copy));
      return response;
    }).catch(() => caches.match('./index.html')))
  );
});
