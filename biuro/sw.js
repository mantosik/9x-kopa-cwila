// Service worker biura – dzięki niemu aplikacja działa bez internetu.
// Zasada: najpierw sieć (żeby lista biegaczy była świeża), a gdy sieci nie ma
// albo odpowiada za długo – kopia z pamięci urządzenia.
// Po zmianie listy PLIKI podbij WERSJA.

const WERSJA = 'biuro-v1';
const PLIKI = [
  './',
  './index.html',
  './biuro.css',
  './biuro.js',
  './manifest.webmanifest',
  '../dane/ustawienia.js',
  '../dane/wyniki.js',
  '../assets/js/wspolne.js',
  '../assets/img/favicon.svg',
  '../assets/img/apple-touch-icon.png',
];
const LIMIT_SIECI = 4000; // ms

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(WERSJA).then((c) => c.addAll(PLIKI)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((klucze) => Promise.all(klucze.filter((k) => k.startsWith('biuro-') && k !== WERSJA).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(WERSJA);
    const zSieci = (r.mode === 'navigate' ? fetch(r) : fetch(r.url, { cache: 'no-cache' }))
      .then((odp) => { if (odp.ok) cache.put(r, odp.clone()); return odp; });
    try {
      return await Promise.race([
        zSieci,
        new Promise((_, nie) => setTimeout(() => nie(new Error('limit')), LIMIT_SIECI)),
      ]);
    } catch {
      return (await cache.match(r, { ignoreSearch: true })) || zSieci;
    }
  })());
});
