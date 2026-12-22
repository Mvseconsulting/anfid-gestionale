// Tiene sul PC le pagine dell'app, così si apre anche senza internet. I dati non passano di qui.
const NOME = "anfid-4";
const FILE = ["./", "index.html", "stile.css", "app.js", "pratiche.js", "lead.js", "importa.js", "config.js", "manifest.webmanifest", "icona.svg", "icona-192.png", "icona-512.png",
  "vendor/supabase.js", "vendor/xlsx.full.min.js",
  ...[400, 500, 600].map(p => `vendor/ibm-plex-sans-latin-${p}-normal.woff2`),
  ...[600, 700].map(p => `vendor/ibm-plex-sans-condensed-latin-${p}-normal.woff2`)];
self.addEventListener("install", e => e.waitUntil(caches.open(NOME).then(c => c.addAll(FILE)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith("anfid-") && n !== NOME).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copia = r.clone(); caches.open(NOME).then(c => c.put(e.request, copia)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === "navigate" ? caches.match("index.html") : Response.error()))));
});
