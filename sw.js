/* Offline support. On install, the app shell and all question data are cached;
   after that, same-origin requests go network-first (fresh when online, served
   from the cache when offline) and Google Fonts are cache-first.
   When assets change: bump ?v= in index.html AND the version below, so the new
   files get precached and the old cache is dropped. */
const V = "14";
const CACHE = `ontap-v${V}`;
const SHELL = [
  "./", "index.html", "manifest.webmanifest",
  `assets/quiz-styles.css?v=${V}`, `assets/quiz-app.js?v=${V}`, `assets/quiz-render.js?v=${V}`,
  "assets/icons/icon-192.png", "assets/icons/icon-512.png", "assets/icons/apple-touch-icon.png",
  "data/questions-5s.json", "data/questions-esd.json", "data/questions-phan-i.json",
  "data/images/esd-021-fig1.png", "data/images/esd-037-fig1.png", "data/images/esd-042-fig1.png", "data/images/esd-043-fig1.png",
];

self.addEventListener("install", (e) => {
  // cache: "reload" skips the browser's HTTP cache, so a new version never precaches stale files.
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith("ontap-") && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

const put = (req, res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); return res; };
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    // "no-cache" revalidates with the server (a cheap 304 when unchanged) instead of trusting a guessed expiry.
    e.respondWith(fetch(req, { cache: "no-cache" }).then((res) => (res.ok ? put(req, res) : res)).catch(() =>
      caches.match(req).then((hit) => hit || (req.mode === "navigate" ? caches.match("index.html") : Response.error()))));
  } else if (/(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => put(req, res))));
  }
});
