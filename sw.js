/* keeps a copy of the app so that it opens without internet */
const CACHE = 'geonhu-books-2', CORE = ['./', 'index.html', 'app.js', 'store.js', 'sound.js', 'manifest.webmanifest', 'fonts/PretendardVariable.woff2', 'icons/icon-180.png', 'icons/icon-512.png'], DICT = Array.from({ length: 19 }, (_, i) => `dict/d${String(i).padStart(2, '0')}.json`);
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll([...CORE, ...DICT]))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('geonhu-books-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const still = /\/(dict|fonts|icons)\//.test(u.pathname);
  const net = () => fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(CACHE).then(k => k.put(e.request, c))); } return r; });
  e.respondWith(still ? caches.match(e.request).then(r => r || net()) : net().catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
});
