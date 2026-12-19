/*
  Service worker: guarda a app no aparelho na primeira visita, para funcionar sem internet.
  Sempre que alterares algum ficheiro da app, muda o número em VERSION (ex.: v3, v4...).
  Assim o telemóvel descarrega a versão nova e a app mostra "Há uma versão nova".
*/
var VERSION = 'matriz-destino-v3';
var FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png', './fonts/unbounded.woff2'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});

// Apaga as versões antigas guardadas (só ficheiros da app, nunca as matrizes).
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf('matriz-destino-') === 0 && k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

// Responde primeiro com o que está guardado; se não houver, vai à rede.
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(function (hit) {
    return hit || fetch(req).catch(function () {
      return req.mode === 'navigate' ? caches.match('./index.html') : Response.error();
    });
  }));
});
