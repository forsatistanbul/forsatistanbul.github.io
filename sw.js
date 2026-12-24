/* Forsat Istanbul offline cache.
   V = pages and code, IMGC = photos and the font; photos stay when V changes, so returning visitors do not download them again.
   Pages and files without ?v= : network first, saved copy when offline.
   Slow line: a page that has not started to arrive after 1.5 s is shown from the saved copy; the new one is kept for the next visit.
   Files with ?v=<hash> (see tools/stamp.js), photos and the font: saved copy at once, checked again in the background when it is old. */
const V="fi-v64",IMGC="fi-img-1",CORE=["./","img/icon64.png","img/logo192.webp"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).catch(()=>{}));self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>/^fi-v\d+$/.test(x)&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
const good=r=>r&&r.ok&&!r.redirected;
self.addEventListener("fetch",e=>{const r=e.request,u=new URL(r.url);
 if(r.method!=="GET"||u.origin!==location.origin||u.pathname.includes("admin")||r.headers.has("range")||r.cache==="no-store")return;
 const media=/\/(?:img|fonts)\//.test(u.pathname),ver=!media&&u.searchParams.has("v");
 e.respondWith((async()=>{const c=await caches.open(media?IMGC:V).catch(()=>null);
  const net=async()=>{const n=await fetch(r);
   if(c&&good(n)){const copy=n.clone();e.waitUntil((async()=>{
    if(ver)for(const k of await c.keys(r,{ignoreSearch:true}))if(k.url!==r.url)await c.delete(k); /* the version before this one */
    await c.put(r,copy)})().catch(()=>{}))}
   return n};
  const hit=c&&await c.match(r).catch(()=>null);
  if(hit&&(media||ver)){const age=Date.now()-Date.parse(hit.headers.get("date"));if(!(age<(media?864e5:6e5)))e.waitUntil(net().catch(()=>{}));return hit}
  if(hit&&r.mode==="navigate"){const n=net();e.waitUntil(n.catch(()=>{}));
   const fast=await Promise.race([n.catch(()=>null),new Promise(k=>setTimeout(k,1500))]);return fast||hit}
  try{return await net()}catch(err){if(hit)return hit;
   if(r.mode==="navigate"&&c){const h=await c.match("./");if(h)return h}
   throw err}
 })())});
