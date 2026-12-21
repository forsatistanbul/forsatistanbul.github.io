/* Builds one static page per project (p/TR-xxx/) for Google and link previews, plus sitemap.xml.
   Run after changing data/projects.js:  node tools/build-pages.js  */
const fs=require("fs"),path=require("path");const root=path.join(__dirname,"..");
global.window={};require(path.join(root,"data/projects.js"));
const BASE="https://forsatistanbul.github.io/";
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fa=x=>String(x).replace(/\d/g,d=>"۰۱۲۳۴۵۶۷۸۹"[d]);
const price=n=>n?(n>=1e6?fa((n/1e6).toFixed(2)).replace(".","٫")+" میلیون دلار":fa(Math.round(n/1000))+" هزار دلار"):"قیمت با استعلام";
fs.rmSync(path.join(root,"p"),{recursive:true,force:true});
const urls=[BASE];
for(const p of window.TRD.filter(p=>!p.hide)){
 const d=path.join(root,"p",p.code);fs.mkdirSync(d,{recursive:true});
 const title=`${p.fa} | ${p.code} | فرصت استانبول`,desc=`${p.fa} در ${p.area}، ${p.min?"از "+price(p.min):"قیمت با استعلام"}. ${p.gv?p.gv.l:""}`;
 const img=p.img&&p.img[0]?BASE+"img/p/"+p.img[0]:BASE+"img/app512.png";
 const ld={"@context":"https://schema.org","@type":"Residence","name":p.fa,"description":desc,"image":img,"address":{"@type":"PostalAddress","addressLocality":"Istanbul","addressCountry":"TR"},...(p.min?{"offers":{"@type":"Offer","price":p.min,"priceCurrency":"USD"}}:{})};
 fs.writeFileSync(path.join(d,"index.html"),`<!DOCTYPE html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${BASE}p/${p.code}/">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${img}"><meta property="og:url" content="${BASE}p/${p.code}/">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g,"\\u003c")}</script>
<meta http-equiv="refresh" content="0;url=../../#p/${p.code}"><style>body{font-family:Tahoma,sans-serif;background:#04121b;color:#f4efe4;padding:30px;line-height:2}a{color:#2cc4b6}</style></head>
<body><h1>${esc(p.fa)}</h1><p>${esc(p.code)} · ${esc(p.area)} · ${esc(price(p.min))}</p>${(p.desc||[]).slice(1).map(x=>`<h2>${esc(x[0])}</h2><p>${esc(x[1])}</p>`).join("")}
<p><a href="../../#p/${p.code}">مشاهدهٔ پروژه در سایت فرصت استانبول</a></p><script>location.replace("../../#p/${p.code}")</script></body></html>`);
 urls.push(BASE+"p/"+p.code+"/")}
const today=new Date().toISOString().slice(0,10);
fs.writeFileSync(path.join(root,"sitemap.xml"),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u=>`<url><loc>${u}</loc><lastmod>${today}</lastmod></url>`).join("\n")}\n</urlset>\n`);
console.log("pages:",urls.length-1);
