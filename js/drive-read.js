/* Forsat Istanbul: reads a project's Drive documents (plain text) and turns them into site data.
   Plain text in, plain data out: no page, no network, so it can be tested with node.
   Nothing is copied from the documents. Titles, facts and descriptions are written from the lists below, so the real
   project name, the developer, a street or a phone number can never travel from a document to the site. */
(function(root){
"use strict";
const FD="۰۱۲۳۴۵۶۷۸۹",fa=x=>String(x).replace(/\d/g,d=>FD[d]);
const faNum=n=>fa(String(Math.round(n*10)/10).replace(".","٫"));
const faBig=n=>fa(Math.round(n).toLocaleString("en-US")).replace(/,/g,"٬");
/* one spelling for digits, separators, units and Turkish letters */
function norm(t){return String(t||"").replace(/[۰-۹]/g,d=>FD.indexOf(d)).replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d))
 .replace(/[\u200c\u200f\u200e\u00ad]/g," ").replace(/ي/g,"ی").replace(/ك/g,"ک").replace(/(\d)٬(?=\d)/g,"$1,").replace(/(\d)٫(?=\d)/g,"$1.").replace(/\u00a0|\u202f|\u2009/g," ")
 .replace(/İ|I|ı/g,"i").replace(/[Şş]/g,"s").replace(/[Ğğ]/g,"g").replace(/[Çç]/g,"c").replace(/[Öö]/g,"o").replace(/[Üü]/g,"u").replace(/[Ââ]/g,"a").toLowerCase()
 .replace(/m²|m2\b|sqm\b|metrekare|متر\s*مربع|مترمربع|متر(?![ء-ی])/g," m2 ").replace(/٪/g,"%").replace(/[ \t]+/g," ")}
const NUM="\\d+(?:[.,]\\d+)*";
function price(s){s=String(s);if(/^\d{1,3}([.,]\d{3})+$/.test(s))s=s.replace(/[.,]/g,"");const n=Number(s.replace(",","."));return isFinite(n)?n:0}
function size(s){s=String(s).replace(",",".");const n=Number(s);return isFinite(n)?n:0}

