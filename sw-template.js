// Diisi oleh vite.config.ts saat build. Jangan daftarkan berkas ini langsung.
const CACHE='kl-__VERSION__',FILES=__FILES__;
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'}))))));
// Hanya cache milik game ini yang dibuang. Save ada di localStorage dan tidak disentuh.
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('kl-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('message',e=>{if(e.data==='skip')self.skipWaiting()});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  const key=e.request.mode==='navigate'?'/index.html':u.pathname;
  e.respondWith(caches.open(CACHE).then(c=>c.match(key,{ignoreVary:true})).then(hit=>hit||fetch(e.request)));
});
