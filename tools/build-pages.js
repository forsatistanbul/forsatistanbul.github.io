/* Builds one ordinary static page per project and language (p/TR-xxx/ in Persian, p/TR-xxx/en/ … in the other languages; no redirect)
   for Google, AI assistants and link previews, plus faq/ (the FAQ of js/app.js as plain HTML),
   the Persian information pages of tools/articles.js with their index knowledge/, llms.txt (summary for AI
   assistants) and sitemap.xml with the language versions linked together.
   Run after changing data/projects.js, lang/*.js or the FAQ in js/app.js:  node tools/build-pages.js  */
const fs=require("fs"),path=require("path");const root=path.join(__dirname,"..");
const {lockHtml}=require("./lock-colors.js"),{themeHtml}=require("./static-theme.js");const _w=fs.writeFileSync;fs.writeFileSync=(f,d,...r)=>_w(f,/\.html$/.test(f)&&!/admin\.html$/.test(f)/* the panel has its own look */&&typeof d==="string"?lockHtml(themeHtml(d)):d,...r);
const _app=fs.readFileSync(path.join(__dirname,"..","js","app.js"),"utf8");
const AMEN=Function("return "+_app.match(/const AMEN=(\{[^}]*\})/)[1])(),SIDEMAP=Function("return "+_app.match(/const SIDE_OF=(\{[^}]*\})/)[1])();
const pSide=p=>{if(!/استانبول|istanbul/i.test(p.city||"استانبول"))return "";const v=p.side==="as"||p.side==="eu"?p.side:SIDEMAP[p.reg];return v==="eu"?"بخش اروپایی":v==="as"?"بخش آسیایی":""};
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
const W={fa:["فرصت استانبول","در","از","مشاهدهٔ پروژه در سایت فرصت استانبول"],en:["Forsat Istanbul","in","from","See the project on the Forsat Istanbul website"],tr:["Forsat Istanbul","·","başlangıç","Projeyi Forsat Istanbul sitesinde görün"],ar:["فرصت إسطنبول","في","من","شاهد المشروع على موقع فرصت إسطنبول"],zh:["Forsat Istanbul","·","起价","在 Forsat Istanbul 网站查看项目"]};
fs.rmSync(path.join(root,"p"),{recursive:true,force:true});
const urls=[[BASE,LANGS.map(([l])=>[l,l==="fa"?BASE:BASE+l+"/"])]];