/* ---------- places ---------- */
/* [words to look for, shown name, filter region, side, approximate centre of the district (not of the project)] */
const PLACES=[
 [/etiler|اتیلر/,"اتیلر، بشیکتاش","besiktas","eu",[41.08,29.03]],[/bebek\b/,"ببک، بشیکتاش","besiktas","eu",[41.077,29.043]],[/levent|لونت/,"لونت، بشیکتاش","besiktas","eu",[41.08,29.01]],[/besiktas|بشیکتاش/,"بشیکتاش","besiktas","eu",[41.045,29.005]],
 [/nisantas|نیشانتاش/,"نیشانتاشی، شیشلی","sisli","eu",[41.05,28.99]],[/bomonti|بومونتی/,"بومونتی، شیشلی","sisli","eu",[41.058,28.98]],[/mecidiyekoy|مجیدیه/,"مجیدیه‌کوی، شیشلی","sisli","eu",[41.067,28.995]],[/sisli|شیشلی/,"شیشلی","sisli","eu",[41.06,28.99]],
 [/maslak|ماسلاک/,"ماسلاک، ساری‌یر","maslak","eu",[41.11,29.02]],[/sariyer|ساری ?یر/,"ساری‌یر","maslak","eu",[41.13,29.03]],[/vadi ?istanbul|ayazaga|آیازآغا/,"آیازآغا، ساری‌یر","maslak","eu",[41.11,28.99]],
 [/kagithane|کاغیت ?خانه|کاغذخانه/,"کاغیتخانه","europe","eu",[41.08,28.97]],[/beyoglu|بی ?اوغلو|بیوغلو/,"بی‌اوغلو","europe","eu",[41.035,28.977]],[/eyup|ایوپ/,"ایوپ‌سلطان","europe","eu",[41.05,28.93]],
 [/zeytinburnu|زیتون ?بورنو/,"زیتون‌بورنو","europe","eu",[40.99,28.9]],[/bakirkoy|باکرکوی|باکیرکوی/,"باکرکوی","europe","eu",[40.98,28.87]],[/bahcelievler|باغچه ?لی ?اولر/,"باغچه‌لی‌اولر","europe","eu",[41,28.86]],[/bagcilar|باغجیلار/,"باغجیلار","europe","eu",[41.04,28.85]],
 [/basin ?ekspres|gunesli|باسین ?اکسپرس|گونشلی/,"باسین اکسپرس","europe","eu",[41.03,28.81]],[/basaksehir|باشاک ?شهیر/,"باشاک‌شهیر","europe","eu",[41.1,28.8]],[/kucukcekmece|halkali|کوچوک ?چکمجه|هالکالی/,"کوچوک‌چکمجه","europe","eu",[41.01,28.78]],
 [/avcilar|آوجیلار/,"آوجیلار","europe","eu",[40.98,28.72]],[/esenyurt|اسن ?یورت/,"اسن‌یورت","europe","eu",[41.03,28.68]],[/beylikduzu|بیلیک ?دوزو/,"بیلیک‌دوزو","europe","eu",[41,28.64]],[/buyukcekmece|بویوک ?چکمجه/,"بویوک‌چکمجه","europe","eu",[41.02,28.58]],[/arnavutkoy|آرناووت ?کوی/,"آرناووت‌کوی","europe","eu",[41.18,28.74]],[/silivri|سیلیوری/,"سیلیوری","europe","eu",[41.07,28.25]],[/gaziosmanpasa|غازی ?عثمان/,"غازی‌عثمان‌پاشا","europe","eu",[41.06,28.91]],
 [/kadikoy|کادی ?کوی|قاضی ?کوی/,"کادی‌کوی","asia","as",[40.98,29.05]],[/uskudar|اسکودار/,"اسکودار","asia","as",[41.03,29.03]],[/atasehir|آتا ?شهیر/,"آتاشهیر","asia","as",[40.99,29.12]],[/umraniye|عمرانیه/,"عمرانیه","asia","as",[41.02,29.1]],[/beykoz|بیکوز/,"بیکوز","asia","as",[41.12,29.1]],[/cekmekoy|چکمه ?کوی/,"چکمه‌کوی","asia","as",[41.04,29.18]],
 [/maltepe|مال ?تپه/,"مال‌تپه","asia","as",[40.94,29.15]],[/kartal|کارتال/,"کارتال","asia","as",[40.9,29.19]],[/pendik|پندیک/,"پندیک","asia","as",[40.88,29.24]],[/tuzla|توزلا/,"توزلا","asia","as",[40.84,29.31]],[/sancaktepe|سنجاک ?تپه/,"سنجاک‌تپه","asia","as",[41,29.23]],[/\bsile\b|شیله/,"شیله","asia","as",[41.17,29.6]]];
const CITIES=[[/alanya|آلانیا/,"آلانیا"],[/antalya|آنتالیا/,"آنتالیا"],[/bodrum|بدروم|بودروم/,"بدروم"],[/izmir|ازمیر/,"ازمیر"],[/ankara|آنکارا/,"آنکارا"],[/bursa|بورسا/,"بورسا"],[/trabzon|ترابزون/,"ترابزون"],[/yalova|یالوا/,"یالوا"],[/fethiye|فتحیه/,"فتحیه"],[/mersin|مرسین/,"مرسین"]];
const count=(t,re)=>(t.match(new RegExp(re.source,"g"))||[]).length;
function place(texts,folder){const T=texts.map(norm).join("\n"),F=norm(folder);
 const ls=T.split("\n").map(l=>l.trim()).filter(Boolean),L=ls.filter((l,i)=>/^[^a-zا-ی]{0,6}(?:location|konum|موقعیت|محله|district|adres)/.test(l)||(i&&ls[i-1].length<40&&/^[^a-zا-ی]{0,6}(?:location|konum|موقعیت|محله)/.test(ls[i-1]))).join("\n");
 const best=(list,src)=>{let b=null,n=0;list.forEach(p=>{const c=count(src,p[0]);if(c>n){n=c;b=p}});return b};
 /* the location line and the folder name are trusted more than a district that is only mentioned as "10 minutes away" */
 const first=(list,src)=>{let b=null,at=1e9;list.forEach(p=>{const m=p[0].exec(src);if(m&&m.index<at){at=m.index;b=p}});return b};
 const ist=/istanbul|استانبول/.test(T+F);
 const c=first(CITIES,F)||first(CITIES,L)||(ist?null:best(CITIES,T));
 if(c)return {city:c[1],area:c[1],reg:"other",side:"",ll:null};
 const p=first(PLACES,F)||first(PLACES,L)||best(PLACES,T);
 return p?{city:"استانبول",area:p[1],reg:p[2],side:p[3],ll:p[4]}:{city:"استانبول",area:"",reg:"other",side:"",ll:null}}

