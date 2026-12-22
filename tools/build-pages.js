/* Builds one static page per project and language (p/TR-xxx/ in Persian, p/TR-xxx/en/ … in the other languages)
   for Google, AI assistants and link previews, plus faq/ (the FAQ of js/app.js as plain HTML),
   the Persian information pages of tools/articles.js with their index knowledge/, llms.txt (summary for AI
   assistants) and sitemap.xml with the language versions linked together.
   Run after changing data/projects.js, lang/*.js or the FAQ in js/app.js:  node tools/build-pages.js  */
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
  const img=p.img&&p.img[0]?BASE+"img/p/"+p.img[0]:BASE+"img/og.jpg";
  const ld={"@context":"https://schema.org","@type":"Residence","name":name,"description":desc,"image":img,"inLanguage":hl,"address":{"@type":"PostalAddress","addressLocality":"Istanbul","addressCountry":"TR"},...(p.min?{"offers":{"@type":"Offer","price":p.min,"priceCurrency":"USD"}}:{})};
  const go=up+(l==="fa"?"":"?lang="+l)+"#p/"+p.code,self=BASE+"p/"+p.code+"/"+(l==="fa"?"":l+"/");
  fs.writeFileSync(path.join(d,"index.html"),`<!DOCTYPE html><html lang="${hl}" dir="${dir}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${self}">
${alt.map(([x,u])=>`<link rel="alternate" hreflang="${LANGS.find(y=>y[0]===x)[2]}" href="${u}">`).join("")}<link rel="alternate" hreflang="x-default" href="${alt[0][1]}">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${img}"><meta property="og:url" content="${self}"><meta property="og:locale" content="${hl.replace("-","_")}">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g,"\\u003c")}</script>
<style>html :where(:not(bdi,[dir=auto])){direction:inherit;font-weight:inherit}html bdi{font-weight:inherit}b,strong{font-weight:bolder}h1,h2,h3,h4,h5,h6,th{font-weight:bold}textarea,option{font-weight:400}html[dir=rtl],[dir=rtl]{direction:rtl}html[dir=ltr],[dir=ltr]{direction:ltr}body{font-family:Tahoma,sans-serif;background:#04121b;color:#f4efe4;padding:30px;line-height:2}a{color:#2cc4b6}html[lang^=fa] body,html[lang^=ar] body{direction:rtl}</style></head>
<body><h1>${esc(name)}</h1><p>${esc(p.code)} · ${esc(area)} · ${esc(price(l,p.min))}</p>${(p.desc||[]).slice(1).map(x=>`<h2>${esc(T(l,x[0]))}</h2><p>${esc(T(l,x[1]))}</p>`).join("")}
<p><a href="${go}">${esc(w[3])}</a></p><script>location.replace(${JSON.stringify(go)})</script></body></html>`)}
 urls.push([alt[0][1],alt]);alt.slice(1).forEach(a=>urls.push([a[1],alt]))}
