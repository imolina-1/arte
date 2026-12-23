/* Funciona sin conexión. Cambia VERSION cada vez que se publique una versión nueva de la web o de los datos. */
const VERSION = "historia-arte-v42";
/* Instalación ligera: solo la página. El resto se guarda a medida que se usa y, pasados unos segundos, la web pide "warm" para completar la copia sin competir con la primera carga. */
const CORE = ["./", "index.html"];
const LATE = ["css/style.css", "css/juego.css", "css/identidad.css", "css/obra.css", "js/core.js", "js/semblanzas.js", "js/glosario.js", "js/temas.js", "js/juegos.js", "js/extra.js", "js/tiempo.js", "js/mas.js", "js/juego.js", "js/buscar.js", "js/pulso.js", "js/obra.js", "js/start.js", "data/semblanzas.js", "data/temas.js", "data/glosario.js", "data/obras.js", "data/comentarios.js", "data/mapa.js", "data/tiempo.js", "fonts/bricolage-latin-wdth-normal.woff2", "fonts/fraunces-latin-wght-normal.woff2", "fonts/fraunces-latin-wght-italic.woff2", "fonts/inter-latin-standard-normal.woff2", "fonts/spectral-latin-400-normal.woff2", "fonts/spectral-latin-600-normal.woff2", "fonts/spectral-latin-400-italic.woff2", "manifest.webmanifest", "icon-192.png", "icon-512.png"];

self.addEventListener("message", e => {
  if (e.data === "warm") e.waitUntil(caches.open(VERSION).then(c => Promise.all(LATE.map(u => c.match(u).then(h => h || c.add(u)).catch(() => {})))));
});
self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => Promise.all(CORE.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin || u.pathname.startsWith("/api/") || u.searchParams.has("d")) return;
  /* imágenes, tipografías e iconos: primero la copia guardada */
  if (/\.(webp|jpe?g|png|woff2|svg)$/i.test(u.pathname)) {
    e.respondWith(caches.match(r).then(h => h || fetch(r, { cache: "reload" }).then(res => { if (res.ok) { const c = res.clone(); caches.open(VERSION).then(ch => ch.put(r, c)); } return res; })));
    return;
  }
  /* página, estilos, programas y datos: red primero, pero sin esperar eternamente. Si la red tarda más de 2,5 s (bloqueo, mala cobertura) se sirve la copia guardada y la red sigue actualizando la caché. */
  e.respondWith(caches.match(r, { ignoreSearch: true }).then(hit => {
    const net = fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(VERSION).then(ch => ch.put(r, c)); } return res; });
    if (!hit) return net.catch(() => r.mode === "navigate" ? caches.match("index.html") : Response.error());
    return Promise.race([net, new Promise(ok => setTimeout(() => ok(hit), 2500))]).catch(() => hit);
  }));
});
