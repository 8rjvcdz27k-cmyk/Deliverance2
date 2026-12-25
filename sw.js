// Legt das Spiel auf dem Handy ab, damit es ohne Internet laeuft.
const NAME="deliverance-01439d97",L=["./", "index.html", "spiel.js", "manifest.json", "icon-180.png", "icon-192.png", "icon-512.png", "bilder1.dat", "bilder2.dat", "bilder3.dat"];
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(NAME);for(let i=0;i<L.length;i+=8)await c.addAll(L.slice(i,i+8).map(u=>new Request(u,{cache:'reload'})));self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('deliverance-')&&k!==NAME)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{if(e.request.method==='GET')e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)))});