/* faq/: same questions as the home page, readable without JavaScript (AI search bots do not run scripts) */
const FAQ=eval(fs.readFileSync(path.join(root,"js/app.js"),"utf8").match(/const FAQ=(\[[\s\S]*?\]);\n/)[1]);
const Q={fa:["سؤالات پرتکرار خرید ملک، اقامت و پاسپورت ترکیه","پاسخ‌های فرصت استانبول دربارهٔ خرید ملک در استانبول، شهروندی ترکیه با ۴۰۰ هزار دلار، اقامت ملکی و هزینه‌ها.","قوانین تا دسامبر ۲۰۲۶ است و ممکن است تغییر کند. این صفحه مشاورهٔ حقوقی یا مالیاتی نیست.","پروژه‌ها","رفتن به سایت"],
en:["Buying property in Türkiye, residence and citizenship: questions and answers","Answers from Forsat Istanbul on buying property in Istanbul, Turkish citizenship from $400,000, property residence and costs.","Rules as of December 2026; they may change. This is not legal or tax advice.","Projects","Go to the website"],
tr:["Türkiye'de gayrimenkul, oturum ve vatandaşlık: sorular ve cevaplar","Forsat Istanbul'dan İstanbul'da gayrimenkul alımı, 400.000 dolardan Türk vatandaşlığı, gayrimenkulle oturum ve masraflar hakkında cevaplar.","Kurallar Aralık 2026 itibarıyladır ve değişebilir. Hukuki veya vergi danışmanlığı değildir.","Projeler","Siteye git"],
ar:["شراء العقارات والإقامة والجنسية في تركيا: أسئلة وأجوبة","إجابات فرصة إسطنبول عن شراء العقارات في إسطنبول والجنسية التركية ابتداءً من 400 ألف دولار والإقامة العقارية والتكاليف.","القواعد حتى ديسمبر 2026 وقد تتغير. هذه ليست استشارة قانونية أو ضريبية.","المشاريع","الانتقال إلى الموقع"],
zh:["土耳其购房、居留与入籍问答","Forsat Istanbul 解答伊斯坦布尔购房、40 万美元起的土耳其入籍、购房居留及费用问题。","规定截至 2026 年 12 月，可能会有变动。本页不构成法律或税务建议。","项目","前往网站"]};
const CSS=up=>`<style>html :where(:not(bdi,[dir=auto])){direction:inherit;font-weight:inherit}html bdi{font-weight:inherit}b,strong{font-weight:bolder}h1,h2,h3,h4,h5,h6,th{font-weight:bold}textarea,option{font-weight:400}html[dir=rtl],[dir=rtl]{direction:rtl}html[dir=ltr],[dir=ltr]{direction:ltr}@font-face{font-family:Estedad;src:url(${up}fonts/estedad.woff2) format("woff2");font-weight:100 900;font-display:swap}*{box-sizing:border-box}body{margin:0;font-family:Estedad,Tahoma,sans-serif;background:#04121b;color:#f4efe4;line-height:1.95}main{max-width:820px;margin:0 auto;padding:28px 18px 60px}a{color:#2cc4b6}nav{display:flex;flex-wrap:wrap;gap:6px 16px;font-size:14px}h1{font-size:clamp(24px,5vw,36px);line-height:1.4}h2{font-size:19px;margin:30px 0 4px}p{margin:0 0 10px}.m{color:#a9b8bd}li{margin:4px 0}table{width:100%;border-collapse:collapse;margin:10px 0 16px;font-size:15px}td,th{border:1px solid #21414f;padding:8px 10px;text-align:start;vertical-align:top}th{background:#0b2430}.tw{overflow-x:auto}.btn{display:inline-block;background:#2cc4b6;color:#02201c;border-radius:30px;padding:9px 20px;text-decoration:none;font-weight:700}</style>`;
const SHOWN=TRD.filter(p=>!p.hide),faqAlt=LANGS.map(([l])=>[l,BASE+"faq/"+(l==="fa"?"":l+"/")]);
for(const [l,dir,hl] of LANGS){
 const d=path.join(root,"faq",l==="fa"?"":l);fs.mkdirSync(d,{recursive:true});const up=l==="fa"?"../":"../../",q=Q[l],w=W[l],self=BASE+"faq/"+(l==="fa"?"":l+"/"),title=q[0]+" | "+w[0];
 const qa=FAQ.map(f=>f.map(x=>T(l,x)));
 const ld={"@context":"https://schema.org","@type":"FAQPage","url":self,"name":title,"inLanguage":hl,"publisher":{"@type":"RealEstateAgent","@id":BASE+"#org","name":"Forsat Istanbul","url":BASE},"mainEntity":qa.map(f=>({"@type":"Question","name":f[0],"acceptedAnswer":{"@type":"Answer","text":f[1]}}))};
 fs.writeFileSync(path.join(d,"index.html"),`<!DOCTYPE html><html lang="${hl}" dir="${dir}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(q[1])}"><link rel="canonical" href="${self}">
${faqAlt.map(([x,u])=>`<link rel="alternate" hreflang="${LANGS.find(y=>y[0]===x)[2]}" href="${u}">`).join("")}<link rel="alternate" hreflang="x-default" href="${faqAlt[0][1]}">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(q[1])}"><meta property="og:image" content="${BASE}img/og.jpg"><meta property="og:url" content="${self}">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g,"\\u003c")}</script><link rel="icon" href="${up}img/icon64.png">
${CSS(up)}<style id="rtl">html[lang^=fa] body,html[lang^=ar] body{direction:rtl}</style></head>
<body><main><nav><a href="${up}${l==="fa"?"":"?lang="+l}">${esc(w[0])}</a>${LANGS.map(([x])=>x===l?"":`<a href="${up}faq/${x==="fa"?"":x+"/"}" lang="${x}">${{fa:"فارسی",en:"English",tr:"Türkçe",ar:"العربية",zh:"中文"}[x]}</a>`).join("")}</nav>
<h1>${esc(q[0])}</h1><p>${esc(q[1])}</p><p class="m">${esc(q[2])}</p>
${qa.map(f=>`<h2>${esc(f[0])}</h2><p>${esc(f[1])}</p>`).join("\n")}
<h2>${esc(q[3])}</h2><ul>${SHOWN.map(p=>`<li><a href="${up}p/${p.code}/${l==="fa"?"":l+"/"}">${esc(p.code+" · "+T(l,p.fa)+" · "+T(l,p.area)+" · "+price(l,p.min))}</a></li>`).join("")}</ul>
<p><a href="${up}${l==="fa"?"":"?lang="+l}">${esc(q[4])}</a></p></main></body></html>`)}
faqAlt.forEach(a=>urls.push([a[1],faqAlt]));
/* Persian information pages */
const ART=require("./articles.js"),bySlug=Object.fromEntries(ART.map(a=>[a.slug,a])),CHECK_DAYS=90;
const faDate=d=>new Intl.DateTimeFormat("fa-IR-u-ca-gregory",{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"}).format(new Date(d));
const inl=s=>esc(s).replace(/\[([^\]]+)\]\(([^)]+)\)/g,(x,t,u)=>{if(!u.startsWith("/"))return `<a href="${u}" target="_blank" rel="noopener"><span dir="ltr">${t}</span></a>`;
 const p=u.slice(1).replace(/#.*/,"").replace(/\/$/,"");if(p&&p!=="faq"&&p!=="knowledge"&&!bySlug[p])throw Error("unknown link "+u);return `<a href="../${u.slice(1)}">${t}</a>`});
function text(s){const out=[];let kind="",buf=[];const flush=()=>{if(!buf.length)return;
  if(kind==="li")out.push(`<ul>${buf.map(x=>`<li>${inl(x)}</li>`).join("")}</ul>`);
  else if(kind==="tr"){const r=buf.map(x=>x.split(" | "));out.push(`<div class="tw"><table><thead><tr>${r[0].map(c=>`<th>${inl(c)}</th>`).join("")}</tr></thead><tbody>${r.slice(1).map(q=>`<tr>${q.map(c=>`<td>${inl(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`)}
  else out.push(...buf.map(x=>`<p>${inl(x)}</p>`));buf=[]};
 for(const l of s.split("\n")){const k=l.startsWith("- ")?"li":l.startsWith("| ")?"tr":"p";if(k!==kind){flush();kind=k}buf.push(k==="p"?l:l.slice(2))}flush();return out.join("\n")}
const ORG={"@type":"RealEstateAgent","@id":BASE+"#org","name":"Forsat Istanbul","alternateName":"فرصت استانبول","url":BASE,"logo":BASE+"img/app512.png","image":BASE+"img/og.jpg","telephone":"+905555256752","areaServed":"Istanbul, Türkiye"};
function info(slug,a,inner,node,crumbs){const self=BASE+slug+"/",d=path.join(root,slug);fs.mkdirSync(d,{recursive:true});
 const ld={"@context":"https://schema.org","@graph":[ORG,{"@type":"BreadcrumbList","itemListElement":[["فرصت استانبول",BASE],...crumbs].map((c,i)=>({"@type":"ListItem","position":i+1,"name":c[0],"item":c[1]}))},node]},title=a.title+" | فرصت استانبول";
 fs.writeFileSync(path.join(d,"index.html"),`<!DOCTYPE html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(a.desc)}"><link rel="canonical" href="${self}">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(a.desc)}"><meta property="og:image" content="${BASE}img/og.jpg"><meta property="og:url" content="${self}"><meta property="og:locale" content="fa_IR">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g,"\\u003c")}</script><link rel="icon" href="../img/icon64.png">
${CSS("../")}<style id="rtl">html[lang^=fa] body,html[lang^=ar] body{direction:rtl}</style></head>
<body><main><nav><a href="../">فرصت استانبول</a><a href="../knowledge/">مرکز دانش</a><a href="../faq/">سؤالات پرتکرار</a><a href="../about/">دربارهٔ ما</a><a href="../contact/">تماس</a></nav>
<h1>${esc(a.h1)}</h1><p>${esc(a.lead)}</p>
${inner}</main></body></html>`);urls.push([self,[["fa",self]]])}
const KN=["مرکز دانش",BASE+"knowledge/"],GUIDES=ART.filter(a=>!a.kind);
for(const a of ART){const self=BASE+a.slug+"/",art=!a.kind;for(const r of a.rel)if(!bySlug[r])throw Error("unknown related page "+r);
 if(Date.now()-new Date(a.checked||Date.now())>CHECK_DAYS*864e5)console.log("sources to check again:",a.slug,a.checked);
 info(a.slug,a,`${art?`<p class="m">آخرین بررسی منابع: ${faDate(a.checked)}</p>`:""}${a.body.map(b=>`<h2>${esc(b[0])}</h2>${text(b[1])}`).join("\n")}
<p><a class="btn" href="https://wa.me/905555256752?text=${encodeURIComponent("سلام، دربارهٔ «"+a.h1+"» سؤال دارم.")}" target="_blank" rel="noopener">پرسیدن از مشاور در واتساپ</a></p>
${a.src.length?`<h2>منابع</h2><ul>${a.src.map(x=>`<li><a href="${esc(x[1])}" target="_blank" rel="noopener">${esc(x[0])}</a></li>`).join("")}</ul>`:""}${art?'<p class="m">این مطلب اطلاعات عمومی است و جای مشاورهٔ حقوقی یا مالیاتی را نمی‌گیرد.</p>':""}
<h2>مطالب مرتبط</h2><ul>${a.rel.map(r=>`<li><a href="../${r}/">${esc(bySlug[r].h1)}</a></li>`).join("")}</ul>`,
 art?{"@type":"Article","@id":self+"#article","headline":a.h1,"description":a.desc,"inLanguage":"fa","mainEntityOfPage":self,"image":BASE+"img/og.jpg","datePublished":a.published||a.checked,"dateModified":a.checked,"author":{"@id":BASE+"#org"},"publisher":{"@id":BASE+"#org"},"citation":a.src.map(x=>x[1])}
 :{"@type":a.kind,"@id":self+"#page","url":self,"name":a.h1,"description":a.desc,"inLanguage":"fa","mainEntity":{"@id":BASE+"#org"}},[...(art?[KN]:[]),[a.h1,self]])}
info("knowledge",{h1:"مرکز دانش ملک و اقامت ترکیه",title:"مرکز دانش خرید ملک، شهروندی و اقامت ترکیه",desc:"راهنماهای فارسی شهروندی ترکیه با خرید ملک، اقامت، هزینه‌ها و خرید از ایران، با منبع و تاریخ بررسی.",lead:"راهنماهای منبع‌دار برای کسانی که دربارهٔ خرید ملک در ترکیه تحقیق می‌کنند."},
 `<ul>${GUIDES.map(a=>`<li><h2><a href="../${a.slug}/">${esc(a.h1)}</a></h2><p>${esc(a.desc)}</p></li>`).join("")}</ul><p><a href="../faq/">سؤالات پرتکرار</a></p>
<h2>این مطالب چطور نوشته می‌شوند</h2><ul><li>منبع عددهای حقوقی و مالیاتی و تاریخ بررسی، در هر صفحه آمده است.</li><li>اگر موضوعی فقط در خبرها آمده و اطلاعیهٔ رسمی آن را ندیده‌ایم، همین را می‌نویسیم.</li><li>محدودیت‌ها و ریسک‌ها هم نوشته می‌شود و هیچ اقامت، تابعیت یا سودی تضمین نمی‌شود.</li></ul>`,
 {"@type":"CollectionPage","@id":BASE+"knowledge/#page","url":BASE+"knowledge/","name":"مرکز دانش ملک و اقامت ترکیه","inLanguage":"fa","hasPart":GUIDES.map(a=>({"@id":BASE+a.slug+"/#article"}))},[KN]);
fs.writeFileSync(path.join(root,"llms.txt"),`# Forsat Istanbul (فرصت استانبول)

> Persian-speaking team in Istanbul that helps buyers with property in Istanbul, Turkish citizenship by property purchase and Turkish residence, from the first consultation to the title deed and after-sales follow-up. The website is available in Persian, English, Turkish, Arabic and Chinese.

- Website: ${BASE}
- WhatsApp: +90 555 525 67 52
- The first consultation is free.
- Projects are identified by code (TR-001 and so on). Developer names and exact addresses are given in consultation.
- Prices come from the developers and may change.

## Main pages

- [Home](${BASE}?lang=en): projects, citizenship and residence paths, cost, instalment and rental-yield calculators, district guide
- [Questions and answers](${BASE}faq/en/)
- [About](${BASE}about/) and [contact](${BASE}contact/) (in Persian)
- [Sitemap](${BASE}sitemap.xml)

## Guides in Persian

${GUIDES.map(a=>`- [${a.h1}](${BASE}${a.slug}/): ${a.desc}`).join("\n")}

## Projects

${SHOWN.map(p=>`- [${p.code}: ${T("en",p.fa)}](${BASE}p/${p.code}/en/): ${T("en",p.area)}, ${p.min?"from $"+p.min.toLocaleString("en-US"):"price on request"}`).join("\n")}

## Other languages

${LANGS.filter(([l])=>l!=="en").map(([l])=>`- ${{fa:"فارسی",tr:"Türkçe",ar:"العربية",zh:"中文"}[l]}: [home](${BASE}${l==="fa"?"":"?lang="+l}), [questions and answers](${BASE}faq/${l==="fa"?"":l+"/"})`).join("\n")}

## Questions and answers (rules as of December 2026)

${FAQ.map(f=>`### ${T("en",f[0])}\n\n${T("en",f[1])}`).join("\n\n")}
`);
const today=new Date().toISOString().slice(0,10),HL=Object.fromEntries(LANGS.map(x=>[x[0],x[2]]));
fs.writeFileSync(path.join(root,"sitemap.xml"),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.map(([u,alt])=>`<url><loc>${esc(u)}</loc><lastmod>${today}</lastmod>${alt.map(([l,a])=>`<xhtml:link rel="alternate" hreflang="${HL[l]}" href="${esc(a)}"/>`).join("")}</url>`).join("\n")}\n</urlset>\n`);
console.log("pages:",urls.length-1);
require("./stamp.js");
