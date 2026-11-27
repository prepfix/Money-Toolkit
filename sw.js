// MY MONEY TOOLKIT offline cache: fresh copy when online, saved copy when offline.
const CACHE = 'money-v7-logo-fix';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-192.png', 'icons/icon-maskable-512.png', 'icons/favicon-64.png', 'icons/logo-256.png', 'logo-256.png', 'app-icon-192.png', 'app-icon-512.png', 'app-icon-180.png', 'app-favicon-64.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(new Promise(res => {
    const t = setTimeout(() => caches.match(r, {ignoreSearch: true}).then(m => m && res(m)), 3000);
    fetch(r, {cache: 'no-cache'}).then(n => { clearTimeout(t); const c = n.clone(); caches.open(CACHE).then(x => x.put(r, c)); res(n); })
      .catch(() => { clearTimeout(t); caches.match(r, {ignoreSearch: true}).then(m => res(m || caches.match('index.html'))); });
  }));
});
