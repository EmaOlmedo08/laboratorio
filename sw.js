// Copia sin conexión. VERSION y ARCHIVOS los escribe herramientas/sellar.mjs: no se editan a mano.
const VERSION = "891b99c37f";
const ARCHIVOS = ["./","index.html","cargar.html","estilo.css","manifest.webmanifest","docs/para-gemini.md","js/app.js","js/banco.js","js/base.js","js/cargar.js","js/circuito.js","js/datos.js","js/instalar.js","js/pieza.js","js/protoboard.js","practicas/arranque.js","guias/armar-la-placa.html","guias/probar-un-rele.html","iconos/icono-192.png","iconos/icono-512.png","iconos/icono-lleno-512.png","letras/OFL.txt","letras/barlow-400.woff","letras/barlow-600.woff"];
const PREFIJO = "laboratorio-", CACHE = PREFIJO + VERSION;

self.addEventListener("install", (ev) => ev.waitUntil(
  caches.open(CACHE).then((c) => c.addAll(ARCHIVOS.map((f) => new Request(f, { cache: "reload" }))))));
// La versión nueva espera a que la persona toque «Actualizar», para no cambiarle la app en medio de un ejercicio.
self.addEventListener("message", (ev) => { if (ev.data === "actualizar") self.skipWaiting(); });
self.addEventListener("activate", (ev) => ev.waitUntil((async () => {
  // Solo se borran copias de esta app: la dirección se comparte con otras.
  for (const k of await caches.keys()) if (k.startsWith(PREFIJO) && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener("fetch", (ev) => {
  const u = new URL(ev.request.url);
  if (ev.request.method !== "GET" || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  ev.respondWith((async () => {
    const c = await caches.open(CACHE);
    return (await c.match(ev.request, { ignoreSearch: true })) || (ev.request.mode === "navigate" && (await c.match("index.html"))) || fetch(ev.request);
  })());
});