/* ---------- units ---------- */
const WORD=[[/استودیو|studio|studyo/,0],[/یک ?خوابه|تک ?خوابه/,1],[/دو ?خوابه/,2],[/سه ?خوابه/,3],[/چهار ?خوابه/,4],[/پنج ?خوابه/,5]];
/* a type, or "بازه" (range of types such as "1+1 تا 6+1") when a line names more than one */
function tags(s){const out=[];for(const m of s.matchAll(/(?<![\d.,])(\d{1,2}(?:[.,]5)?)\s?\+\s?(\d)(?![\d.,]*\d)/g))out.push({b:Math.floor(size(m[1])),l:m[1].replace(",",".")+"+"+m[2]});
 if(!out.length)WORD.forEach(([re,b])=>{if(re.test(s))out.push({b,l:""})});
 return out}
/* unit id such as A-87 or B12, only for telling rows apart; it is never shown */
const RNG="(?:\\s?(?:تا|to|-|–|—|ile)\\s?("+NUM+"))?";
function sizes(s){const out=[];for(const m of s.matchAll(new RegExp("("+NUM+")"+RNG+"\\s?(?:m2)","g"))){const a=size(m[1]),b=m[2]?size(m[2]):0;[a,b].forEach(x=>{if(x>=15&&x<=2000)out.push(x)})}return out}
function prices(s){if(!/\$|usd|دلار|dolar|dollar/.test(s))return[];const out=[];
 for(const m of s.matchAll(new RegExp("(?<![\\d.,])("+NUM+")(?![\\d]*\\s?(?:m2|%))","g"))){const n=price(m[1]);if(n>=30000&&n<=5e7&&n===Math.round(n))out.push(n)}return out}
const JOIN=/birles|combined|ادغام/; /* "made by joining two 1+1" is a remark, not a unit */
const SOLD=/satildi|\bsold\b|فروخته ?شد|فروخته‌شده/,RESV=/rezerve|\breserved\b|رزرو/;
const SHOP=/مغازه|ملک تجاری|commercial unit|dukkan|\bofis\b|\boffice\b/;
function units(texts){const best={};let sold=[];
 for(const raw of texts){const t=norm(raw);if(/\biban\b/.test(t)||(SHOP.test(t.slice(0,600))&&!/rezidans|residence|آپارتمان|مسکونی(?! *؛)|daire/.test(t.slice(0,600))))continue;
  const P=t.replace(/([a-zا-ی\d])\s?(?=\d{1,2}\+\d)/g,"$1 ").split(/\n|؛|;|•|\|/).map(x=>x.trim()).filter(Boolean);
  for(let i=0;i<P.length;i++){const g=JOIN.test(P[i])&&!/m2/.test(P[i])?[]:tags(P[i]);if(g.length!==1)continue;let s=P[i],pr=prices(s),m=sizes(s);
   for(let j=1;j<=3&&i+j<P.length&&(!pr.length||!m.length)&&(JOIN.test(P[i+j])||!tags(P[i+j]).length);j++){s+=" "+P[i+j];pr=prices(s);m=sizes(s)}
   if(!pr.length||!m.length)continue;
   const fl=/(?:طبقه|floor|kat)\s?:?\s?(\d{1,2})|(\d{1,2})(?:st|nd|rd|th|\.)\s?(?:floor|kat)/.exec(s);
   const u={b:g[0].b,m2:Math.round(Math.min(...m)*10)/10,p:Math.min(...pr),pm:Math.max(...pr),mm:Math.max(...m),fl:fl?fl[1]||fl[2]:"",st:SOLD.test(s)?"ng":RESV.test(s)?"rs":"av"};
   const k=u.b+"/"+Math.round(u.m2)+"/"+u.fl;if(!best[k]||best[k].p>u.p)best[k]=u}}
 return Object.values(best).sort((a,b)=>a.b-b.b||a.m2-b.m2)}
const row=u=>[u.b===0?"استودیو":"آپارتمان",u.b,u.m2,u.p,u.st,u.fl?fa(u.fl):"—"];
/* all types and sizes that are only announced (no price), for the short facts */
function range(texts){const B=new Set(),M=[];for(const raw of texts){const t=norm(raw);if(SHOP.test(t.slice(0,600)))continue;for(const s of t.split(/\n|؛|;|•/)){const g=tags(s);g.forEach(x=>{if(x.b<=9)B.add(x.b)});if(g.length)M.push(...sizes(s))}}
 return {beds:[...B].sort((a,b)=>a-b),m:M.length?[Math.min(...M),Math.max(...M)]:null}}
