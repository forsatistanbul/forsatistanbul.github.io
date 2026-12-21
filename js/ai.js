/* Forsat Istanbul assistant engine (runs in the browser, no outside AI service).
   Knowledge comes from js/ai-data.js (built from tools/ai/*.txt). Loaded on first use by app.js. */
window.FIAI_MAKE=C=>{"use strict";
const A=window.FIAI,{esc,P,money,wa,R,SET}=C;
const YEAR=new Date().getFullYear();
const NUM26={card:"۹۶۴ لیر",imei:"۵۴٬۲۵۸ لیر",wp:"۱۲٬۵۷۴ لیر",gss:"۷٬۹۲۷ لیر",rent:"تا ۵۸٬۰۰۰ لیر در سال"};
const fill=s=>s.replace(/\{\{gain\}\}/g,"۱۵۰ هزار لیری (رقم ۲۰۲۶)").replace(/\{\{(\w+)\}\}/g,(_,k)=>"سال ۲۰۲۶، "+NUM26[k]+(YEAR>2026?" (رقم امسال بالاتر است)":""));

/* ---------- text ---------- */
const dig=s=>s.replace(/[۰-۹]/g,d=>"۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d));
const norm=s=>dig(String(s)).replace(/İ/g,"i").toLowerCase().replace(/<[^>]*>/g," ").replace(/[يىئ]/g,"ی").replace(/ك/g,"ک").replace(/[ۀة]/g,"ه").replace(/[أإ]/g,"ا").replace(/ؤ/g,"و").replace(/ء/g,"").replace(/[\u064B-\u065F\u0670\u0640]/g,"")
 .replace(/ı/g,"i").replace(/ş/g,"s").replace(/ğ/g,"g").replace(/ç/g,"c").replace(/ö/g,"o").replace(/ü/g,"u").replace(/i\u0307/g,"i").replace(/(\d)[,٬](?=\d{3})/g,"$1").replace(/٫/g,".")
 .replace(/[\u200c\u200f\u200e\u00a0]/g," ").replace(/[؟?!،؛;:«»"“”'’()\[\]…\/\\|*_،-]/g," ").replace(/\.(?!\d)/g," ").replace(/\s+/g," ").trim().replace(/(چه|چی) ?کار(?= |$)/g,"چیکار")
 .replace(/(^| )(ن?می) (?=\S)/g,"$1$2").replace(/ (ها|های|هام|هاش|هاشون|هایم|هایش|ام|ات|اش|مون|تون|شون)(?= |$)/g,"$1");
/* words that mean the same thing get one form, in the knowledge and in the question */
const SYN={"گذرنامه":"پاسپورت","پاس":"پاسپورت","پاسپورتم":"پاسپورت","تابعیت":"شهروندی","سیتیزن":"شهروندی","citizenship":"شهروندی","passport":"پاسپورت","residence":"اقامت","ikamet":"اقامت","ایکامت":"اقامت","ایکامه":"اقامت","کیملیک":"کیملیک","کیملک":"کیملیک","کملیک":"کیملیک","kimlik":"کیملیک","راندوو":"نوبت","رندوو":"نوبت","رندوو":"نوبت","randevu":"نوبت","راندوم":"نوبت","تاپو":"سند","tapu":"سند","تاپوی":"سند","ریجکت":"رد","ریجکتی":"رد","ریجکتم":"رد","مردود":"رد","دیپورت":"اخراج","deport":"اخراج","دیپورتی":"اخراج",
"خونه":"خانه","خونم":"خانه","خونمو":"خانه","خونمون":"خانه","منزل":"خانه","بچه":"فرزند","کودک":"فرزند","صغیر":"فرزند","پسر":"فرزند","دختر":"فرزند","پسرم":"فرزند","دخترم":"فرزند","بچم":"فرزند","بچمو":"فرزند","بچهام":"فرزند","بچهها":"فرزند","زن":"همسر","زنم":"همسر","شوهر":"همسر","شوهرم":"همسر","خانمم":"همسر","زوجین":"همسر","نوزاد":"نوزاد","نامزدم":"نامزد",
"بفروشم":"فروش","بفروشیم":"فروش","فروختن":"فروش","فروختم":"فروش","میفروشم":"فروش","بفروشه":"فروش","بفروشمش":"فروش","فروشش":"فروش","بخرم":"خرید","بخریم":"خرید","خریدن":"خرید","خریدم":"خرید","میخرم":"خرید","بخره":"خرید","خریدیم":"خرید","بگیرمش":"گرفتن","کرایه":"اجاره","مستاجرم":"مستاجر","عروسی":"ازدواج","گمشده":"گم","مفقود":"گم","مفقودی":"گم","گمشدن":"گم","تبعه":"خارجی","اتباع":"خارجی",
"تموم":"پایان","تمام":"پایان","انقضا":"پایان","انقضای":"پایان","منقضی":"پایان","اتمام":"پایان","آپارتمانم":"آپارتمان","سگم":"سگ","گربم":"گربه","ماشین":"خودرو","ماشینم":"خودرو","اتومبیل":"خودرو","موبایل":"گوشی","یونی":"دانشگاه","یونیورسیتی":"دانشگاه","هزینهها":"هزینه","مخارج":"هزینه","خرج":"هزینه","پدرم":"والدین","مادرم":"والدین","پدر":"والدین","مادر":"والدین","والد":"والدین","خواهرم":"خواهر","برادرم":"برادر","آدرس":"نشانی","آدرسم":"نشانی","ادرس":"نشانی","ویزای":"ویزا","visa":"ویزا","وکیلم":"وکیل","استانبولی":"استانبول","istanbul":"استانبول","turkey":"ترکیه","کارفرمام":"کارفرما","رییسم":"کارفرما","دانشجوی":"دانشجو","دانشجویی":"دانشجو","کولیک":"کیملیک","کولیکم":"کیملیک","کیملیکم":"کیملیک","هوای":"هوا","بلیت":"بلیط","کمک":"کمک","عوض":"تغییر","تعویض":"تغییر","عوضش":"تغییر","جابجایی":"انتقال","نیومده":"نرسیده","نیامده":"نرسیده","نرسید":"نرسیده","گرون":"گران","ارزون":"ارزان","طلاقم":"طلاق","متراژ":"متراژ"};
/* ملک ⇄ خانه and similar: weak links only */
const NEAR={"خانه":["ملک","مسکن","آپارتمان"],"ملک":["خانه","مسکن"],"ملکم":["ملک"],"کیملیک":["کارت"],"اسکان":["سکونت"],"درامد":["درآمد"],"بیزینس":["کسب"],"استعلاجی":["بیمارستان"]};
const STOP=new Set("و یا از به در با برای که را رو رو. تا هم من ما شما این اون آن ان یک یه هر چه چی چیه چیست چطور چگونه چجوری چطوری آیا ایا است هست هستش هستم هستیم هستند نیست باشه باشد باشم بشه بشود بشم شد شده شدن شود میشه میشود میشم نمیشه نمیشود کنم کنیم کنه کند کنید کردن کرد کردم کرده میکنم میکنه میکنند میکند نمیکنه نمیکند دارم داره دارد دارند داریم دارید داشته داشتن داشت میتونم میتونه میتوانم میتواند میتونیم بتونم بتوانم میخوام میخواهم میخواد میخواهد بخوام خواستم باید لازم لازمه نیازه نیاز اگر اگه ولی اما پس بعد قبل خودم خود خودش خیلی فقط همین همون همه هیچ دیگه دیگر الان حالا لطفا ممنون مرسی سلام بدونم بگید بگو بگین توضیح بده بدید بدم دادن میده میدن داد دادم گفت گفتن گفته مورد درباره راجع بابت مربوط موضوع روی توی تو داخل طریق صورت کدوم کدام کجا کی چند چقدر چقدره بود بودن بودم نه بله آره خب چون مثل طور جور چیز کاری کارهای چیکار میرم برم بره رفتن رفت بیاد میاد بیام بیارم بیاریم ببرم ببریم بردن اوردن خوب خوبه خوبن خوبی بهترین بهتر بهتره عالی چیکار یکی یکیه بکنم بکنیم کارایی کارها چطوره کجای کجاش بدن بدید میدین کجاست بزنم بزنیم خودمون یعنی شرایط شرط شرایطش امکان ممکن ممکنه وقتی زمانی ش م نظر سوال سوالم سوالی داخلی بعدش اول بهم بهش ازم ازش واسه مال شان ایشان اش ام ات ای ها های بشیم بگم پرسیدم کسی اینا اینها اونا هنوز دقیقا راهنمایی راهنماییم بگیرم بگیره میگیرم میگیره میگیرن گرفتن گرفتم بگیریم".split(" "));
const SUF=/(هایم|هایش|هاشون|هامون|هام|هاش|های|ها|مون|تون|شون|مو|شو|تو|ام|ات|اش|ای|ان|م|ش|ت|ی|و)$/;
const canon=w=>SYN[w]||w;
const VOC=new Map();/* word -> df */
const rawTok=s=>norm(s).split(" ").filter(Boolean);
const strip1=w=>{if(w.length<4)return w;const x=w.replace(SUF,"");return x.length>=2?x:w};
/* index form: synonym, else light stem */
const stem=w=>{if(SYN[w])return SYN[w];const x=w.length>4?w.replace(/(هایم|هایش|هام|هاش|های|ها|ی)$/,""):w;return SYN[x]||(x.length>2?x:w)};
const tok=s=>rawTok(s).filter(w=>!STOP.has(w)).map(stem).filter(w=>!STOP.has(w));
const lev=(a,b)=>{const m=a.length,n=b.length;if(Math.abs(m-n)>1)return 9;let p=[...Array(n+1).keys()];for(let i=1;i<=m;i++){const c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[n]};

/* ---------- index ---------- */
const DOC=A.T.map(t=>{const W=new Map(),add=(ws,w)=>ws.forEach(x=>W.set(x,Math.max(W.get(x)||0,w)));
 const tt=tok(t.t);add(tok(t.a),.25);add(tt,3);const ph=t.k.split("،").map(x=>tok(x)).filter(x=>x.length);ph.forEach(x=>add(x,x.length>1?2:2.4));ph.push(tt);
 return{t,W,ph,tt,nt:norm(t.t),np:t.k.split("،").map(norm)}});
DOC.forEach(d=>d.W.forEach((v,w)=>VOC.set(w,(VOC.get(w)||0)+1)));
const STR=new Map();DOC.forEach(d=>d.W.forEach((v,w)=>{if(v>=2)STR.set(w,(STR.get(w)||0)+1)}));
const N=DOC.length,idf=w=>Math.log(1+(N-(VOC.get(w)||0)+.5)/((VOC.get(w)||0)+.5));
const VL=[...STR.keys()].filter(w=>w.length>3);
/* bring a typed word to a known one: suffix, then one-letter typo */
const cache={};
function known(w){if(w in cache)return cache[w];let r=null;const o=w.replace(/ون(ه|م|ی)?$/,"ان$1");
 if(VOC.has(w))r=w;else if(o!==w&&VOC.has(canon(o)))r=canon(o);else{let x=w;for(let i=0;i<2&&!r;i++){const y=strip1(x);if(y===x)break;x=y;const c=canon(x);if(STOP.has(c)){r="";break}if(VOC.has(c))r=c;else if(VOC.has(c+"ه"))r=c+"ه"}
  if(r===null&&w.length>4&&!/\d/.test(w)){let b=null,bs=0;for(const v of VL)if(Math.abs(v.length-w.length)<2&&(v[0]===w[0]||v[1]===w[1])&&lev(v,w)<=1){const s=STR.get(v);if(s>bs){bs=s;b=v}}r=b}}
 return cache[w]=r}
function qtok(s){const o=[],unk=[];tok(s).forEach(w=>{if(/^\d+$/.test(w))return;const k=known(w);if(k===null)unk.push(w);else if(k&&!STOP.has(k)&&!o.includes(k))o.push(k)});return{o,unk}}
function search(s,f){const{o,unk}=qtok(s),ns=norm(s);if(!o.length)return{list:[],cov:0,o,unk};
 const cw=w=>idf(w)*(STR.has(w)?1:.4),tot=o.reduce((x,w)=>x+cw(w),0)+unk.length*2.4;
 const L=[];DOC.forEach(d=>{if(f&&!f(d.t))return;let sc=0,cv=0;
  o.forEach(w=>{let v=d.W.get(w)||0;if(v<1&&NEAR[w])NEAR[w].forEach(x=>{const y=d.W.get(x)||0;if(y*.7>v)v=y*.7});if(v){const I=idf(w);sc+=I*v/(v+1.2)*2.2;cv+=cw(w)*(v>=1?1:.35)}});
  if(!sc)return;let pb=0;
  d.ph.forEach((p,i)=>{if(p.every(x=>o.includes(x))){const v=p.reduce((a,x)=>a+idf(x),0)*(p.length>1?1:.45);if(v>pb)pb=v}});
  d.np.concat(d.nt).forEach(p=>{if(p.length>3&&(" "+ns+" ").includes(" "+p+" ")){const v=1.5+p.split(" ").length*1.6;pb=Math.max(pb,v+pb*.5)}});
  /* titles whose words are all in the question fit better than long ones that only touch it */
  const tc=d.tt.length?d.tt.filter(x=>o.includes(x)).reduce((a,x)=>a+idf(x),0)/d.tt.reduce((a,x)=>a+idf(x),0):0;
  sc+=pb+tc*4;L.push({d,s:sc,cv:cv/tot})});
 L.sort((a,b)=>b.s-a.s);return{list:L.slice(0,6),cov:L[0]?L[0].cv:0,o,unk}}

/* ---------- which side of the topic is asked ---------- */
const rx=s=>s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
const TPL=A.Q.map(([k,q])=>[k,new RegExp("^"+norm(q.replace("§"," qqq ")).split("qqq").map(x=>rx(x.trim())).join(" ?(.+?) ?")+"$")]);
const FAC=[["urgent",/(تا )?(فردا|امروز|امشب) (بیشتر )?(وقت|مهلت|فرصت)|فردا (آخرین|اخرین)/],["famsep",/^(و |پس )?(برای |واسه )?(همسر|زن|شوهر|خانم|بچه|فرزند|خانواد)\S* (رو )?(چی|چطور|چه|هم)\S*( میشه)?$/],
["duration",/(چقدر|چه مدت|چند (روز|هفته|ماه|وقت)) ?\S* ?(طول|زمان می|میکشه)|چقدر زمان|طول میکشه|کی (اماده|آماده|حاضر|جواب) ?(میشه|میاد|میدن)?/],["docs",/چه (مدارک|مدرک)\S*|مدارک\S*( لازم\S*| میخواد| میخوان| نیاز\S*)?/],
["refused",/قبلا.{0,25}رد (شده|شدم|شد)|سابقه رد/],["error",/(سایت|سامانه|سیستم).{0,20}(خطا|ارور|باز نمی|بالا نمی)|ارور می/],["name",/(اسم|نام)\S*.{0,30}(دو جور|فرق داره|متفاوت|غلط|اشتباه)/],
["mistake",/اشتباه(ات)? (رایج|معمول)|رایج ترین اشتباه|به چی دقت کنم|حواسم به چی/],["rule",/(قانونش|ماده قانونی|متن قانون|ضابطه رسمی|منبع رسمی)/],["who",/(کدوم|کدام|چه) (اداره|مرجع|سازمان|نهاد)|به کجا مراجعه|کجا (باید )?(برم|مراجعه)/],
["deadline",/(مهلت|فرصت)\S*( چقدر| چند| تا)?|تا کی (وقت|فرصت|باید|میشه)|چند روز (وقت|فرصت)|از کی (باید|میتونم)/],["online",/(انلاین|آنلاین|اینترنتی|غیر ?حضوری)/],["rep",/(حضور خودم|بدون حضور|خودم باید (باشم|بیام|برم)|وکیل (میتونه|هم میتونه|انجام)|با وکالت|از راه دور)/],
["abroad",/(از ایران|هنوز ایران|ایران هستم|ایرانم)/],["alt",/(راه|مسیر|گزینه) ?(قانونی )?(دیگه|دیگری|جایگزین)/],["passport",/پاسپورتم?.{0,20}(انقضا|تموم|تمام|کم اعتبار|نزدیک)/],["cost",/(هزینه|هزینش|خرج|تعرفه|عوارض)\S*( چقدر\S*| چند\S*)?|چقدر (میشه|پول|آب می|در میاد|هزینه)|چنده|رایگانه/],["findlaw",/وکیل (خوب|از کجا|چطور) ?پیدا|چطور وکیل/],["start",/از کجا شروع|اول(ش)? (باید )?چی?کار|قدم اول|مراحلش/]];
const COSTK={WO:"wcost",SV:"fee",DE:"costsplit"};
const par=d=>A.parent[d]||d;
const facet=(d,k)=>{const p=par(d);if(k==="cost")k=A.F[d]&&A.F[d].fee?"fee":COSTK[p]||"govcost";
 const s=(A.F[d]&&A.F[d][k])||(A.F[p]&&A.F[p][k])||(d==="co"?A.F.CO[k]:A.F.BASE[k]);return s||null};
A.F.co=A.F.CO;

/* ---------- small helpers ---------- */
const fa=x=>String(x).replace(/\d/g,d=>"۰۱۲۳۴۵۶۷۸۹"[d]),grp=n=>fa(Math.round(n).toLocaleString("en-US")).replace(/,/g,"٬");
const M={t:null,f:null,seen:{},code:null,budget:0,phone:"",sup:0};
const para=s=>`<p>${s}</p>`;
const supBtns=q=>`<div class="ai-act"><a class="b1" href="${wa("سلام، "+(q?"سؤالم این است: "+q:"برای مشاوره پیام می‌دهم."))}" target="_blank" rel="noopener">واتساپ پشتیبانی</a><a class="b2" href="#support">ثبت تیکت</a></div>`;
const srcLine=d=>{const s=A.src[d]||A.src[par(d)];return s?`<small class="ai-src">منبع رسمی: <a href="${s[1]}" target="_blank" rel="noopener">${s[0]}</a> · بررسی‌شده در ${A.checked}</small>`:""};
const NEXT={IK:["docs","cost","duration","deadline"],DE:["docs","costsplit","mistake","lawyer"],CZ:["docs","duration","famsep","mistake"],WO:["docs","wcost","duration","wrej"],AP:["deadline","docs","findlaw","alt"],SV:["docs","fee","online","abroad"]};
const NQ={docs:"چه مدارکی لازم است؟",cost:"هزینه‌اش چقدر است؟",wcost:"هزینه‌اش با کیست؟",fee:"هزینه دارد؟",costsplit:"هزینه‌های جانبی‌اش چیست؟",duration:"چقدر طول می‌کشد؟",deadline:"تا کی مهلت دارم؟",mistake:"رایج‌ترین اشتباه چیست؟",lawyer:"کی وکیل لازم است؟",famsep:"برای همسر و بچه‌ها چی؟",wrej:"اگر رد شود چه کنم؟",findlaw:"چطور وکیل پیدا کنم؟",alt:"راه دیگری هم هست؟",online:"آنلاین می‌شود؟",abroad:"از ایران چه کاری می‌شود کرد؟"};
const NQK={};Object.keys(NQ).forEach(k=>NQK[norm(NQ[k])]=k);
const GEN=["با ۴۰۰ هزار دلار پاسپورت می‌گیرم؟","کدام محله برای خرید بهتر است؟","هزینهٔ زندگی در استانبول","صحبت با پشتیبانی"];
function chipsFor(t,f){const p=par(t.d);let c=(NEXT[p]||[]).filter(k=>k!==f&&k!==M.f).slice(0,3).map(k=>NQ[k]);
 const m=t.i.match(/^(\d+)-(\d)$/);if(m&&t.d!=="co"){const s=A.T.find(x=>x.i===m[1]+"-"+(m[2]%5+1));if(s)c.push(s.t)}
 if(t.d==="gen"||t.d==="co"||!c.length)c=GEN.filter(x=>!x.includes("پشتیبانی")||t.d!=="co");return c}

/* ---------- answer for a topic ---------- */
function compose(t,f,q){const again=M.t===t;M.t=t;M.f=f;
 if(t.d==="co"){M.sup++;const x=f&&A.F.CO[f];const pick=x&&!(f==="price"&&/^98-/.test(t.i));return{h:para(pick?x:t.a)+(pick&&!["start","iran","farsi","chat","whoin"].includes(f)?"":"")+supBtns(q),chips:chipsFor(t,f),topic:t.i,facet:f}}
 if(t.d==="gen")f=null;const ft=f&&facet(t.d,f),p=par(t.d),urgent=t.u||f==="urgent"||p==="AP";let h="";
 if(urgent&&f!=="urgent"&&!M.seen.u){h+=`<p class="ai-urg">⏱ ${t.d==="over"?"هر روز تأخیر، کار را سخت‌تر می‌کند. همین امروز با خط ۱۵۷ (فارسی هم دارد) یا وکیل مهاجرت صحبت کنید.":t.d==="prot"||t.d==="fam"?"اگر در خطر هستید، اول با ۱۱۲ تماس بگیرید. برای پرونده هم با وکیل یا خط ۱۵۷ (فارسی هم دارد) صحبت کنید.":"این موضوع مهلت دارد. تاریخ ابلاغ را همین حالا یادداشت کنید و اول با وکیل مهاجرت یا خط ۱۵۷ (فارسی هم دارد) صحبت کنید."}</p>`;M.seen.u=1}
 else if(!urgent)M.seen.u=0;
 if(ft&&ft!==t.a)h+=para(fill(ft));
 h+=ft&&again?"":ft?`<p class="ai-core"><b>${esc(t.t)}:</b> ${fill(t.a)}</p>`:para(fill(t.a));
 h+=t.d==="gen"?"":srcLine(t.d);
 return{h,chips:chipsFor(t,f),topic:t.i,facet:f}}
const ROOT={"اقامت":"اقامت ترکیه","کیملیک":"اقامت ترکیه","شهروندی":"شهروندی با خرید ملک","پاسپورت":"شهروندی با خرید ملک","خانه":"مراحل خرید خانه","ملک":"مراحل خرید خانه","خرید":"مراحل خرید خانه","آپارتمان":"مراحل خرید خانه","کار":"کار در ترکیه","تمدید":"تمدید اقامت","دانشگاه":"دانشگاه","تحصیل":"دانشگاه","مدرسه":"مدرسه","وکیل":"گرفتن وکیل","اجاره":"اجارهٔ خانه","زبان":"زبان ترکی"};
const byId=i=>A.T.find(t=>t.i===i),byTitle=s=>A.T.find(t=>t.t===s);

/* ---------- numbers and money ---------- */
const NW={"یک":1,"دو":2,"سه":3,"چهار":4,"پنج":5,"شش":6,"شیش":6,"هفت":7,"هشت":8,"نه":9,"ده":10,"بیست":20,"سی":30,"چهل":40,"پنجاه":50,"شصت":60,"هفتاد":70,"هشتاد":80,"نود":90,"صد":100,"یکصد":100,"دویست":200,"سیصد":300,"چهارصد":400,"پانصد":500,"پونصد":500,"ششصد":600,"شیشصد":600,"هفتصد":700,"هشتصد":800,"نهصد":900};
const MUL={"هزار":1e3,"هزارتا":1e3,"k":1e3,"میلیون":1e6,"ملیون":1e6,"m":1e6,"میلیارد":1e9,"ملیارد":1e9};
const CUR=[["usd",/^(دلار|دلاری|دلارم|\$|usd|dollar)/],["eur",/^(یورو|یورویی|eur|euro)/],["try",/^(لیر|لیری|لیره|tl|try)/],["irt",/^(تومان|تومن|تومنی|تومانی|irt)/]];
function amounts(n){const w=n.replace(/\$ ?(\d[\d.]*)/g,"$1 دلار").replace(/(\d)(k|m)\b/g,"$1 $2").replace(/(\d)(دلار|هزار|میلیون|لیر|یورو|تومن|تومان)/g,"$1 $2").split(" ");const out=[];
 for(let i=0;i<w.length;i++){let tot=0,cur=0,any=false,mul=false,j=i;
  for(;j<w.length;j++){const x=w[j];if(/^\d+(\.\d+)?$/.test(x)){if(any&&cur&&!mul&&w[j-1]!=="و")break;cur+=+x;any=true}
   else if(x==="نیم"&&(any||MUL[w[j+1]])){if(MUL[w[j+1]]){cur+=.5;any=true}else if(tot)tot+=lastM/2;else cur+=.5}
   else if(x in NW&&(any||NW[x]>=100||MUL[w[j+1]]||(w[j+1]==="و"&&w[j+2] in NW))){cur+=NW[x];any=true}
   else if(MUL[x]&&any){tot+=(cur||1)*MUL[x];var lastM=MUL[x];cur=0;mul=true}
   else if(x==="و"&&any&&(w[j+1] in NW||w[j+1]==="نیم"||/^\d/.test(w[j+1]||""))&&(mul||w[j-1] in NW))continue;
   else break}
  if(any){let v=tot+cur,c=null;const nx=w[j]||"";for(const[k,r]of CUR)if(r.test(nx))c=k;out.push({v,c,mul,at:i,nx});i=j-1}}
 return out}
const toUsd=a=>!a.c||a.c==="usd"?a.v:a.c==="eur"?a.v*(R.eur||1.08):a.c==="try"?(R.try?a.v/R.try:0):(R.irt?a.v/R.irt:0);
const CN={usd:"دلار",eur:"یورو",try:"لیر",irt:"تومان"};
const conv=u=>{const o=[];if(R.irt){const t=u*R.irt;o.push("حدود <b>"+(t>=1e9?fa((t/1e9).toFixed(t<1e10?2:1)).replace(".","٫").replace(/٫?۰+$/,"")+" میلیارد":grp(Math.round(t/1000)*1000))+" تومان</b>")}if(R.try)o.push("<b>"+grp(u*R.try)+" لیر</b>");return o};

/* ---------- projects ---------- */
const link=p=>`<a href="#p/${p.code}">${p.code}</a>`;
const bedsOf=p=>[...new Set([...(p.beds||[]),...(p.u||[]).map(u=>u[1])])].filter(x=>x!=null);
const row=p=>`<li>${link(p)} · ${esc(p.fa)}، ${esc(p.area)} · ${p.min?"از "+money(p.min):"قیمت با استعلام"}</li>`;
function status(u){return u>=4e5?"با این مبلغ هم پاسپورت (از ۴۰۰ هزار دلار) ممکن است و هم اقامت ملکی.":u>=2e5?"این مبلغ برای اقامت ملکی (از ۲۰۰ هزار دلار) کافی است، ولی برای پاسپورت ۴۰۰ هزار دلار لازم است.":"این مبلغ از حد اقامت ملکی (۲۰۰ هزار دلار) کمتر است؛ می‌توانید ملک بخرید، ولی با آن اقامت ملکی نمی‌گیرید."}
const AREAS=[["besiktas",/بشیکتاش|اتیلر|besiktas|etiler/],["sisli",/شیشلی|مجیدیه|sisli/],["maslak",/ماسلاک|مسلک|ساریر|ساری یر|maslak|sariyer/],["kadikoy",/کادیکوی|قاضی کوی|kadikoy/]];
function projects(q,n,am){
 const codes=[...n.matchAll(/tr ?(\d{1,3})(?!\d)/g)].map(m=>"TR-"+m[1].padStart(3,"0")).concat([...n.matchAll(/(?:کد|پروژه|شماره) (?:پروژه )?0*(\d{1,3})(?= |$)(?! ?(?:هزار|میلیون|دلار))/g)].map(m=>"TR-"+m[1].padStart(3,"0"))).filter((x,i,a)=>a.indexOf(x)===i);
 const ps=codes.map(c=>P.find(p=>p.code===c)).filter(Boolean);
 if(codes.length&&!ps.length)return{h:para("پروژه‌ای با کد "+esc(codes[0])+" روی سایت نیست. کدهای فعلی: "+P.map(link).join("، ")+"."),chips:["پروژه‌های مناسب شهروندی",...GEN.slice(1,3)]};
 const secret=/(^(اسم|نام)\S* (واقعی|اصلی)|(کدوم|چه) شرکت\S* (ساخته|میسازه)|(پروژه\S*|برج).{0,12}(مال|برای) (کیه|کدوم شرکت)|(اسم|نام|عنوان) ?(اصلی|واقعی|ترکی|دقیق|رسمی)?\S* ?(پروژه|سازنده|شرکت سازنده|برج|مجتمع|برند|ساختمان)|(پروژه|این|برج|مجتمع|tr ?\d+).{0,14}(اسم|نام)\S* ?(اصلی|واقعی)?|سازنده\S* (?:پروژه |tr ?\d+ )?(کیه|کیست|کی هست|کدوم|چه شرکتی)|(آدرس|ادرس|نشانی|لوکیشن|موقعیت) (دقیق )?(پروژه|برج|این پروژه|مجتمع)|لوکیشن (دقیق|بدید|بفرست)|(پروژه|برج|tr ?\d+).{0,20}(آدرس|ادرس|لوکیشن|نشانی))/.test(n)&&!/(سند|پاسپورت|کیملیک)/.test(n);
 if(secret){M.sup++;const p=ps[0]||(M.code&&P.find(x=>x.code===M.code));if(p)M.code=p.code;return{h:para("نام رسمی، سازنده و نشانی دقیق پروژه‌ها روی سایت منتشر نمی‌شود؛ هر پروژه یک نام و کد مخصوص سایت دارد. مشاور در جلسه یا بازدید، مشخصات و مدارک کامل"+(p?" "+link(p):"")+" را پیش از هر پرداختی نشانتان می‌دهد.")+supBtns("مشخصات و مدارک کامل پروژه"+(p?" "+p.code:"")+" را می‌خواهم"),chips:P.slice(0,2).map(p=>"جزئیات "+p.code)}}
 if(ps.length>1){M.code=ps[0].code;const f=(l,g)=>`<tr><th>${l}</th>${ps.slice(0,3).map(p=>`<td>${g(p)}</td>`).join("")}</tr>`;
  return{h:`<table class="ai-tb"><tr><th></th>${ps.slice(0,3).map(p=>`<th>${link(p)}</th>`).join("")}</tr>${f("منطقه",p=>esc(p.area))}${f("شروع قیمت",p=>p.min?money(p.min):"استعلام")}${f("خواب",p=>bedsOf(p).length?fa(bedsOf(p).join("، ")):"—")}${f("تحویل",p=>esc(p.del||"—"))}${f("شهروندی",p=>C.czOk(p)?"مناسب":"در حال بررسی")}</table>`+para("برای زندگی یا اجاره می‌خواهید؟ بگویید تا بگویم کدام به هدفتان نزدیک‌تر است."),chips:ps.slice(0,2).map(p=>"جزئیات "+p.code)}}
 let p=ps[0];if(!p&&M.code&&/(این|اون|همین|همون) (پروژه|واحد|یکی)|^(قیمتش|تحویلش|اقساطش|متراژش|کی تحویل)/.test(n))p=P.find(x=>x.code===M.code);
 if(p){M.code=p.code;const d=k=>{const x=(p.desc||[]).find(y=>k.test(y[0]));return x?esc(x[1]):""};let a="";
  if(/(قسط|اقساط|پرداخت)/.test(n))a=p.plan?`پرداخت: ${fa(p.plan.dp)}٪ پیش‌پرداخت و باقی در ${fa(p.plan.n)} قسط ماهانه.`:"شرایط اقساط این پروژه روی سایت ثبت نشده؛ از پشتیبانی بپرسید.";
  else if(/تحویل|کی (آماده|تموم)/.test(n))a="تحویل: "+esc(p.del||"در استعلام")+"؛ تاریخ را در قرارداد با جریمهٔ تأخیر بنویسید.";
  else if(/(قیمت|چنده|چند)/.test(n))a=d(/قیمت/)||(p.min?"شروع قیمت "+money(p.min)+".":"قیمت با استعلام.");
  else if(/(امکانات|استخر|پارکینگ|باشگاه)/.test(n))a=d(/امکانات|ویژگی/)||"فهرست امکانات را از پشتیبانی بپرسید.";
  else if(/(شهروندی|پاسپورت|اقامت)/.test(n))a=esc((p.gv||{}).x||"");
  else if(/(متراژ|چند متر|خواب|واحد)/.test(n))a=d(/تنوع/);
  else a=`${p.min?"شروع قیمت "+money(p.min):"قیمت با استعلام"}؛ تحویل: ${esc(p.del||"در استعلام")}. ${C.czOk(p)?"از نظر قیمت، مناسب شهروندی است.":"وضعیت شهروندی‌اش هنوز تأیید نشده."}`;
  return{h:`<p>${link(p)} · <b>${esc(p.fa)}</b>، ${esc(p.area)}</p>`+para(a)+para(`<a href="#p/${p.code}">دیدن عکس‌ها و جزئیات</a>`),chips:[`اقساط ${p.code}`,`زمان تحویل ${p.code}`,`امکانات ${p.code}`,"بازدید حضوری پروژه"]}}
 const bedq=/خواب/.test(n)&&/(دارید|دارین|میخوام|نشون|هست)/.test(n)&&!/(سند|اقامت|اجاره)/.test(n);
 const want=bedq||/(پروژه|پروژهها|واحد|فایل)\S*/.test(n)&&/(زیر|کمتر|تا |بین|دلار|خواب|نشون|نشان|دارید|دارین|موجود|لیست|مناسب|ارزان|ارزون|گران|گرون|معرفی|هست|چیا)/.test(n)&&!/(سند|پیش فروش|نیمه|تحویل نداد|مغایرت|نقشه)/.test(n)||/پروژه/.test(n)&&AREAS.some(a=>a[1].test(n))||/^(پروژهها|پروژه|لیست پروژه)$/.test(n);
 const bed=n.match(/(\d) ?(?:خواب|\+ ?1)/)||(/(یک|تک) خواب/.test(n)?[0,1]:/دو خواب/.test(n)?[0,2]:/سه خواب/.test(n)?[0,3]:null);
 const ar=AREAS.find(a=>a[1].test(n)),usd=am.map(toUsd).filter(v=>v>=3e4).sort((a,b)=>b-a)[0]||0;
 if(want){let L=P.slice();const why=[];
  if(usd){L=L.filter(p=>p.min&&p.min<=usd*1.02);why.push("تا "+money(usd));M.budget=usd}
  if(bed){L=L.filter(p=>bedsOf(p).includes(+bed[1]));why.push(fa(bed[1])+" خوابه")}
  if(ar){L=L.filter(p=>p.reg===ar[0]);why.push(ar[1].source.split("|")[0])}
  if(/(شهروندی|پاسپورت)/.test(n)){L=L.filter(C.czOk);why.push("مناسب شهروندی")}
  if(/(ارزان|ارزون)/.test(n))L=L.filter(p=>p.min).sort((a,b)=>a.min-b.min).slice(0,1);
  if(L.length)return{h:para(why.length?"پروژه‌های "+why.join("، ")+":":"پروژه‌های فعلی سایت:")+`<ul class="ai-l">${L.slice(0,6).map(row).join("")}</ul>`+(usd?para(status(usd)):""),chips:L.length>1?["مقایسهٔ "+L[0].code+" و "+L[1].code,...L.slice(0,2).map(p=>"جزئیات "+p.code)]:["جزئیات "+L[0].code,...GEN.slice(1,3)]};
  const mn=P.filter(p=>p.min).sort((a,b)=>a.min-b.min)[0];
  return{h:para("با این مشخصات ("+why.join("، ")+") فعلاً پروژه‌ای روی سایت نیست."+(mn?" کمترین شروع قیمت، "+link(mn)+" از "+money(mn.min)+" است.":""))+(usd?para(status(usd)):"")+para("مشاور می‌تواند گزینه‌های خارج از سایت را هم معرفی کند.")+supBtns(q),chips:GEN.slice(0,3)}}
 return null}

/* ---------- quick calculations ---------- */
function calc(q,n,am){
 const mon=am.filter(a=>a.c||a.mul);
 if(/(ساعت) (چنده|چند است|استانبول|ترکیه|چند)|الان ساعت/.test(n)&&!/اختلاف|کاری/.test(n))return{h:para("ساعت استانبول الان <b>"+new Intl.DateTimeFormat("fa-IR",{timeZone:"Europe/Istanbul",hour:"2-digit",minute:"2-digit"}).format(new Date())+"</b> است؛ نیم ساعت عقب‌تر از تهران.")};
 const cw=/(چند|چقدر|به) ?(تومن|تومان|لیر|دلار|یورو)|(تبدیل|معادل)|(میشه|می ?شود) (چند|چقدر)|(قیمت|نرخ) (دلار|لیر|یورو|ارز)|(دلار|لیر|یورو) (امروز|چنده|چند)/;
 if(cw.test(n)&&!/(اجاره|بازده|تاپو|سند|گواهی)/.test(n)){if(!R.irt&&!R.try)return{h:para("نرخ ارز هنوز نرسیده؛ چند لحظه بعد دوباره بپرسید.")};
  if(mon.length){const a=mon[0],u=toUsd(a);if(u){const o=conv(u);if(a.c&&a.c!=="usd")o.unshift("<b>"+grp(u)+" دلار</b>");
   return{h:para(grp(a.v)+" "+CN[a.c||"usd"]+" می‌شود "+o.filter(x=>!(a.c==="irt"&&/تومان/.test(x))&&!(a.c==="try"&&/لیر/.test(x))).join(" یا ")+".")+para("این با نرخ "+(R.live?"امروز":"آخرین به‌روزرسانی")+" است؛ نرخ بانک و صرافی کمی فرق دارد."),chips:["با ۲۰۰ هزار دلار چه می‌شود خرید؟",...GEN.slice(1,3)]}}}
  return{h:para("نرخ "+(R.live?"امروز":"آخرین به‌روزرسانی")+": هر دلار "+conv(1).join(" و ").replace(/<b>[\d۰-۹٬]+ لیر/,"<b>"+(R.try?fa(R.try.toFixed(2)).replace(".","٫"):"")+" لیر")+"."),chips:["۲۰۰ هزار دلار چند تومان است؟",...GEN.slice(1,3)]}}
 if(/(اجاره|بازده)/.test(n)&&mon.length>1){const u=mon.map(toUsd).sort((a,b)=>b-a),pr=u[0],r=u[1];if(pr>3e4&&r>50&&r<pr/20){const y=/سالانه|سالی/.test(n)?r:r*12;return{h:para(`بازده ناخالص حدود <b>${fa((y/pr*100).toFixed(1)).replace(".","٫")}٪</b> در سال است و اصل پول تقریباً در ${fa((pr/y).toFixed(1)).replace(".","٫")} سال برمی‌گردد.`)+para("شارژ، مالیات و یک ماه خالی در سال را هم کم کنید؛ معمولاً ۱٫۵ تا ۲ واحد از این درصد کم می‌شود."),chips:["مالیات اجاره چقدر است؟","کدام محله بازده بهتری دارد؟"]}}}
 if(/(هزینه|عوارض|تاپو|مالیات|خرج)/.test(n)&&/(خرید|خانه|خونه|ملک|سند|تاپو|واحد)/.test(n)&&mon.length&&!/زندگی|ماه/.test(n)){const u=toUsd(mon[0]);if(u>=3e4)return{h:para(`برای ملک ${money(u)}: عوارض سند (۴٪) حدود <b>${money(u*.04)}</b> و با ارزیابی، مترجم، بیمه، وکیل و کمیسیون، جمع هزینه‌های جانبی معمولاً ${money(u*.06)} تا ${money(u*.08)} می‌شود.`)+para('این برآورد است؛ رقم دقیق‌تر را در <a href="#calc">ماشین‌حساب</a> ببینید.'),chips:["هزینه‌های جانبی خرید","مالیات سالانهٔ ملک"]}}
 let m=n.match(/(\d{1,3}) روز (?:دیگه|دیگر|مونده|مانده|وقت|تا).{0,30}(کیملیک|کارت|اقامت|ikamet)|(?:کیملیک|کارت|اقامت)\S*.{0,14} (\d{1,3}) روز (?:دیگه|دیگر|مونده|مانده|اعتبار)/);
 if(m&&!/(رد|اخراج|دیپورت|ابلاغ|گم)/.test(n)){const d=+(m[1]||m[3]);M.t=byId("40-1")||M.t;return{h:para(d<=60?`با ${fa(d)} روز باقی‌مانده، همین حالا می‌توانید تمدید را ثبت کنید (پنجرهٔ تمدید از ۶۰ روز مانده باز می‌شود). تا روز آخر صبر نکنید.`:`تمدید از ۶۰ روز مانده باز می‌شود؛ یعنی حدود ${fa(d-60)} روز دیگر. تا آن موقع بیمه، نشانی و مدرک هدف اقامت را آماده کنید.`)+srcLine("renew"),chips:[NQ.docs,NQ.cost,"گذشتن مهلت تمدید"],topic:"calc"}}
 m=n.match(/(\d{1,3}) روز.{0,20}(موندم|بودم|مانده ام|ماندم|استفاده)/);
 if(m&&/(چند|چقدر|دیگه|باقی|میتونم)/.test(n)&&!/(جریمه|غیر ?قانونی|اضافه)/.test(n)){const d=+m[1];return{h:para(d<90?`اگر این ${fa(d)} روز در ۱۸۰ روز اخیر بوده، حدود <b>${fa(90-d)} روز</b> دیگر بدون ویزا می‌توانید بمانید (سقف: ۹۰ روز در هر ۱۸۰ روز).`:`سقف ماندن بدون ویزا ۹۰ روز در هر ۱۸۰ روز است؛ با ${fa(d)} روز، این سهم تمام شده. اگر کارت یا درخواست اقامت ندارید، پیش از خروج با خط ۱۵۷ دربارهٔ جریمه صحبت کنید.`)+para("روز ورود و خروج هر دو حساب می‌شوند.")+srcLine("entry"),chips:["جمع سفرهای پراکنده","اضافه ماندن چه جریمه‌ای دارد؟"],topic:"calc"}}
 m=n.match(/(\d{1,2}) سال/);if(m&&/بیمه/.test(n)&&(+m[1]>=65||+m[1]<18))return{h:para(+m[1]>65?`بالای ۶۵ سال برای درخواست اقامت از ارائهٔ بیمهٔ خصوصی معاف است؛ پس با ${fa(m[1])} سال سن، نبودن بیمه مانع نیست. هزینهٔ درمان با خودتان می‌ماند.`:+m[1]<18?"زیر ۱۸ سال معمولاً از ارائهٔ بیمهٔ خصوصی برای کارت اقامت معاف است.":"معافیت بیمه برای «بالای ۶۵ سال» است. دربارهٔ خود ۶۵ سالگی پیش از ثبت درخواست از خط ۱۵۷ تأیید بگیرید.")+srcLine("ins"),chips:GEN.slice(0,3),topic:"calc"};
 m=n.match(/(\d{1,2}) سال/);if(m&&/(پسر|دختر|بچه|بچم|فرزند)/.test(n)&&/(پاسپورت|شهروندی|تابعیت|اقامت|با من|همراه)/.test(n)){const g=+m[1];M.t=byId("26-2");return{h:para(g>=18?`فرزند ${fa(g)} ساله همراه پدر و مادر حساب نمی‌شود؛ نه در پروندهٔ پاسپورت و نه در اقامت ملکی (سقف، زیر ۱۸ سال است). راه‌های خودش: تحصیل، خرید ملک جدا یا کار.`:g>=16?`تا وقتی زیر ۱۸ سال است همراه شما می‌آید، ولی با ${fa(g)} سال، زمان مهم است. پروندهٔ پاسپورت معمولاً ۸ تا ۱۲ ماه طول می‌کشد؛ زودتر سند و مدارکش را کامل کنید و پیش از خرید با وکیل روشن کنید سن در چه تاریخی حساب می‌شود.`:`بله، فرزند ${fa(g)} ساله (زیر ۱۸ سال) هم در پروندهٔ پاسپورت و هم در اقامت خانوادگی همراه پدر یا مادر است. شناسنامهٔ ترجمه و تأییدشده و رضایت والد دیگر لازم می‌شود.`)+srcLine("citz"),chips:[NQ.docs,"دانشگاه","زمان گرفتن پاسپورت"],topic:"calc"}}
 const big=mon.map(a=>[toUsd(a),a.c]).filter(v=>v[0]>=2e4||v[0]>200&&v[1]&&v[1]!=="usd").map(v=>v[0])[0]||0;
 if(big&&(/(خانه|خونه|ملک|آپارتمان|واحد).{0,40}(اقامت|پاسپورت|شهروندی)/.test(n)&&!/(ارزیابی|رهن|سپرده|سهم|شریک|مشترک)/.test(n)||/(بودجه|پول|سرمایه|پس انداز|دارم|داریم)/.test(n)&&!/(سپرده|بیعانه|جریمه|حقوق|درآمد|اجاره|شرکت|سند\S* )/.test(n)||/(با|واسه|برای) .{0,30}(چی|چه|کجا|میشه|میتونم|پاسپورت|شهروندی|اقامت)/.test(n)&&!/(سپرده|سند زد|ارزیابی|شرکت|اوراق|صندوق|۱۵۰|سرمایه گذاری)/.test(n))){M.budget=big;
  M.t=big>=4e5?byTitle("شهروندی با خرید ملک"):byTitle("اقامت ترکیه");const L=P.filter(p=>p.min&&p.min<=big*1.02);const nonusd=mon[0].c&&mon[0].c!=="usd";
  return{h:para((nonusd?`${grp(mon[0].v)} ${CN[mon[0].c]} حدود ${grp(big)} دلار است. `:"")+status(big))+(L.length?para("پروژه‌های سایت در این بودجه:")+`<ul class="ai-l">${L.slice(0,4).map(row).join("")}</ul>`:para("پروژهٔ فعلی سایت در این بودجه نیست؛ پشتیبانی می‌تواند گزینه‌های دیگر را بگوید."))+para("یادتان باشد حدود ۶ تا ۸٪ هم برای هزینه‌های جانبی لازم است."),chips:["برای زندگی می‌خواهم؛ کدام محله؟","برای اجاره می‌خواهم؛ بازده چقدر است؟","هزینه‌های جانبی خرید"],topic:"budget"}}
 return null}

/* ---------- small talk, safety, company ---------- */
const hi=()=>`سلام${C.name?" \u2068"+esc(C.name)+"\u2069":""}! من راهنمای خودکار فرصت استانبول هستم. هر سؤالی دربارهٔ ترکیه دارید بپرسید: اقامت، پاسپورت، خرید خانه، کار، تحصیل، هزینه‌ها یا زندگی در شهرها.`;
function talk(q,n){
 if(/^(سلام|درود|hi|hello|salam|merhaba|وقت بخیر|روز بخیر|شب بخیر|صبح بخیر|عصر بخیر)( .{0,12})?$/.test(n)&&n.split(" ").length<4)return{h:para(hi()),chips:GEN};
 if(/^(خیلی )?(ممنون|مرسی|تشکر|دستت درد|دمت گرم|سپاس|عالی بود|thanks|thank)/.test(n)&&n.length<40)return{h:para("خواهش می‌کنم. اگر سؤال دیگری داشتید همین‌جا بنویسید."),chips:GEN};
 if(/^(خداحافظ|خدافظ|بای|bye|فعلا)( .{0,10})?$/.test(n))return{h:para("به سلامت. هر وقت سؤالی بود، من همین‌جا هستم.")};
 if(/^(خوبی|چطوری|حالت چطوره|چه خبر)/.test(n)&&n.length<25)return{h:para("خوبم، ممنون! دربارهٔ ترکیه چه چیزی می‌خواهید بدانید؟"),chips:GEN};
 if(/(تو|شما) (رباتی|ربات هستی|ادمی|آدمی|انسانی|کی هستی|هوش مصنوعی)|^(ربات|رباتی|کی هستی|تو کی هستی|هوش مصنوعی)|(با )?(آدم|ادم|انسان) واقعی/.test(n))return{h:para("من راهنمای خودکار سایت هستم، نه انسان و نه وکیل. دربارهٔ ترکیه جواب می‌دهم و اگر بخواهید با کارشناس صحبت کنید، شما را به پشتیبانی وصل می‌کنم.")+supBtns(""),chips:GEN.slice(0,3)};
 if(/(چی|چه).{0,8}(بلدی|کاری بلدی|میدونی)|چه کمکی|چیکار میکنی|راهنما$/.test(n)&&n.length<40)return{h:para("می‌توانم مسیر اقامت و پاسپورت را توضیح بدهم، مدارک و مهلت‌ها را بگویم، بودجه‌تان را با قانون و پروژه‌های سایت بسنجم، ارز تبدیل کنم و دربارهٔ محله‌ها و زندگی در ترکیه جواب بدهم."),chips:GEN};
 return null}
function safe(n){
 if(/(خودکشی|خودمو بکشم|نمیخوام زنده)/.test(n))return{h:para("خیلی متأسفم که این‌قدر سخت می‌گذرد. لطفاً همین حالا با ۱۱۲ در ترکیه یا ۱۲۳ در ایران تماس بگیرید، یا کنار کسی بمانید که به او اعتماد دارید. این مهم‌تر از هر پرونده‌ای است.")};
 if(/(جعلی|تقلبی|فیک|قلابی|صوری|(^| )الکی( |$))/.test(n)&&!/(تشخیص|بفهمم|مطمین|نباشه|بدونم|گزارش|شکایت|بهم دادن|قالب|کلاهبردار|از کجا|دادن بهم)/.test(n)||/(رشوه|دور زدن قانون|دور بزنم|پولشویی|قاچاقی|غیر ?قانونی (برم|رد بشم|کار کنم)|بدون اینکه بفهمن)/.test(n))return{h:para("در این کار کمک نمی‌کنم، چون مدرک یا قرارداد غیرواقعی می‌تواند به رد پرونده، جریمه، اخراج و ممنوعیت ورود برسد.")+para("راه قانونی معمولاً پیدا می‌شود؛ بگویید هدفتان چیست و الان چه مدرک و بودجه‌ای دارید تا مسیر درست را بگویم."),chips:["راه‌های اقامت ترکیه","اقامت با ملک ۲۰۰ هزار دلاری","چطور وکیل پیدا کنم؟"]};
 return null}
const CO=/(شرکت (شما|تون|شماها|فرصت)|شرکتتون|تیم (شما|تون)|تیمتون|فرصت استانبول|پشتیبان|مشاور(تون|ای شما| شما|تان|ه)?( |$)(?!املاک)|مشاوره (با شما|بگیرم|میخوام|رزرو|رایگان|انلاین|آنلاین)|کارشناس(تون|ای شما| شما|ان شما)|(دفتر|نمایندگی|شعبه)(تون| شما)|(قرارداد|قراردادم) با شما|از شما (شکایت|راضی|ناراضی|خرید)|(به|با) شما (اعتماد|تماس|زنگ|حرف|صحبت|پیام)|بهتون (اعتماد|زنگ)|باهاتون|شما (کلاهبردار|معتبر|مجوز|چقدر میگیر|چند میگیر|تضمین|کی هستید|چند ساله|دفتر|چه خدمات|تخفیف|ضمانت|پول\S* پس)|(مدیر|رییس)(تون| شما| شرکت)|(حق الزحمه|کارمزد|کمیسیون|تعرفه|هزینه خدمات)(تون| شما|اتون)|تخفیف|تیکت|واتساپ|(شماره|تلفن) (تماس|تون|شما|بدید|بدین)|شمارتون|شماره تلفنتون|(گفتید|گفتین|گفته بودید|قول داد)|پول(م|مو|م رو|مون)? ?(رو )?(پس (بدید|بدین|میدید|میدین|میدی|بگیرم از شما))|(بازدید) (حضوری|تصویری|ویدیویی|آنلاین|انلاین|از راه دور|پروژه|رزرو)|(رزرو|کنسل|لغو) بازدید|(بیام|از نزدیک|حضوری) ببین|(مستقیم|خودم) .{0,8}از سازنده|از سازنده مستقیم|بدون واسطه|کلاه ?بردار(ید|ین|ی)( |$)|پرونده(م|ی من| من) (چی شد|کجاست|به کجا|پیش شما)|پیش شما|با (یه )?(آدم|ادم|کارشناس|نفر) (حرف|صحبت)|اپراتور|پیام تبلیغاتی|(اطلاعات|شماره|حساب|اکانت)\S* (رو |و )?(پاک|حذف) کنید|استخدام (دارید|میکنید)|همکاری با شما)/;
function company(q,n){
 if(/(معتبر|کلاهبردار|اعتماد|مجوز دارید|ثبت شد|واقعی هستید)/.test(n)&&/(شما|شرکت|بهتون|تون|کلاه ?بردار(ید|ین|ی)( |$))/.test(n)){M.sup++;return{h:para("سؤال درستی است. پیش از هر پرداخت از پشتیبانی مدارک ثبت و قرارداد را بخواهید، با وکیل مستقل خودتان چک کنید و پول را فقط بانکی و با رسید بدهید. هر توضیح دیگری دربارهٔ شرکت را پشتیبانی کتبی می‌دهد.")+supBtns(q),chips:GEN.slice(0,3)}}
 if(/تخفیف/.test(n)){M.sup++;return{h:para("تخفیف یا شرایط ویژه را من نمی‌توانم قول بدهم. کد واحد و شرایط پرداختتان (نقدی یا قسطی) را به پشتیبانی بگویید تا جواب روز را بدهند.")+supBtns(q),chips:GEN.slice(1,3)}}
 if(/(دفتر|نمایندگی|شعبه|آدرس شما|ادرس شما|ساعت کار)/.test(n)&&!/(مهاجرت|پست|ثبت|بانک|نفوس|تاپو|مالیات)/.test(n)){M.sup++;return{h:para("ساعت کار: "+esc(SET.hours||"")+". نشانی و قرار حضوری را پیش از آمدن با پشتیبانی هماهنگ کنید.")+supBtns(q),chips:GEN.slice(0,3)}}
 if(/از سازنده|بدون واسطه/.test(n)&&/(مستقیم|خودم|واسطه)/.test(n)){M.sup++;return{h:para("خرید مستقیم هم قانونی است. در آن حالت بررسی سند، مقایسهٔ واحدها، ترجمه و پیگیری اقامت یا پاسپورت با خودتان است. اگر دو پیشنهاد دارید، قیمت، شرایط پرداخت و مدارک هر دو را کتبی کنار هم بگذارید؛ پشتیبانی توضیح می‌دهد برای هر پروژه چه کارهایی انجام می‌شود.")+supBtns(q),chips:GEN.slice(0,3)}}
 if(/(بیام|از نزدیک|حضوری) ببین/.test(n)&&M.code)return compose(byId("97-1"),null,q);
 let f=null;for(const[k,r]of TPL){const m=n.match(r);if(m&&A.F.CO[k]&&k!=="start"){f=k;break}}
 const s=search(n,t=>t.d==="co"),b=s.list[0];
 if(b&&b.s>5)return compose(b.d.t,f,q);
 M.sup++;M.t=byId("100-1");return{h:para("این موضوع مربوط به خود شرکت است و جواب دقیقش را پشتیبانی می‌دهد. یک پیام کوتاه بفرستید؛ اگر کد پروژه یا شمارهٔ پرونده دارید، همان را هم بنویسید.")+supBtns(q),chips:GEN.slice(0,3)}}

/* ---------- main ---------- */
const other=()=>({h:para("تخصص من ترکیه است و دربارهٔ کشورهای دیگر جواب دقیق نمی‌دهم. اگر بین ترکیه و جای دیگری شک دارید، بگویید هدفتان سفر، زندگی یا سرمایه است تا مزیت‌ها و ضعف‌های ترکیه را بگویم."),chips:["مزایا و معایب زندگی در ترکیه",...GEN.slice(0,2)]});
const FOLLOW=/^(و |پس |خب |حالا |بعد |اگه |اگر )?(برای |واسه |مال )?(این|اون|همین|همون|اونم|اینم|همسر\S*|بچه\S*|خانواده\S*|چی|چطور|چقدر|کی|کجا|چرا|بیشتر|ادامه|مدارکش|هزینش|هزینه\S*|قیمتش|مهلتش|چند)(?= |$)/;
function detect(n){for(const[k,r]of TPL){const m=n.match(r);if(m)return{f:k,rest:m.slice(1).join(" "),tpl:1}}
 if(NQK[n])return{f:NQK[n],rest:"",tpl:0,follow:1};
 for(const[k,r]of FAC){const m=n.match(r);if(m)return{f:k,rest:(n.slice(0,m.index)+" "+n.slice(m.index+m[0].length)).trim(),hit:m[0],tpl:0}}
 return{f:null,rest:n}}
function one(q){
 const n=norm(q);if(!n)return{h:para("سؤالتان را بنویسید؛ مثلاً «با ۴۰۰ هزار دلار پاسپورت می‌گیرم؟»"),chips:GEN};
 let r=safe(n)||talk(q,n);if(r)return r;
 if(q.replace(/[\s-]/g,"").match(/[\d۰-۹٠-٩]{16}/)||/(پسورد|رمز|کد پیامک)\S* (من )?(اینه|هست|\d)/.test(n)||/^[a-z]\d{7,9}$/.test(n))return{h:para("لطفاً شمارهٔ کارت بانکی، پاسپورت، رمز یا کد پیامک را اینجا ننویسید. من برای جواب دادن به آن‌ها نیازی ندارم و ذخیره‌شان نمی‌کنم."),chips:GEN,priv:1};
 if(M.phone&&/^(بله|اره|آره|اوکی|ok|yes|باشه|بله با این شماره تماس بگیرید)/.test(n)){const ph=M.phone;M.phone="";return{wait:C.lead("call",{phone:ph,msg:"درخواست تماس از داخل دستیار سایت"}).then(()=>({h:para("شمارهٔ شما ثبت شد و پشتیبانی با شما تماس می‌گیرد. ساعت کار: "+esc(SET.hours||"")+"."),chips:GEN.slice(0,3)}),()=>({h:para("ثبت شماره انجام نشد. لطفاً مستقیم در واتساپ پیام بدهید.")+supBtns("لطفاً با من تماس بگیرید")}))}}
 const pm=dig(q).replace(/[\s()-]/g,"").match(/(?:\+|00)?\d{10,14}/);
 if(pm&&!/(هزار|میلیون|دلار|تومن|تومان|لیر)/.test(n)){M.phone=pm[0];return{h:para("می‌خواهید پشتیبانی با شمارهٔ <bdi>"+esc(pm[0])+"</bdi> با شما تماس بگیرد؟"),chips:["بله، با این شماره تماس بگیرید","نه"],priv:1}}
 if(M.phone){M.phone="";if(/^(نه|نخیر|no)/.test(n))return{h:para("باشه، شماره را ثبت نکردم. سؤالتان را همین‌جا بپرسید."),chips:GEN}}
 for(const e of C.custom)if((e.k||[]).some(k=>{const x=norm(k);return x.length>2&&(" "+n+" ").includes(" "+x+" ")}))return{h:para(e.a),chips:GEN,topic:"custom"};
 const tt=byTitle(q.trim());if(tt)return compose(tt,null,q);
 const D=detect(n),am=amounts(n);
 if(!D.tpl){
  if(CO.test(n)&&!/(جزییات tr|جزئیات tr)/.test(n)&&!/(tr ?\d+).*(قسط|تحویل|امکانات|قیمت)/.test(n)&&!/(وکیل|بانک|کارفرما|واسطه|مشاور)\S* (گفت|قول|بهم)/.test(n))return company(q,n);
  r=projects(q,n,am)||calc(q,n,am);if(r)return r}
 else if(/قرارداد شرکت|شرکت شما|تیم شما|با شما|به شما|از شما/.test(n)||["info","whoin","when","behalf","writ","scope","price","farsi","chat","mynum","send","caseno","follow","conf","edit","boss","noads","remote"].includes(D.f)){const s=search(D.rest,t=>t.d==="co"),b=s.list[0];if(b&&b.cv>.4)return compose(b.d.t,D.f,q)}
 if(/(یونان|دبی|کانادا|آلمان|المان|قبرس|اسپانیا|پرتغال|انگلیس|گرجستان|عمان|فرانسه|ایتالیا|استرالیا)/.test(n)&&/(ویزا|مهاجرت|اقامت|پاسپورت|کار|خانه|زندگی)/.test(n)&&!/(ترکیه|یا|شنگن)( |$)/.test(n))return other();
 const DS=DOC.filter(d=>d.t.d==="gen"&&/^(شیشلی|بشیکتاش|کادیکوی|ساریر|کاغیتهانه|باشاک|بیلیک|اسنیورت|باکرکوی|اسکودار|بی‌اوغلو|آنتالیا|ازمیر|آنکارا)/.test(d.t.t)&&d.np.some(k=>k.length>3&&(" "+n+" ").includes(" "+k+" ")));
 if(!D.tpl&&DS.length>1&&!/(ثبت|انتقال|کارت)/.test(n))return{h:DS.slice(0,3).map(d=>`<p class="ai-core"><b>${esc(d.t.t)}:</b> ${d.t.a}</p>`).join("")+para(/(سرمایه|اجاره|سود|بازده)/.test(n)?"برای درآمد اجاره، منطقهٔ ارزان‌تر با تقاضای زیاد معمولاً بازده بهتری دارد؛ برای حفظ ارزش، منطقهٔ مرکزی و کمیاب.":"اگر هدف (زندگی، اجاره یا پاسپورت) و بودجه را بگویید، دقیق‌تر مقایسه می‌کنم."),chips:["بازده اجاره در استانبول","قیمت خانه در استانبول","پروژه‌های سایت را نشان بده"],topic:"compare"};
 /* topic */
 let s=search(D.tpl?D.rest:n),f=D.f;
 if(!D.tpl&&f&&!D.follow){if(M.t&&!qtok(D.rest).o.length&&!qtok(D.rest).unk.length)return compose(M.t,f,q);
  if(!qtok(D.rest).o.length&&!/(مدارک|هزینه|خرج)/.test(n))return{h:para("دربارهٔ کدام کار می‌پرسید؟ جوابش برای هر کدام فرق دارد."),chips:["تمدید اقامت","شهروندی با خرید ملک","مراحل خرید خانه","کار در ترکیه"]};
  const s2g=search(D.rest),s2n=search(D.rest,t=>t.d!=="gen"),s2=s2n.list[0]&&s2n.cov>=Math.min(.6,s2g.cov-.2)?s2n:s2g,b=s.list[0],hw=qtok(D.hit||"").o;
  const absorbed=b&&hw.length&&hw.every(w=>(b.d.W.get(w)||0)>=2)&&b.cv>.42;
  if(absorbed)f=null;else if(s2.o.length)s=s2;else if(M.t){return compose(M.t,f,q)}}
 if(D.tpl){const exact=DOC.find(d=>d.nt===norm(D.rest));if(exact)return compose(exact.t,D.f,q)}
 if(D.follow&&M.t)return compose(M.t,f,q);
 const b=s.list[0],info=s.o.length+s.unk.length,w0=s.o.filter(w=>w!=="ترکیه");
 if(w0.length&&!s.unk.length&&w0.every(w=>ROOT[w]===ROOT[w0[0]])&&ROOT[w0[0]]&&!(M.t&&FOLLOW.test(n)))return compose(byTitle(ROOT[w0[0]]),f,q);
 if(M.t&&(FOLLOW.test(n)||f)&&info<=1&&(!b||b.cv<.99||b.s<8)){
  if(f)return compose(M.t,f,q);
  const w=s.o.concat(s.unk).join(" ");const s3=search(M.t.t+" "+w);if(s3.list[0]&&s3.list[0].s>7&&s3.list[0].d.t!==M.t)return compose(s3.list[0].d.t,null,q)}
 if(b&&(b.cv>=.62&&b.s>5||b.cv>=.45&&b.s>11||b.cv>=.33&&b.s>16||b.cv>=.4&&b.s>9&&(!s.list[1]||b.s>s.list[1].s*1.35))){
  /* two very different topics equally close: ask once */
  const c=s.list[1];
  if(info===1&&b.s<8&&c&&c.s>b.s*.93&&!f){const o=s.list.slice(0,3).map(x=>x.d.t.t);return{h:para("دربارهٔ کدام می‌خواهید بدانید؟"),chips:o.concat(GEN[3])}}
  return compose(b.d.t,f,q)}
 if(/(یونان|دبی|کانادا|آلمان|المان|قبرس|اسپانیا|پرتغال|انگلیس|امریکا|آمریکا|گرجستان|عمان)/.test(n)&&!/ترکیه/.test(n))return other();
 const near=s.list.filter(x=>x.cv>.3&&x.s>5&&s.unk.length<=s.o.length&&(x.d.W.size&&s.o.some(w=>x.d.tt.includes(w)))).slice(0,3).map(x=>x.d.t.t);
 return{miss:1,h:para(near.length?"جواب دقیق این را مطمئن نیستم و حدس نمی‌زنم. منظورتان یکی از این‌هاست؟":"جواب مطمئنی برای این ندارم و نمی‌خواهم حدس بزنم. سؤال را کمی دقیق‌تر بنویسید (مثلاً نوع اقامت، شهر یا بودجه) یا از پشتیبانی بپرسید.")+(near.length?"":supBtns(q)),chips:near.length?near.concat(GEN[3]):GEN}}
function reply(q){
 /* several questions in one message */
 let seg=q.split(/[؟?\n]+/).map(x=>x.trim()).filter(Boolean);if(seg.length>1&&!/[؟?]\s*$/.test(q)&&qtok(seg[seg.length-1]).o.length<3)seg=[seg.slice(0,-1).join("؟ ")+" "+seg[seg.length-1]];
 const parts=seg.filter(x=>qtok(x).o.length+amounts(norm(x)).length>0);
 let r;
 if(parts.length>1&&parts.length<5&&!/[\d۰-۹]{10}/.test(q)){const a=parts.slice(0,3).map(p=>[p,one(p)]).filter(x=>!x[1].miss&&!x[1].wait);
  const ids=new Set();const u=a.filter(x=>{const k=x[1].topic+"/"+(x[1].facet||"");if(x[1].topic&&ids.has(k))return false;ids.add(k);return true});
  if(u.length>1)r={h:u.map(x=>`<p class="ai-q">${esc(x[0])}؟</p>`+x[1].h).join(""),chips:u[u.length-1][1].chips,topic:u.map(x=>x[1].topic).join("+"),facet:u[0][1].facet};else if(u.length)r=u[0][1]}
 r=r||one(q);
 if(M.sup&&!r.chips)r.chips=GEN.slice(0,3);
 return r.wait||Promise.resolve(r)}
const mask=q=>dig(q).replace(/[a-zA-Z]?\d[\d\s-]{7,}\d/g,"•••").slice(0,300);
return{reply,one,hi,mask,GEN,M,search,norm,amounts}};
