/* Builds one static page per project and language (p/TR-xxx/ in Persian, p/TR-xxx/en/ … in the other languages)
   for Google and link previews, plus sitemap.xml with the language versions linked together.
   Run after changing data/projects.js or lang/*.js:  node tools/build-pages.js  */
const fs=require("fs"),path=require("path");const root=path.join(__dirname,"..");
global.window={};require(path.join(root,"data/projects.js"));const TRD=window.TRD;
const BASE="https://forsatistanbul.github.io/";
const LANGS=[["fa","rtl","fa-IR"],["en","ltr","en"],["tr","ltr","tr"],["ar","rtl","ar"],["zh","ltr","zh-Hans"]];
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fa=x=>String(x).replace(/\d/g,d=>"۰۱۲۳۴۵۶۷۸۹"[d]);
/* the same lookup as js/i18n.js: numbers become {0}, {1}… */
const FD="۰۱۲۳۴۵۶۷۸۹",lat=s=>s.replace(/[۰-۹]/g,d=>FD.indexOf(d)).replace(/(\d)٬(?=\d)/g,"$1,").replace(/(\d)٫(?=\d)/g,"$1.");
const NUM=/[0-9۰-۹٠-٩]+(?:[٬,٫.][0-9۰-۹٠-٩]+)*/g;
function dict(l){if(l==="fa")return null;global.window={};require(path.join(root,"lang",l+".js"));return window.FI_DICT||{}}
const DICTS={};for(const [l] of LANGS)DICTS[l]=dict(l);
function T(l,s){const D=DICTS[l];if(!D||s==null)return s;s=String(s).trim();if(D[s]!=null)return D[s];const n=[];const k=s.replace(NUM,x=>{n.push(x);return "{"+(n.length-1)+"}"});if(n.length&&D[k]!=null)return D[k].replace(/\{(\d+)\}/g,(x,i)=>lat(n[+i]||""));return s}
const price=(l,n)=>T(l,n?(n>=1e6?fa((n/1e6).toFixed(2)).replace(".","٫")+" میلیون دلار":fa(Math.round(n/1000))+" هزار دلار"):"استعلام قیمت");
const W={fa:["فرصت استانبول","در","از","مشاهدهٔ پروژه در سایت فرصت استانبول"],en:["Forsat Istanbul","in","from","See the project on the Forsat Istanbul website"],tr:["Forsat Istanbul","·","başlangıç","Projeyi Forsat Istanbul sitesinde görün"],ar:["فرصة إسطنبول","في","من","شاهد المشروع على موقع فرصة إسطنبول"],zh:["Forsat Istanbul","·","起价","在 Forsat Istanbul 网站查看项目"]};
fs.rmSync(path.join(root,"p"),{recursive:true,force:true});
const urls=[[BASE,LANGS.map(([l])=>[l,l==="fa"?BASE:BASE+"?lang="+l])]];
for(const p of TRD.filter(p=>!p.hide)){
 const alt=LANGS.map(([l])=>[l,BASE+"p/"+p.code+"/"+(l==="fa"?"":l+"/")]);
 for(const [l,dir,hl] of LANGS){
  const d=path.join(root,"p",p.code,l==="fa"?"":l);fs.mkdirSync(d,{recursive:true});const up=l==="fa"?"../../":"../../../",w=W[l];
  const TE=(l,x)=>{let r=T(l,x);for(const e of ["🛂 ","⏳ ","✓ "])if(r===x&&l!=="fa"){const y=T(l,e+x);if(y!==e+x)r=y.replace(e,"")}return r};
  const name=T(l,p.fa),area=T(l,p.area),gv=p.gv?TE(l,p.gv.l):"";
  const title=`${name} | ${p.code} | ${w[0]}`,desc=`${name} ${w[1]} ${area}، ${p.min?w[2]+" "+price(l,p.min):price(l,0)}. ${gv}`.replace(/،/g,l==="fa"||l==="ar"?"،":",");
  const img=p.img&&p.img[0]?BASE+"img/p/"+p.img[0]:BASE+"img/app512.png";
  const ld={"@context":"https://schema.org","@type":"Residence","name":name,"description":desc,"image":img,"inLanguage":hl,"address":{"@type":"PostalAddress","addressLocality":"Istanbul","addressCountry":"TR"},...(p.min?{"offers":{"@type":"Offer","price":p.min,"priceCurrency":"USD"}}:{})};
  const go=up+(l==="fa"?"":"?lang="+l)+"#p/"+p.code,self=BASE+"p/"+p.code+"/"+(l==="fa"?"":l+"/");
  fs.writeFileSync(path.join(d,"index.html"),`<!DOCTYPE html><html lang="${hl}" dir="${dir}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${self}">
${alt.map(([x,u])=>`<link rel="alternate" hreflang="${LANGS.find(y=>y[0]===x)[2]}" href="${u}">`).join("")}<link rel="alternate" hreflang="x-default" href="${alt[0][1]}">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${img}"><meta property="og:url" content="${self}"><meta property="og:locale" content="${hl.replace("-","_")}">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g,"\\u003c")}</script>
<meta http-equiv="refresh" content="0;url=${go}"><style>body{font-family:Tahoma,sans-serif;background:#04121b;color:#f4efe4;padding:30px;line-height:2}a{color:#2cc4b6}</style></head>
<body><h1>${esc(name)}</h1><p>${esc(p.code)} · ${esc(area)} · ${esc(price(l,p.min))}</p>${(p.desc||[]).slice(1).map(x=>`<h2>${esc(T(l,x[0]))}</h2><p>${esc(T(l,x[1]))}</p>`).join("")}
<p><a href="${go}">${esc(w[3])}</a></p><script>location.replace(${JSON.stringify(go)})</script></body></html>`)}
 urls.push([alt[0][1],alt]);alt.slice(1).forEach(a=>urls.push([a[1],alt]))}
const today=new Date().toISOString().slice(0,10),HL=Object.fromEntries(LANGS.map(x=>[x[0],x[2]]));
fs.writeFileSync(path.join(root,"sitemap.xml"),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.map(([u,alt])=>`<url><loc>${esc(u)}</loc><lastmod>${today}</lastmod>${alt.map(([l,a])=>`<xhtml:link rel="alternate" hreflang="${HL[l]}" href="${esc(a)}"/>`).join("")}</url>`).join("\n")}\n</urlset>\n`);
console.log("pages:",urls.length-1);