function fromPrice(texts){let n=0;for(const raw of texts){const t=norm(raw);if(SHOP.test(t.slice(0,600)))continue;for(const s of t.split("\n"))if(/شروع|starting|baslangic|\bfrom\b|از قیمت/.test(s)){const p=prices(s);if(p.length){const x=Math.min(...p);if(!n||x<n)n=x}}}return n}

/* ---------- delivery, payment plan, amenities ---------- */
const MON=[["ژانویه","January",/january|\bocak\b|ژانویه/],["فوریه","February",/february|subat|فوریه/],["مارس","March",/\bmarch\b|\bmart\b|مارس/],["آوریل","April",/april|nisan|آوریل/],["مه","May",/\bmay\b|mayis|ماه مه|(?:^|\s)می(?=\s)/],["ژوئن","June",/june|haziran|ژوئن/],["ژوئیه","July",/july|temmuz|ژوئیه|جولای/],["اوت","August",/august|agustos|اوت|آگوست/],["سپتامبر","September",/september|eylul|سپتامبر/],["اکتبر","October",/october|\bekim\b|اکتبر/],["نوامبر","November",/november|kasim|نوامبر/],["دسامبر","December",/december|aralik|دسامبر/]];
const QFA=["","اول","دوم","سوم","چهارم"];
function delivery(texts){let hit=null;
 for(const raw of texts){const t=norm(raw);for(const m of t.matchAll(/(?:تحویل|تکمیل|delivery|completion|hand ?over|teslim)([^\n]{0,90}?)(20[2-4]\d)/g)){
  const s=m[1]+" "+m[2]+t.slice(m.index+m[0].length,m.index+m[0].length+14),y=m[2],mo=MON.find(x=>x[2].test(m[1]+" ")),q=/q\s?([1-4])|([1-4])\.? ?(?:ceyrek|quarter)|سه ?ماهه (اول|دوم|سوم|چهارم)/.exec(s);
  let r=null;if(mo)r={fa:mo[0]+" "+fa(y),en:mo[1]+" "+y,w:3};else if(q){const n=q[1]?+q[1]:q[2]?+q[2]:QFA.indexOf(q[3]);r={fa:"سه‌ماههٔ "+QFA[n]+" "+fa(y),en:"Q"+n+" "+y,w:3}}
  else if(/پایان|end of|sonu/.test(s))r={fa:"پایان "+fa(y),en:"End of "+y,w:2};else r={fa:fa(y),en:y,w:1};
  if(!hit||r.w>hit.w)hit=r}}
 return hit&&{fa:hit.fa,en:hit.en}}
function ready(texts){return texts.some(t=>/آماده ?(?:ی )?تحویل|ready to move|key ready|hemen teslim|anahtar teslim/.test(norm(t)))}
function plan(texts){for(const raw of texts){const t=norm(raw);if(SHOP.test(t.slice(0,600)))continue;
  const d=/(\d{1,2})\s?(?:%|درصد|percent)\s?(?:پیش|down|pesin|deposit)|(?:پیش ?پرداخت|down payment|pesinat|pesin)[^\d\n]{0,12}%?\s?(\d{1,2})\s?(?:%|درصد)|%\s?(\d{1,2})\s?pesin/.exec(t);if(!d)continue;
  const s=t.slice(Math.max(0,d.index-80),d.index+200),n=/(\d{1,3})\s?(?:قسط|ماه(?!ه)|monthly|months?|instal|taksit|\bay\b)/.exec(s);if(!n)continue;
  const dp=+(d[1]||d[2]||d[3]),k=+n[1];if(dp>=5&&dp<=95&&k>=2&&k<=240)return {dp,n:k}}return null}
