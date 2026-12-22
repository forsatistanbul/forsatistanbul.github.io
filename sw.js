/* Forsat Istanbul offline cache: pages and code are fetched fresh when online (network first), photos come from cache first. */
const V="fi-v22",CORE=["./","index.html","css/site.css","js/i18n.js","js/app.js","js/db.js","js/cfg.js","js/sec.js","js/rates.js","js/kb.js","js/ai.js","js/ai-data.js","data/projects.js","fonts/estedad.woff2","img/app192.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!=="GET"||u.origin!==location.origin||u.pathname.includes("admin"))return;
 if(/\/img\//.test(u.pathname)){e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(n=>{const c=n.clone();caches.open(V).then(x=>x.put(e.request,c));return n})));return}
 e.respondWith(fetch(e.request).then(n=>{const c=n.clone();caches.open(V).then(x=>x.put(e.request,c));return n}).catch(()=>caches.match(e.request).then(r=>r||caches.match("index.html"))))});
