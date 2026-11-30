/* Hormiguita — caché del cascarón. Las rutas son relativas al script
   para que el alcance funcione en un subdirectorio (GitHub Pages). */
const CACHE = "hormiguita-shell-v1";
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/app.css',
  './js/app.js',
  './js/weeks.js',
  './assets/mascot.png',
  './css/fonts/fraunces-600.woff2',
  './css/fonts/fraunces-700.woff2',
  './css/fonts/nunito-400.woff2',
  './css/fonts/nunito-600.woff2',
  './css/fonts/nunito-700.woff2',
  './css/fonts/nunito-800.woff2',
  './icons/apple-touch-icon.png',
  './icons/favicon-32.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/splash-1170x2532.png',
  './assets/fruits/acelgas.svg',
  './assets/fruits/aguacate.svg',
  './assets/fruits/ajonjoli.svg',
  './assets/fruits/amapola.svg',
  './assets/fruits/arandano.svg',
  './assets/fruits/berenjena.svg',
  './assets/fruits/calabaza.svg',
  './assets/fruits/camote.svg',
  './assets/fruits/cereza.svg',
  './assets/fruits/ciruela.svg',
  './assets/fruits/coco.svg',
  './assets/fruits/col.svg',
  './assets/fruits/coliflor.svg',
  './assets/fruits/frambuesa.svg',
  './assets/fruits/fresa.svg',
  './assets/fruits/higo.svg',
  './assets/fruits/lechuga.svg',
  './assets/fruits/lenteja.svg',
  './assets/fruits/lima.svg',
  './assets/fruits/limon.svg',
  './assets/fruits/mango.svg',
  './assets/fruits/manzana.svg',
  './assets/fruits/mazorca.svg',
  './assets/fruits/melon-verde.svg',
  './assets/fruits/melon.svg',
  './assets/fruits/papaya.svg',
  './assets/fruits/pera.svg',
  './assets/fruits/pina.svg',
  './assets/fruits/platano.svg',
  './assets/fruits/puerro.svg',
  './assets/fruits/sandia.svg',
  './assets/fruits/toronja.svg',
  './assets/fruits/zanahoria.svg'
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith((async () => {
    try {
      const fresh = await fetch(request);
      if (fresh && fresh.ok) {
        const cache = await caches.open(CACHE);
        cache.put(request, fresh.clone());
      }
      return fresh;
    } catch (err) {
      const cached = await caches.match(request);
      if (cached) return cached;
      if (request.mode === "navigate") {
        const home = await caches.match("./index.html");
        if (home) return home;
      }
      return new Response("Sin conexión", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } });
    }
  })());
});