const AMEN=[["ipool","استخر بی‌نهایت",/استخر بی ?‌?نهایت|infinity pool|sonsuzluk havuz/],["pool","استخر",/استخر|swimming pool|\bpool\b|havuz/],["gym","باشگاه ورزشی",/باشگاه|فیتنس|مجموعه ورزشی|\bgym\b|fitness|sports and wellness/],["spa","اسپا",/اسپا|\bspa\b|wellness/],["sauna","سونا",/سونا|sauna/],["hammam","حمام ترکی",/حمام ترکی|hamam|hammam|turkish bath/],["sec","امنیت ۲۴ ساعته",/امنیت|نگهبان|24-? ?(?:hour|saat)[^\n]{0,12}(?:security|guvenlik)|guvenlik/],["park","پارکینگ",/پارکینگ|parking|otopark|garage/],["garden","فضای سبز",/فضای سبز|محوطه سبز|باغ|landscaped|garden|peyzaj|yesil/],["kids","فضای بازی کودکان",/کودک|children|\bkids\b|cocuk/],["concierge","کانسیرج",/کانسیرج|concierge|konsiyerj/],["cinema","سینما",/سینما|cinema|sinema/],["cowork","فضای کار اشتراکی",/کار اشتراکی|co-?working/],["social","فضای اجتماعی",/فضای اجتماعی|social (?:area|space)|sosyal alan|lounge/],["cafe","رستوران و کافه",/کافه|رستوران|restaurant|cafe|restoran/],["shops","فروشگاه‌ها",/دارای مراکز خرید|شامل[^\n]{0,60}مرکز خرید|shopping street|مرکز خرید داخل/],["sport","مجموعهٔ ورزشی و سلامت",/زمین (?:تنیس|بسکتبال|ورزش)|tennis|basketball|basketbol/],["view_bos","چشم‌انداز بسفر",/(?:چشم ?انداز|دید|منظره)[^\n]{0,20}بسفر|bosphorus view|views? of the bosphorus|bogaz manzara/],["view_sea","چشم‌انداز دریا",/(?:چشم ?انداز|دید|منظره)[^\n]{0,14}دریا|sea view|deniz manzara/],["metro","نزدیک مترو",/مترو(?!پل)|\bmetro\b/],["smart","ساختمان هوشمند",/هوشمند|smart (?:home|building)|akilli/]];
function amenities(texts){const t=texts.map(norm).join("\n");const a=AMEN.filter(x=>x[2].test(t)).map(x=>x[0]);return a}

/* ---------- one draft project ---------- */
const BN=["استودیو","یک‌خوابه","دوخوابه","سه‌خوابه","چهارخوابه","پنج‌خوابه","شش‌خوابه"];const bn=b=>BN[b]||fa(b)+" خوابه";
const bl=b=>{const seq=b.every((x,i)=>!i||x===b[i-1]+1);return b.length===1?bn(b[0]):b.length===2&&seq?b.map(bn).join(" و "):bn(b[0])+" تا "+bn(b[b.length-1])};
/* the same words in English: the site shows them to visitors of its other languages (p.tx) */
const EN={"اتیلر":"Etiler","بشیکتاش":"Beşiktaş","ببک":"Bebek","لونت":"Levent","نیشانتاشی":"Nişantaşı","شیشلی":"Şişli","بومونتی":"Bomonti","مجیدیه‌کوی":"Mecidiyeköy","ماسلاک":"Maslak","ساری‌یر":"Sarıyer","آیازآغا":"Ayazağa","کاغیتخانه":"Kağıthane","بی‌اوغلو":"Beyoğlu","ایوپ‌سلطان":"Eyüpsultan","زیتون‌بورنو":"Zeytinburnu","باکرکوی":"Bakırköy","باغچه‌لی‌اولر":"Bahçelievler","باغجیلار":"Bağcılar","باسین اکسپرس":"Basın Ekspres","باشاک‌شهیر":"Başakşehir","کوچوک‌چکمجه":"Küçükçekmece","آوجیلار":"Avcılar","اسن‌یورت":"Esenyurt","بیلیک‌دوزو":"Beylikdüzü","بویوک‌چکمجه":"Büyükçekmece","آرناووت‌کوی":"Arnavutköy","سیلیوری":"Silivri","غازی‌عثمان‌پاشا":"Gaziosmanpaşa","کادی‌کوی":"Kadıköy","اسکودار":"Üsküdar","آتاشهیر":"Ataşehir","عمرانیه":"Ümraniye","بیکوز":"Beykoz","چکمه‌کوی":"Çekmeköy","مال‌تپه":"Maltepe","کارتال":"Kartal","پندیک":"Pendik","توزلا":"Tuzla","سنجاک‌تپه":"Sancaktepe","شیله":"Şile","آلانیا":"Alanya","آنتالیا":"Antalya","بدروم":"Bodrum","ازمیر":"Izmir","آنکارا":"Ankara","بورسا":"Bursa","ترابزون":"Trabzon","یالوا":"Yalova","فتحیه":"Fethiye","مرسین":"Mersin",
 pool:"swimming pool",ipool:"infinity pool",gym:"gym",sport:"sports and wellness centre",spa:"spa",sauna:"sauna",hammam:"Turkish bath",sec:"24-hour security",park:"parking",garden:"green spaces",kids:"children's play area",concierge:"concierge",social:"social areas",cafe:"restaurants and cafés",cinema:"cinema",cowork:"co-working space",smart:"smart building",shops:"shops"};
