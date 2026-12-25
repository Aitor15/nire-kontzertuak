/* Nire kontzertuak: aplikazioa konexiorik gabe ere irekitzeko. Datuak Firestore-k gordetzen ditu. */
const C = "nire-kontzertuak-v1";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(
  caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("nire-kontzertuak-") && k !== C).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
const keep = (req, res) => { if (res && (res.ok || res.type === "opaque")) { const c = res.clone(); caches.open(C).then((x) => x.put(req, c)); } return res; };
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const u = new URL(e.request.url);
  const lib = (u.hostname === "www.gstatic.com" && u.pathname.startsWith("/firebasejs/")) || /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (lib) e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request).then((x) => keep(e.request, x))));
  else if (u.origin === location.origin) e.respondWith(fetch(e.request, { cache: "no-cache" }).then((x) => keep(e.request, x)).catch(() => caches.match(e.request).then((r) => r || Response.error())));
});
