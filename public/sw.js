const cacheName = "reclaim-v5";
const assets = [
  "/",
  "/app.js",
  "/tools.js",
  "/match.js",
  "/style.css",
  "/icons.js",
  "/exifr.js",
  "/inter.woff2",
  "/shield.png",
  "/logo.svg",
  "/manifest.webmanifest",
  "/192.png",
  "/512.png",
];
self.oninstall = (e) =>
  e.waitUntil(caches.open(cacheName).then((c) => c.addAll(assets)));
self.onactivate = (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith("reclaim-") && k !== cacheName)
            .map((k) => caches.delete(k)),
        ),
      ),
  );
self.onfetch = (e) => {
  const u = new URL(e.request.url);
  if (
    e.request.method === "GET" &&
    u.origin === location.origin &&
    assets.includes(u.pathname)
  )
    e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request)));
};