const areaEn=a=>a.split("،").map(x=>EN[x.trim()]||"").filter(Boolean).join(", "),bEn=b=>{const n=x=>x?x+"-bedroom":"studio";return b.length===1?n(b[0]):b.length===2&&b[1]===b[0]+1?n(b[0])+" and "+n(b[1]):n(b[0])+" to "+n(b[b.length-1])};
function draft(code,folder,texts){
 const pl=place(texts,folder),U=units(texts),R=range(texts),d=delivery(texts),pn=plan(texts),am=amenities(texts),T=texts.map(norm).join("\n");
 const beds=U.length?[...new Set(U.map(u=>u.b))]:R.beds,ps=U.map(u=>u.p),fp=fromPrice(texts),min=ps.length?Math.min(...ps,...(fp?[fp]:[])):fp,max=ps.length?Math.max(...U.map(u=>u.pm),min):min;
 const ms=U.length?[Math.min(...U.map(u=>u.m2)),Math.max(...U.map(u=>u.mm))]:R.m,fl=/(\d{2})\s?(?:طبقه|storey|story|floors?|katli)|ساختمان\s?(\d{2})/.exec(T),tower=/برج|\btower|\bkule/.test(T)||(fl&&+(fl[1]||fl[2])>=15);
 const kind=/ویلا|villa/.test(T)&&!tower?"مجموعهٔ ویلایی":tower?"برج مسکونی":/افقی|horizontal/.test(T)?"مجموعهٔ مسکونی کم‌ارتفاع":"مجتمع مسکونی";
 const short=pl.area.split("،")[0],name=kind+(am.includes("view_bos")?" بسفرنمای":"")+(short?" "+short:"");
 const lab=k=>(AMEN.find(x=>x[0]===k)||[])[1],stage=ready(texts)&&!d?"ready":"build";
 const facts=[],desc=[["🏡",name]];
 if(beds.length)facts.push(["تیپ واحدها",bl(beds)]);
 if(ms)facts.push(["متراژ",ms[0]===ms[1]?faNum(ms[0])+" مترمربع":"حدود "+fa(Math.round(ms[0]))+" تا "+fa(Math.round(ms[1]))+" مترمربع"]);
 if(tower)facts.unshift(["ساختمان","برج بلند"]);
 if(pn)facts.push(["شرایط پرداخت",fa(pn.dp)+"٪ پیش‌پرداخت، "+fa(pn.n)+" قسط"]);
 if(pl.area)desc.push(["📍 موقعیت",pl.city==="استانبول"?"محلهٔ "+pl.area+" در بخش "+(pl.side==="as"?"آسیایی":"اروپایی")+" استانبول."+(am.includes("metro")?" دسترسی به مترو دارد.":""):"شهر "+pl.city+"."]);
 if(beds.length)desc.push(["🏠 تنوع واحدها","واحدهای "+bl(beds)+(ms?"؛ متراژ حدود "+fa(Math.round(ms[0]))+(ms[1]>ms[0]?" تا "+fa(Math.round(ms[1])):"")+" مترمربع":"")+". موجودی روز از فروشنده استعلام می‌شود."]);
 const al=am.filter(k=>!/^(view_|metro)/.test(k)).map(lab);if(al.length)desc.push(["✨ امکانات مجموعه",al.join("، ")+"."]);
 if(min||pn)desc.push(["💵 قیمت و پرداخت",(min?"شروع قیمت از "+faBig(min)+" دلار. ":"قیمت روز استعلام می‌شود. ")+(pn?fa(pn.dp)+"٪ پیش‌پرداخت و باقی‌مانده در "+fa(pn.n)+" قسط ماهانه.":"")].map(x=>x.trim()));
 if(d)desc.push(["📅 زمان تحویل","برآورد تحویل: "+d.fa+"."]);
 const N0=n=>Math.round(n).toLocaleString("en-US"),ae=areaEn(pl.area),kEn={"مجموعهٔ ویلایی":"Villa community","برج مسکونی":"Residential tower","مجموعهٔ مسکونی کم‌ارتفاع":"Low-rise residential complex","مجتمع مسکونی":"Residential complex"}[kind],nEn=kEn+(short&&ae?" in "+ae.split(",")[0]:"")+(am.includes("view_bos")?" with Bosphorus views":""),mEn=ms?(ms[1]>ms[0]?"about "+N0(ms[0])+" to "+N0(ms[1]):N0(ms[0]))+" m²":"",tx={};
 const put=(L,k,e)=>{const x=L.find(y=>y[0]===k);if(x&&e)tx[x[1]]=e};put(desc,"🏡",nEn);put(facts,"تیپ واحدها",beds.length&&bEn(beds));put(facts,"متراژ",mEn);put(facts,"ساختمان","High-rise tower");if(pn)put(facts,"شرایط پرداخت",pn.dp+"% down payment, "+pn.n+" instalments");
 put(desc,"📍 موقعیت",pl.city==="استانبول"?ae+", on the "+(pl.side==="as"?"Asian":"European")+" side of Istanbul."+(am.includes("metro")?" Close to the metro.":""):ae+".");
 put(desc,"🏠 تنوع واحدها",beds.length&&"Homes: "+bEn(beds)+(mEn?"; sizes "+mEn:"")+". Current availability is checked with the seller.");put(desc,"✨ امکانات مجموعه",am.filter(k=>EN[k]).map(k=>EN[k]).join(", ")+".");
 put(desc,"💵 قیمت و پرداخت",((min?"Prices start from $"+N0(min)+". ":"Current prices on request. ")+(pn?pn.dp+"% down payment and the rest in "+pn.n+" monthly instalments.":"")).trim());if(d)put(desc,"📅 زمان تحویل","Estimated handover: "+d.en+".");
 const p={code,fa:name,tx,en:nEn,area:pl.area,areaEn:ae,city:pl.city,side:pl.side,amen:am,reg:pl.reg,stage,del:d?d.fa:"",delEn:d?d.en:"",min:min||0,max:max||0,
  gv:{t:"verify",l:"شرایط شهروندی در حال بررسی",x:min>=4e5?"قیمت شروع بالاتر از حد ۴۰۰ هزار دلاری شهروندی است؛ ارزش کارشناسی باید تأیید شود.":"",s:"ارزش کارشناسی رسمی ملک باید حداقل ۴۰۰ هزار دلار باشد و ملک ۳ سال فروخته نشود.",m:400000},
  facts,desc,u:U.map(row),beds:U.length?beds:[],nAv:U.filter(u=>u.st==="av").length,img:[],hide:true};
 if(pn)p.plan=pn;if(pl.ll)p.ll=pl.ll;return p}

