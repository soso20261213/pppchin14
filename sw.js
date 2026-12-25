// 同網域的 App 共用快取空間：只清自己前綴的舊快取，不動其他 App
const PREFIX = 'xian-zhuanpu-';
const CACHE = 'xian-zhuanpu-v3';
const ASSETS = ['./', './index.html', './manifest.webmanifest?v=1', './icon-192-v1.png', './icon-512-v1.png', './apple-touch-icon-v1.png', './demo-tonghua-p1.jpg', './demo-tonghua-p2.jpg'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (u.origin !== self.location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r && r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
