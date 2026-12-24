#!/usr/bin/env node
/* Run before every publish: node tools/stamp.js
   Gives every script, style and language file its ?v=<hash of the file> in index.html and admin.html, so a changed file always has a
   new address and an unchanged one is never downloaded again (see sw.js). tools/build-pages.js runs it too. */
const fs=require("fs"),path=require("path"),crypto=require("crypto"),root=path.join(__dirname,"..");
/* data/kv0.js: the panel's public texts and settings as they are now; the very first visit starts from them. No connection: the old copy stays */
try{const {FI_CFG:C}=(()=>{const window={};new Function("window","location",fs.readFileSync(path.join(root,"js/cfg.js"),"utf8"))(window,{});return window})();
 const rows=JSON.parse(require("child_process").execFileSync("curl",["-sf","-m","20","-H","apikey: "+C.key,C.url+"/rest/v1/site_kv?select=k,v&order=k"],{encoding:"utf8"}));
 if(!Array.isArray(rows))throw Error("no rows");
 fs.writeFileSync(path.join(root,"data/kv0.js"),"/* made by tools/stamp.js: panel texts and settings at the last release */\nwindow.FI_KV0="+JSON.stringify(Object.fromEntries(rows.filter(r=>!r.k.startsWith("adm_")).map(r=>[r.k,r.v])))+";\n")
}catch(e){console.log("kv0.js kept as it was: "+String(e.message).split("\n")[0].slice(0,80))}
const h=f=>crypto.createHash("sha1").update(fs.readFileSync(path.join(root,f))).digest("hex").slice(0,10);
const later=["js/ai-data.js","js/ai.js","js/ai-ml.js","js/map.js","js/tour360.js","data/map-ist.js","css/map.css","js/learn-tour.js","css/learn-page.css",...["fa","en","tr","ar","zh"].map(l=>`data/learn-${l}.html`),...fs.readdirSync(path.join(root,"lang")).filter(f=>f.endsWith(".js")).sort().map(f=>"lang/"+f)];
for(const p of ["index.html","admin.html"]){const f=path.join(root,p),t=fs.readFileSync(f,"utf8");
 const n=t.replace(/\b(src|href)="((?:js|data|css)\/[\w.\/-]+\.(?:js|css))(?:\?v=\w*)?"/g,(m,a,x)=>`${a}="${x}?v=${h(x)}"`)
  .replace(/window\.FI_V=\{[^}]*\}/,()=>"window.FI_V="+JSON.stringify(Object.fromEntries(later.map(x=>[x,h(x)]))));
 if(n!==t)fs.writeFileSync(f,n)}
console.log("stamped")
require("./lang-home.js");