/* ---------- compare a project on the site with what its changed documents say ---------- */
const usd=n=>"$"+Number(n).toLocaleString("en-US"),uLab=u=>(u[1]===0?"استودیو":u[1]!=null?bn(u[1]):u[0])+(u[2]?" "+faNum(u[2])+" متری":"")+(u[5]&&u[5]!=="—"?"، طبقهٔ "+u[5]:"");
const SN={av:"موجود",rs:"رزرو",ng:"فروخته‌شده"};
/* every change is one item {t: text shown, ap(project): applies it}; units that a document does not mention are never touched */
function compare(p,texts){const out=[],N=units(texts).map(row),old=p.u||[],used=new Set(),d=delivery(texts),pn=plan(texts);
 N.forEach(n=>{let bi=-1,bd=9;old.forEach((o,i)=>{if(used.has(i)||o[1]!==n[1])return;const x=Math.abs((o[2]||0)-n[2])+(o[5]===n[5]||o[5]==="—"||n[5]==="—"?0:3);if(x<bd){bd=x;bi=i}});
  if(bi>=0&&bd<=1.6){used.add(bi);const o=old[bi];
   if(n[3]&&o[3]!==n[3])out.push({k:"price",t:`${uLab(o)}: قیمت ${o[3]?usd(o[3]):"—"} ← ${usd(n[3])}`,ap:q=>{q.u[bi][3]=n[3]}});
   if(n[4]!==o[4]&&n[4]!=="av")out.push({k:"st",t:`${uLab(o)}: ${SN[o[4]]||"—"} ← ${SN[n[4]]}`,ap:q=>{q.u[bi][4]=n[4]}})}
  else if(n[4]==="av")out.push({k:"new",t:`واحد تازه: ${uLab(n)}، ${usd(n[3])}`,ap:q=>{q.u.push(n.slice())}})});
 if(d&&(p.del||"").indexOf(d.fa)<0)out.push({k:"del",t:`زمان تحویل: ${p.del||"—"} ← ${d.fa}`,ap:q=>{q.del=d.fa;q.delEn=d.en}});
 if(pn&&(!p.plan||p.plan.dp!==pn.dp||p.plan.n!==pn.n))out.push({k:"plan",t:`شرایط پرداخت: ${p.plan?fa(p.plan.dp)+"٪ و "+fa(p.plan.n)+" قسط":"—"} ← ${fa(pn.dp)}٪ پیش‌پرداخت و ${fa(pn.n)} قسط`,ap:q=>{q.plan=pn}});
 if(!N.length){const f=fromPrice(texts);if(f&&f!==p.min)out.push({k:"min",t:`شروع قیمت: ${p.min?usd(p.min):"—"} ← ${usd(f)}`,ap:q=>{q.min=f;if(!(q.max>=f))q.max=f}})}
 return {found:N.length,matched:used.size,items:out}}
