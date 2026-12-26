// Newest version when online, saved copy when the signal is bad.
const C = 'anaqa-cashier', FILES = ['./', 'index.html', 'style.css', 'app.js', 'config.js', 'receipt.js', 'catalog.json', 'logo.png', 'hanken.woff2', 'alexandria-arabic.woff2', 'icon-192.png', 'manifest.webmanifest', 'r/', 'setup/Code.gs'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(async c => {
  await c.addAll(FILES); const l = await (await fetch('catalog.json')).json(); await Promise.allSettled([...new Set(l.map(p => 'photos/' + p.photo))].map(u => c.add(u))); })); });
self.addEventListener('activate', e => e.waitUntil(clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  const photo = r.url.includes('/photos/');
  const net = () => fetch(r, { signal: AbortSignal.timeout(6000) }).then(x => { if (x.ok) { const y = x.clone(); caches.open(C).then(c => c.put(r, y)); } return x; });
  const saved = () => caches.match(r, { ignoreSearch: true });
  e.respondWith(photo ? saved().then(x => x || net()) : net().catch(async () => (await saved()) || Response.error()));
});
