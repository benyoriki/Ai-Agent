/* service worker: utamakan jaringan (update tetap langsung masuk), cache hanya cadangan */
const C='kaa-pwa-1';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();e.waitUntil(caches.open(C).then(async c=>{await c.delete(r,{ignoreSearch:true});await c.put(r,cp)}))}return res}).catch(async()=>(await caches.match(r,{ignoreSearch:true}))||Response.error()))});