/* apply the chosen items to a copy and keep the numbers derived from units right */
function apply(p,items){const q=JSON.parse(JSON.stringify(p));q.u=q.u||[];items.forEach(x=>x.ap(q));
 if(items.some(x=>/price|new|st/.test(x.k))){const pr=q.u.filter(u=>u[4]!=="ng").map(u=>u[3]).filter(Boolean);if(pr.length){q.min=Math.min(...pr);q.max=Math.max(...pr,q.max||0)}q.beds=[...new Set(q.u.map(u=>u[1]).filter(x=>x!=null))].sort((a,b)=>a-b);q.nAv=q.u.filter(u=>u[4]==="av").length}
 return q}

/* ---------- privacy check for texts typed by hand ---------- */
/* names: real project names seen in Drive folder titles on this device */
function leaks(text,names){const s=String(text||""),n=norm(s),out=[];
 if(/https?:\/\/|www\./i.test(s))out.push("لینک");if(/[\w.+-]+@[\w-]+\.\w+/.test(s))out.push("ایمیل");if(/(?:\+?\d[\s()-]?){9,}/.test(n.replace(/[,.]/g,"x")))out.push("شمارهٔ تلفن");
 if(/خیابان\s+\S+|کوچه|پلاک\s?\d|\bcad(?:de(?:si)?|\.)|\bsok(?:ak|agi|\.)|\bstreet\b|\bavenue\b|\bbulvar/.test(n))out.push("نشانی دقیق");
 (names||[]).forEach(w=>{const k=norm(w).trim();if(k.length>=4&&n.includes(k))out.push("نام واقعی پروژه")});return [...new Set(out)]}
/* words of a folder title that identify the project (district and common words are left out) */
const COMMON=/^(?:istanbul|residences?|rezidans|center|centre|merkez|tower|towers|kule|block|blok|park|city|garden|gardens|plaza|konut|konutlari|evleri|homes?|the|and|ve|new|yeni|project|proje|life|living|hotel|villa|villas|turkey|turkiye|bosphorus|bogaz)$/;
function names(folder){const s=norm(folder).replace(/tr-?\s?\d{3}/,""),parts=s.split(/[–—/|()-]+/).map(x=>x.trim()).filter(Boolean),out=[];
 parts.forEach(x=>{const w=x.split(/\s+/).filter(y=>y.length>2&&!COMMON.test(y)&&!PLACES.some(q=>q[0].test(y))&&!CITIES.some(q=>q[0].test(y)));if(w.length>1)out.push(x);const jn=x.split(/\s+/).filter(y=>!COMMON.test(y)&&!PLACES.some(q=>q[0].test(y))).join("");if(jn.length>=5)out.push(jn);w.forEach(y=>{if(y.length>=4)out.push(y)})});return [...new Set(out)]}
const api={norm,units,range,delivery,plan,place,amenities,ready,fromPrice,draft,compare,apply,leaks,names,AMEN,PLACES};
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.FIREAD=api;
})(typeof window!=="undefined"?window:globalThis);
