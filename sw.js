// 離線快取（PWA）：美術、模型、音樂、three.js 用「先快取」，程式與頁面用「先網路」（改版馬上生效，沒網路時退回快取）。
// 改了美術檔要讓舊快取失效，就把 VERSION 加一。
const VERSION = 'zijin-v1';
const ASSET = /\/(art|audio|vendor)\/|cdn\.jsdelivr\.net\/npm\/three@/;

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== VERSION) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || req.headers.has('range')) return;   // 音樂串流（Range）交給瀏覽器
  const url = req.url;
  if (ASSET.test(url)) {
    e.respondWith((async () => {
      const c = await caches.open(VERSION), hit = await c.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok && res.type !== 'opaque') c.put(req, res.clone());
      return res;
    })());
  } else if (url.startsWith(self.location.origin)) {
    e.respondWith((async () => {
      try {
        const res = await fetch(req);
        if (res.ok) (await caches.open(VERSION)).put(req, res.clone());
        return res;
      } catch { return (await caches.match(req)) ?? Response.error(); }
    })());
  }
});