/* faq/: same questions as the home page, readable without JavaScript (AI search bots do not run scripts) */
const FAQ=eval(fs.readFileSync(path.join(root,"js/app.js"),"utf8").match(/const FAQ=(\[[\s\S]*?\]);\n/)[1]);
const Q={fa:["سؤالات پرتکرار خرید ملک، اقامت و پاسپورت ترکیه","پاسخ‌های فرصت استانبول دربارهٔ خرید ملک در استانبول، شهروندی ترکیه با ۴۰۰ هزار دلار، اقامت ملکی و هزینه‌ها.","قوانین تا دسامبر ۲۰۲۶ است و ممکن است تغییر کند. این صفحه مشاورهٔ حقوقی یا مالیاتی نیست.","پروژه‌ها","رفتن به سایت"],
en:["Buying property in Türkiye, residence and citizenship: questions and answers","Answers from Forsat Istanbul on buying property in Istanbul, Turkish citizenship from $400,000, property residence and costs.","Rules as of December 2026; they may change. This is not legal or tax advice.","Projects","Go to the website"],
tr:["Türkiye'de gayrimenkul, oturum ve vatandaşlık: sorular ve cevaplar","Forsat Istanbul'dan İstanbul'da gayrimenkul alımı, 400.000 dolardan Türk vatandaşlığı, gayrimenkulle oturum ve masraflar hakkında cevaplar.","Kurallar Aralık 2026 itibarıyladır ve değişebilir. Hukuki veya vergi danışmanlığı değildir.","Projeler","Siteye git"],
ar:["شراء العقارات والإقامة والجنسية في تركيا: أسئلة وأجوبة","إجابات فرصت إسطنبول عن شراء العقارات في إسطنبول والجنسية التركية ابتداءً من 400 ألف دولار والإقامة العقارية والتكاليف.","القواعد حتى ديسمبر 2026 وقد تتغير. هذه ليست استشارة قانونية أو ضريبية.","المشاريع","الانتقال إلى الموقع"],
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
<body><main class="faq"><nav><a href="${up}${l==="fa"?"":l+"/"}">${esc(w[0])}</a>${LANGS.map(([x])=>x===l?"":`<a href="${up}faq/${x==="fa"?"":x+"/"}" lang="${x}">${{fa:"فارسی",en:"English",tr:"Türkçe",ar:"العربية",zh:"中文"}[x]}</a>`).join("")}</nav>
<h1>${esc(q[0])}</h1><p>${esc(q[1])}</p><p class="m">${esc(q[2])}</p>
${qa.map(f=>`<h2 class="q">${esc(f[0])}</h2><p class="a">${esc(f[1])}</p>`).join("\n")}
<h2>${esc(q[3])}</h2><ul>${SHOWN.map(p=>`<li><a href="${up}p/${p.code}/${l==="fa"?"":l+"/"}">${esc(p.code+" · "+T(l,p.fa)+" · "+T(l,p.area)+" · "+price(l,p.min))}</a></li>`).join("")}</ul>
<p><a href="${up}${l==="fa"?"":l+"/"}">${esc(q[4])}</a></p></main></body></html>`)}
faqAlt.forEach(a=>urls.push([a[1],faqAlt]));
/* Persian information pages */
const ART=require("./articles.js"),bySlug=Object.fromEntries(ART.map(a=>[a.slug,a])),CHECK_DAYS=90;
const faDate=d=>new Intl.DateTimeFormat("fa-IR-u-ca-gregory",{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"}).format(new Date(d));
const inl=s=>esc(s).replace(/\[([^\]]+)\]\(([^)]+)\)/g,(x,t,u)=>{if(!u.startsWith("/"))return `<a href="${u}" target="_blank" rel="noopener"><span dir="auto">${t}</span></a>`;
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
/* section pages (services/, projects/, residency/, districts/): the same content as the site's own pages, readable without JavaScript, in five languages; ordinary pages (no redirect), with a button to the live page */
const APP=fs.readFileSync(path.join(root,"js/app.js"),"utf8");
 const grab=n=>{const m=APP.match(new RegExp("const "+n+"=(\\[[\\s\\S]*?\\]);\\n"));if(!m)throw Error("section data not found: "+n);const ic=()=>"",ic3=()=>"";return eval(m[1])};
 const SVG2=grab("SVG2"),PATHS=grab("PATHS"),STEPS=grab("STEPS"),DIST=grab("DIST");
 const SPCSS="img.hero{display:block;width:100%;max-width:100%;height:auto;border-radius:18px}@media(max-width:700px){header nav{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;max-width:100%}header nav a{white-space:nowrap;flex:none}}body{background:#f6f1e8;color:#0b2433}main{max-width:960px}header{position:sticky;top:0;z-index:5;display:flex;flex-wrap:wrap;align-items:center;gap:10px 20px;padding:12px 20px;background:rgba(255,255,255,.85);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border-bottom:1px solid rgba(11,36,51,.08)}header .lg{display:flex;align-items:center;gap:10px;font-weight:900;color:#0b2433;text-decoration:none}header .lg img{border-radius:12px}header nav{gap:4px 6px}header nav a{padding:6px 12px;border-radius:20px;color:#0b2433;text-decoration:none;font-weight:600}header nav a:hover{background:rgba(44,196,182,.15)}a{color:#0b7a73}.m{color:#56707e}h1{color:#0b2433;margin-top:10px}h2{color:#0b2433}h3{font-size:17px;margin:14px 0 2px;color:#0b2433}main.services h3,main.districts h2+p{}main.services h3{padding-top:12px;border-top:1px solid rgba(11,36,51,.08)}main.projects ul{list-style:none;padding:0;display:grid;gap:12px}main.projects li{background:#fff;border:1px solid rgba(11,36,51,.08);border-radius:18px;padding:14px 18px}main.projects h2{margin:0;font-size:18px}.btn{background:#0a7a70;color:#fff;margin-top:14px}main>nav{margin-top:30px}footer{text-align:center;padding:20px;color:#56707e;font-size:13px}";
 const NAV={fa:["خدمات ما","پروژه‌ها","اقامت و پاسپورت","محله‌ها","سؤالات پرتکرار","رفتن به سایت"],en:["Our services","Projects","Residence and passport","Districts","Questions and answers","Go to the website"],tr:["Hizmetlerimiz","Projeler","Oturum ve pasaport","Semtler","Sorular ve cevaplar","Siteye git"],ar:["خدماتنا","المشاريع","الإقامة والجواز","الأحياء","أسئلة وأجوبة","الانتقال إلى الموقع"],zh:["我们的服务","项目","居留与护照","区域","常见问题","前往网站"]};
 const PGS=[
  ["services","services",{fa:["خدمات فرصت استانبول؛ خرید ملک، اقامت و پاسپورت ترکیه","از انتخاب پروژه و بررسی حقوقی تا انتقال سند، شهروندی، اقامت، حساب بانکی، اجاره و فروش دوباره."],en:["Forsat Istanbul services: property, residence and Turkish citizenship","From choosing a project and the legal check to the title deed, citizenship, residence, bank account, rental and resale."],tr:["Forsat Istanbul hizmetleri: mülk, oturum ve Türk vatandaşlığı","Proje seçimi ve hukuki incelemeden tapuya, vatandaşlığa, oturuma, banka hesabına, kiraya ve yeniden satışa."],ar:["خدمات فرصت إسطنبول: العقار والإقامة والجنسية التركية","من اختيار المشروع والفحص القانوني إلى السند والجنسية والإقامة والحساب البنكي والإيجار وإعادة البيع."],zh:["Forsat Istanbul 服务：购房、居留与土耳其国籍","从选择项目、法律审核到产权过户、入籍、居留、银行账户、出租与转售。"]},
   l=>SVG2.map(([g,,L])=>`<h2>${esc(T(l,g))}</h2>${L.map(([,t,d])=>`<h3>${esc(T(l,t))}</h3><p>${esc(T(l,d))}</p>`).join("")}`).join("\n")],
  ["projects","projects",{fa:["پروژه‌های فرصت استانبول؛ آپارتمان برای خرید در استانبول","پروژه‌های بررسی‌شده در استانبول با قیمت شروع و شرایط شهروندی ترکیه."],en:["Forsat Istanbul projects: apartments to buy in Istanbul","Vetted projects in Istanbul with starting prices and Turkish citizenship terms."],tr:["Forsat Istanbul projeleri: İstanbul'da satılık daireler","İstanbul'da başlangıç fiyatları ve vatandaşlık şartlarıyla incelenmiş projeler."],ar:["مشاريع فرصت إسطنبول: شقق للشراء في إسطنبول","مشاريع مدروسة في إسطنبول مع أسعار البدء وشروط الجنسية التركية."],zh:["Forsat Istanbul 项目：伊斯坦布尔在售公寓","伊斯坦布尔经审核的项目，含起价与土耳其入籍条件。"]},
   (l,up)=>`<ul>${SHOWN.map(p=>`<li><h2><a href="${up}p/${p.code}/${l==="fa"?"":l+"/"}">${esc(p.code)} · ${esc(T(l,p.fa))}</a></h2><p>${esc(T(l,p.area))} · ${esc(price(l,p.min))}${p.gv?" · "+esc(T(l,p.gv.l)):""}</p></li>`).join("")}</ul>`],
  ["residency","paths",{fa:["اقامت و پاسپورت ترکیه؛ مسیرها و مراحل خرید","شهروندی ترکیه با خرید ملک از ۴۰۰ هزار دلار، اقامت ملکی، اقامت سرمایه‌گذاری و مراحل خرید قدم‌به‌قدم."],en:["Turkish residence and passport: routes and buying steps","Turkish citizenship by property from $400,000, property residence, investment residence and the buying steps."],tr:["Türkiye oturum ve pasaport: yollar ve satın alma adımları","400.000 dolardan mülkle vatandaşlık, mülk oturumu, yatırım oturumu ve satın alma adımları."],ar:["الإقامة والجواز التركي: المسارات ومراحل الشراء","الجنسية التركية بشراء عقار من 400 ألف دولار، والإقامة العقارية، وإقامة الاستثمار، ومراحل الشراء."],zh:["土耳其居留与护照：途径与购房步骤","购买40万美元起房产入籍、购房居留、投资居留及购房步骤。"]},
   l=>PATHS.map(p=>`<h2>${esc(T(l,p.t))}</h2><p><b>${esc(T(l,p.amt))}</b> · ${esc(T(l,p.sub))}</p><ul>${p.li.map(x=>`<li>${esc(T(l,x))}</li>`).join("")}</ul>`).join("\n")+`<h2>${esc(T(l,"مراحل خرید"))}</h2><ol>${STEPS.map(s=>`<li><b>${esc(T(l,s[1]))}</b>: ${esc(T(l,s[2]))}</li>`).join("")}</ol>`],
  ["districts","districts",{fa:["محله‌های استانبول برای خرید ملک","شیشلی، ماسلاک، بشیکتاش، کادیکوی، آتاشهیر و غرب استانبول؛ ویژگی هر محله برای زندگی و سرمایه‌گذاری."],en:["Istanbul districts for buying property","Şişli, Maslak, Beşiktaş, Kadıköy, Ataşehir and western Istanbul: what each district offers for living and investment."],tr:["Mülk almak için İstanbul semtleri","Şişli, Maslak, Beşiktaş, Kadıköy, Ataşehir ve Batı İstanbul: yaşam ve yatırım için her semtin özellikleri."],ar:["أحياء إسطنبول لشراء العقار","شيشلي وماسلاك وبشكتاش وكاديكوي وأتاشهير وغرب إسطنبول: ما يقدمه كل حي للسكن والاستثمار."],zh:["伊斯坦布尔购房区域","希什利、马斯拉克、贝西克塔斯、卡德柯伊、阿塔谢希尔及伊斯坦布尔西部：各区居住与投资特点。"]},
   l=>DIST.map(d=>`<h2>${esc(T(l,d[1]))} (${esc(d[4])})</h2><p>${esc(T(l,d[2]))}</p><p class="m">${d[3].map(x=>esc(T(l,x))).join(" · ")}</p>`).join("\n")]];
 for(const [slug,hash,M,body] of PGS){const alt=LANGS.map(([l])=>[l,BASE+slug+"/"+(l==="fa"?"":l+"/")]);
  for(const [l,dir,hl] of LANGS){const d=path.join(root,slug,l==="fa"?"":l);fs.mkdirSync(d,{recursive:true});const up=l==="fa"?"../":"../../",[h1,desc]=M[l],w=W[l],n=NAV[l],self=alt.find(a=>a[0]===l)[1],title=h1+" | "+w[0];
   const go=up+(l==="fa"?"":l+"/")+"#"+hash,sec=s=>`${up}${s}/${l==="fa"?"":l+"/"}`;
   const ld={"@context":"https://schema.org","@type":"WebPage","url":self,"name":title,"description":desc,"inLanguage":hl,"isPartOf":{"@type":"WebSite","url":BASE,"name":"Forsat Istanbul"},"publisher":{"@type":"RealEstateAgent","@id":BASE+"#org","name":"Forsat Istanbul","url":BASE}};
   fs.writeFileSync(path.join(d,"index.html"),`<!DOCTYPE html><html lang="${hl}" dir="${dir}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${self}">
${alt.map(([x,u])=>`<link rel="alternate" hreflang="${LANGS.find(y=>y[0]===x)[2]}" href="${u}">`).join("")}<link rel="alternate" hreflang="x-default" href="${alt[0][1]}">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${BASE}img/og.jpg"><meta property="og:url" content="${self}">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g,"\\u003c")}</script><link rel="icon" href="${up}img/icon64.png">
${CSS(up)}<style id="rtl">html[lang^=fa] body,html[lang^=ar] body{direction:rtl}</style><style>${SPCSS}</style></head>
<body><header><a class="lg" href="${up}${l==="fa"?"":l+"/"}"><img src="${up}img/logo192.webp" alt="" width="40" height="40">${esc(w[0])}</a><nav><a href="${sec("services")}">${esc(n[0])}</a><a href="${sec("projects")}">${esc(n[1])}</a><a href="${sec("residency")}">${esc(n[2])}</a><a href="${sec("districts")}">${esc(n[3])}</a><a href="${up}faq/${l==="fa"?"":l+"/"}">${esc(n[4])}</a></nav></header><main class="${slug}">
<h1>${esc(h1)}</h1><p>${esc(desc)}</p>
${body(l,up)}
<p><a class="btn" href="${go}">${esc(n[5])}</a></p>
<nav>${LANGS.map(([x])=>x===l?"":`<a href="${up}${slug}/${x==="fa"?"":x+"/"}" lang="${x}">${{fa:"فارسی",en:"English",tr:"Türkçe",ar:"العربية",zh:"中文"}[x]}</a>`).join("")}</nav>
</main><footer>© ${new Date().getFullYear()} ${esc(w[0])}</footer></body></html>`)}
  urls.push([alt[0][1],alt]);alt.slice(1).forEach(a=>urls.push([a[1],alt]))}
/* shared page frame for the ordinary pages below: day colours, header with logo and menu, language links */
function frame({l,dir,hl,up,slug,title,desc,alt,ld,img,body}){const w=W[l],n=NAV[l],self=alt.find(a=>a[0]===l)[1],sec=s=>`${up}${s}/${l==="fa"?"":l+"/"}`;
 return `<!DOCTYPE html><html lang="${hl}" dir="${dir}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${self}">
${alt.map(([x,u])=>`<link rel="alternate" hreflang="${LANGS.find(y=>y[0]===x)[2]}" href="${u}">`).join("")}<link rel="alternate" hreflang="x-default" href="${alt[0][1]}">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${img||BASE+"img/og.jpg"}"><meta property="og:url" content="${self}"><meta property="og:locale" content="${hl.replace("-","_")}"><meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g,"\\u003c")}</script><link rel="icon" href="${up}img/icon64.png"><meta name="theme-color" content="#f6f1e8">
${CSS(up)}<style id="rtl">html[lang^=fa] body,html[lang^=ar] body{direction:rtl}</style><style>${SPCSS}</style></head>
<body><header><a class="lg" href="${up}${l==="fa"?"":l+"/"}"><img src="${up}img/logo192.webp" alt="" width="40" height="40">${esc(w[0])}</a><nav><a href="${sec("services")}">${esc(n[0])}</a><a href="${sec("projects")}">${esc(n[1])}</a><a href="${sec("residency")}">${esc(n[2])}</a><a href="${sec("districts")}">${esc(n[3])}</a><a href="${sec("about")}">${esc(PX[l][4])}</a><a href="${sec("contact")}">${esc(PX[l][5])}</a></nav></header><main class="${slug}">
${body}
<nav>${LANGS.map(([x])=>x===l?"":`<a href="${up}${slug.replace(/^p-/,"p/")}/${x==="fa"?"":x+"/"}" lang="${x}">${{fa:"فارسی",en:"English",tr:"Türkçe",ar:"العربية",zh:"中文"}[x]}</a>`).join("")}</nav></main><footer>© ${new Date().getFullYear()} ${esc(w[0])}</footer></body></html>`}
const PX={fa:["بازگشت به پروژه‌ها","دیدن پروژه در سایت","پرسیدن در واتساپ","سلام، دربارهٔ پروژهٔ {c} اطلاعات بیشتری می‌خواهم.","درباره ما","تماس با ما"],
 en:["Back to projects","Open the project on the website","Ask on WhatsApp","Hello, I would like more information about project {c}.","About us","Contact"],
 tr:["Projelere dön","Projeyi sitede aç","WhatsApp'tan sorun","Merhaba, {c} projesi hakkında daha fazla bilgi istiyorum.","Hakkımızda","İletişim"],
 ar:["العودة إلى المشاريع","افتح المشروع على الموقع","اسأل عبر واتساب","مرحبًا، أريد مزيدًا من المعلومات عن المشروع {c}.","من نحن","اتصل بنا"],
 zh:["返回项目列表","在网站上打开该项目","WhatsApp 咨询","您好，我想了解项目 {c} 的更多信息。","关于我们","联系我们"]};
/* p/TR-xxx/: one ordinary page per project and language; shared links land here */
for(const p of TRD.filter(p=>!p.hide)){
 const alt=LANGS.map(([l])=>[l,BASE+"p/"+p.code+"/"+(l==="fa"?"":l+"/")]);
 for(const [l,dir,hl] of LANGS){
  const d=path.join(root,"p",p.code,l==="fa"?"":l);fs.mkdirSync(d,{recursive:true});const up=l==="fa"?"../../":"../../../",w=W[l],x=PX[l];
  const TE=(l,s)=>{let r=T(l,s);for(const e of ["🛂 ","⏳ ","✓ "])if(r===s&&l!=="fa"){const y=T(l,e+s);if(y!==e+s)r=y.replace(e,"")}return r};
  const name=T(l,p.fa),area=T(l,p.area),gv=p.gv?TE(l,p.gv.l):"";
  const title=`${name} | ${p.code} | ${w[0]}`,desc=`${name} ${w[1]} ${area}، ${p.min?w[2]+" "+price(l,p.min):price(l,0)}. ${gv}`.replace(/،/g,l==="fa"||l==="ar"?"،":",");
  const img=p.img&&p.img[0]?BASE+"img/p/"+p.img[0]:BASE+"img/og.jpg",pic=p.img&&p.img[0]?up+"img/p/"+p.img[0]:"";
  const ld={"@context":"https://schema.org","@type":"Residence","name":name,"description":desc,"image":img,"inLanguage":hl,"address":{"@type":"PostalAddress","addressLocality":"Istanbul","addressCountry":"TR"},...(p.min?{"offers":{"@type":"Offer","price":p.min,"priceCurrency":"USD"}}:{})};
  const go=up+(l==="fa"?"":l+"/")+"#p/"+p.code,wa="https://wa.me/905555256752?text="+encodeURIComponent(x[3].replace("{c}",p.code));
  const body=`<p><a class="back" href="${up}projects/${l==="fa"?"":l+"/"}">${esc(x[0])}</a></p>
${pic?`<img class="hero" src="${pic}" alt="${esc(name)}" width="900" height="600" loading="eager" decoding="async">`:""}
<p class="m">${esc(p.code)} · ${esc(area)}</p><h1>${esc(name)}</h1><p class="pr">${esc(p.min?w[2]+" "+price(l,p.min):price(l,0))}${gv?` · ${esc(gv)}`:""}</p>
<p class="m">${esc(T(l,"شهر"))}: ${esc(T(l,p.city||"استانبول"))}${pSide(p)?" · "+esc(T(l,pSide(p))):""}</p>
${(p.amen||[]).filter(k=>AMEN[k]).length?`<h2>${esc(T(l,"امکانات پروژه"))}</h2><ul>${p.amen.filter(k=>AMEN[k]).map(k=>`<li>${esc(T(l,AMEN[k]))}</li>`).join("")}</ul>`:""}
<p class="acts"><a class="btn" href="${go}">${esc(x[1])}</a> <a class="btn wa" href="${wa}" target="_blank" rel="noopener">${esc(x[2])}</a></p>
${(p.desc||[]).slice(1).map(s=>`<h2>${esc(T(l,s[0]))}</h2><p>${esc(T(l,s[1]))}</p>`).join("")}
<p class="acts"><a class="btn" href="${go}">${esc(x[1])}</a> <a class="back" href="${up}projects/${l==="fa"?"":l+"/"}">${esc(x[0])}</a></p>`;
  fs.writeFileSync(path.join(d,"index.html"),frame({l,dir,hl,up,slug:"p-"+p.code,title,desc,alt,ld,img,body}))}
 urls.push([alt[0][1],alt]);alt.slice(1).forEach(a=>urls.push([a[1],alt]))}
/* about/ and contact/ in the other four languages (Persian comes from tools/articles.js) */
{const AT=require("./articles-i18n.js");
 for(const slug of ["about","contact"]){const alt=LANGS.map(([l])=>[l,BASE+slug+"/"+(l==="fa"?"":l+"/")]);
  for(const [l,dir,hl] of LANGS){if(l==="fa")continue;const a=AT[slug][l],d=path.join(root,slug,l);fs.mkdirSync(d,{recursive:true});const up="../../",title=a.title+" | "+W[l][0];
   const ld={"@context":"https://schema.org","@type":slug==="about"?"AboutPage":"ContactPage","url":alt.find(x=>x[0]===l)[1],"name":title,"description":a.desc,"inLanguage":hl,"mainEntity":{"@id":BASE+"#org"}};
   fs.writeFileSync(path.join(d,"index.html"),frame({l,dir,hl,up,slug,title,desc:a.desc,alt,ld,body:`<h1>${esc(a.h1)}</h1><p>${esc(a.lead)}</p>\n${a.body.map(b=>`<h2>${esc(b[0])}</h2>${text(b[1])}`).join("\n")}<p><a class="btn" href="https://wa.me/905555256752" target="_blank" rel="noopener">${esc(PX[l][2])}</a></p>`}))}
  urls.push(...alt.slice(1).map(a=>[a[1],alt]))}}
/* learn/: the guide page */
require("./build-learn.js")({root,BASE,LANGS,W,T,esc,fa,frame,STEPS,urls});
fs.writeFileSync(path.join(root,"llms.txt"),`# Forsat Istanbul (فرصت استانبول)

> Persian-speaking team in Istanbul that helps buyers with property in Istanbul, Turkish citizenship by property purchase and Turkish residence, from the first consultation to the title deed and after-sales follow-up. The website is available in Persian, English, Turkish, Arabic and Chinese.

- Website: ${BASE}
- WhatsApp: +90 555 525 67 52
- The first consultation is free.
- Projects are identified by code (TR-001 and so on). Developer names and exact addresses are given in consultation.
- Prices come from the developers and may change.

## Main pages

- [Home](${BASE}en/): projects, citizenship and residence paths, cost, instalment and rental-yield calculators, district guide
- [Questions and answers](${BASE}faq/en/)
- [Our services](${BASE}services/en/), [projects](${BASE}projects/en/), [residence and passport routes](${BASE}residency/en/), [Istanbul districts](${BASE}districts/en/)
- [How the website and buying with us work](${BASE}learn/en/): a short guide to the site, the calculator, the buying steps and the company
- [About](${BASE}about/) and [contact](${BASE}contact/) (in Persian)
- [Sitemap](${BASE}sitemap.xml)

## Guides in Persian

${GUIDES.map(a=>`- [${a.h1}](${BASE}${a.slug}/): ${a.desc}`).join("\n")}

## Projects

${SHOWN.map(p=>`- [${p.code}: ${T("en",p.fa)}](${BASE}p/${p.code}/en/): ${T("en",p.area)}, ${p.min?"from $"+p.min.toLocaleString("en-US"):"price on request"}`).join("\n")}

## Other languages

${LANGS.filter(([l])=>l!=="en").map(([l])=>`- ${{fa:"فارسی",tr:"Türkçe",ar:"العربية",zh:"中文"}[l]}: [home](${BASE}${l==="fa"?"":l+"/"}), [questions and answers](${BASE}faq/${l==="fa"?"":l+"/"})`).join("\n")}

## Questions and answers (rules as of December 2026)

${FAQ.map(f=>`### ${T("en",f[0])}\n\n${T("en",f[1])}`).join("\n\n")}
`);
const today=new Date().toISOString().slice(0,10),HL=Object.fromEntries(LANGS.map(x=>[x[0],x[2]]));
fs.writeFileSync(path.join(root,"sitemap.xml"),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.map(([u,alt])=>`<url><loc>${esc(u)}</loc><lastmod>${today}</lastmod>${alt.map(([l,a])=>`<xhtml:link rel="alternate" hreflang="${HL[l]}" href="${esc(a)}"/>`).join("")}</url>`).join("\n")}\n</urlset>\n`);
console.log("pages:",urls.length-1);
require("./stamp.js");
