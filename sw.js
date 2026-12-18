/* Keeps the map on the phone so it opens without internet.
   Online: get the newest version (wait up to 3 seconds), and keep a copy.
   Offline or slow: open the copy. */
const C = 'holiday-map';
const FILES = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(FILES)));
  self.skipWaiting();
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  const key = r.mode === 'navigate' ? './' : r;
  e.respondWith((async () => {
    const c = await caches.open(C);
    const net = fetch(r).then(res => { if (res.ok) c.put(key, res.clone()); return res; });
    e.waitUntil(net.catch(() => {}));
    const fast = await Promise.race([net.catch(() => null), new Promise(ok => setTimeout(ok, 3000))]);
    if (fast) return fast;
    return (await c.match(key, { ignoreSearch: true })) || net;
  })());
});
