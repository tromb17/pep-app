/* Работа без интернета: страница и значки берутся из памяти телефона и обновляются в фоне.
   Запросы к таблице и бирже (другие адреса) не трогаем — их ведёт сама страница. */
const CACHE = 'moyplan-v18';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icons/icon.svg', './icons/icon-192.png', './icons/icon-512.png', './design.css', './fonts/nunitosans-cyrillic.woff2', './fonts/nunitosans-latin.woff2'];

SHELL.push('./aurora.css','./flow.css','./atlas.css','./icons/atlas.svg','./icons/aurora.svg','./world.js');
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  // ?action=task и т.п. — та же страница
  const key = req.mode === 'navigate' ? './index.html' : req;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(key);
    const net = fetch(req).then(r => { if (r.ok) c.put(key, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  }));
});
