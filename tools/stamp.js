#!/usr/bin/env node
/* Run before every publish: node tools/stamp.js
   Gives every script, style and language file its ?v=<hash of the file> in index.html and admin.html, so a changed file always has a
   new address and an unchanged one is never downloaded again (see sw.js). tools/build-pages.js runs it too. */
const fs=require("fs"),path=require("path"),crypto=require("crypto"),root=path.join(__dirname,"..");
const h=f=>crypto.createHash("sha1").update(fs.readFileSync(path.join(root,f))).digest("hex").slice(0,10);
const later=["js/ai-data.js","js/ai.js","js/ai-ml.js","js/map.js","js/tour360.js","data/map-ist.js","css/map.css","js/learn-tour.js","css/learn-page.css",...["fa","en","tr","ar","zh"].map(l=>`data/learn-${l}.html`),...fs.readdirSync(path.join(root,"lang")).filter(f=>f.endsWith(".js")).sort().map(f=>"lang/"+f)];
for(const p of ["index.html","admin.html"]){const f=path.join(root,p),t=fs.readFileSync(f,"utf8");
 const n=t.replace(/\b(src|href)="((?:js|data|css)\/[\w.\/-]+\.(?:js|css))(?:\?v=\w*)?"/g,(m,a,x)=>`${a}="${x}?v=${h(x)}"`)
  .replace(/window\.FI_V=\{[^}]*\}/,()=>"window.FI_V="+JSON.stringify(Object.fromEntries(later.map(x=>[x,h(x)]))));
 if(n!==t)fs.writeFileSync(f,n)}
console.log("stamped")
require("./lang-home.js");
