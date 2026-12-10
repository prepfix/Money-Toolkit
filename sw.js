// MY MONEY TOOLKIT offline cache: fresh copy when online, saved copy when offline.
const CACHE = 'money-toolkit-1.0.21';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'logo-256.png', 'mt-icon-192.png', 'mt-icon-512.png', 'mt-icon-maskable-192.png', 'mt-icon-maskable-512.png', 'mt-icon-180.png', 'mt-favicon-64.png', 'mt-phone-qr.png', 'fonts/dmsans-var.woff', 'fonts/poppins-500.woff', 'fonts/poppins-700.woff'];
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

// ===== Reminders when the app is closed (Android Chrome/Edge with the app installed) =====
function remRead(){return new Promise(res=>{try{const r=indexedDB.open('pf-money',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');
 r.onsuccess=()=>{const db=r.result,tx=db.transaction('kv','readonly'),st=tx.objectStore('kv'),q=st.getAll(),k=st.getAllKeys();tx.oncomplete=()=>{db.close();res(k.result.map((key,i)=>[key,q.result[i]]))}};r.onerror=()=>res([])}catch(e){res([])}})}
const ymdSW=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
async function remNotify(){
  const rows=await remRead(),t=ymdSW(new Date());
  for(const [key,v] of rows){
    if(!String(key).startsWith('rem_')||!v||!v.on)continue;
    const lim=ymdSW(new Date(Date.now()+(v.days||0)*864e5)),L=(v.items||[]).filter(x=>x.d<=lim);
    if(!L.length)continue;
    const flag='notified_'+key+'_'+t,c=await caches.open('pf-flags'),seen=await c.match(flag);if(seen)continue;
    await c.put(flag,new Response('1'));
    const when=d=>d<t?'Overdue':d===t?'Due today':'Due '+d.slice(8,10)+'/'+d.slice(5,7);
    await self.registration.showNotification('Money Toolkit: '+L.length+(L.length===1?' thing is due':' things are due'),{body:L.slice(0,4).map(x=>when(x.d)+': '+x.t+' · '+x.a).join('\n')+(L.length>4?'\n…and '+(L.length-4)+' more':''),icon:'mt-icon-192.png',badge:'mt-favicon-64.png',tag:'pf-due'});
  }
}
self.addEventListener('periodicsync',e=>{if(e.tag==='pf-due')e.waitUntil(remNotify())});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(w=>{for(const c of w){if('focus' in c)return c.focus()}return clients.openWindow('./')}))});
