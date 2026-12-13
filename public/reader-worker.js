// Cache the reader shell only. Saved text belongs to the reader's own browser.
const nameOfCache = "tlb-reader-v1";
const shell = "/offline.html";
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(nameOfCache)
      .then((cache) => cache.add(new Request(shell, { cache: "reload" })))
      .then(() => self.skipWaiting()),
  );
});
self.addEventListener("activate", (event) =>
  event.waitUntil(self.clients.claim()),
);
self.addEventListener("fetch", (event) => {
  const r = event.request;
  if (
    r.method !== "GET" ||
    r.mode !== "navigate" ||
    new URL(r.url).origin !== self.location.origin
  )
    return;
  event.respondWith(
    fetch(r, { cache: "no-store" }).catch(async () =>
      (await caches.open(nameOfCache))
        .match(shell)
        .then((response) => response || Response.error()),
    ),
  );
});
