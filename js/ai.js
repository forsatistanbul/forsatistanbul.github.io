/* Forsat Istanbul assistant engine (runs in the browser, no outside AI service).
   Knowledge comes from js/ai-data.js (built from tools/ai/*.txt). Loaded on first use by app.js. */
window.FIAI_MAKE=C=>{"use strict";
const A=window.FIAI,{esc,P,money,R,SET}=C;const OFF=()=>(C.offices?C.offices():[]).map(([t,a])=>`<p><b>${esc(t)}:</b> ${esc(a)}</p>`).join("");/* support messages carry the visitor's own spelling */let WAQ=["",""];const wa=s=>C.wa(WAQ[0]&&WAQ[0]!==WAQ[1]?String(s).split(WAQ[0]).join(WAQ[1]):s);
const YEAR=new Date().getFullYear();
const NUM26={card:"۹۶۴ لیر",res:"۸۰ دلار",visa:"۹٬۳۷۶ لیر",imei:"۵۴٬۲۵۸ لیر",wp:"۱۲٬۵۷۴ لیر",gss:"۷٬۹۲۷ لیر",rent:"تا ۵۸٬۰۰۰ لیر در سال"};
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
"تموم":"پایان","تمام":"پایان","انقضا":"پایان","انقضای":"پایان","منقضی":"پایان","اتمام":"پایان","آپارتمانم":"آپارتمان","سگم":"سگ","گربم":"گربه","ماشین":"خودرو","ماشینم":"خودرو","اتومبیل":"خودرو","موبایل":"گوشی","یونی":"دانشگاه","یونیورسیتی":"دانشگاه","هزینهها":"هزینه","مخارج":"هزینه","خرج":"هزینه","پدرم":"والدین","مادرم":"والدین","پدر":"والدین","مادر":"والدین","والد":"والدین","خواهرم":"خواهر","برادرم":"برادر","آدرس":"نشانی","آدرسم":"نشانی","ادرس":"نشانی","ویزای":"ویزا","visa":"ویزا","وکیلم":"وکیل","استانبولی":"استانبول","istanbul":"استانبول","turkey":"ترکیه","کارفرمام":"کارفرما","رییسم":"کارفرما","دانشجوی":"دانشجو","دانشجویی":"دانشجو","کولیک":"کیملیک","کولیکم":"کیملیک","کیملیکم":"کیملیک","هوای":"هوا","بلیت":"بلیط","کمک":"کمک","عوض":"تغییر","تعویض":"تغییر","عوضش":"تغییر","جابجایی":"انتقال","نیومده":"نرسیده","نیامده":"نرسیده","نرسید":"نرسیده","گرون":"گران","ارزون":"ارزان","طلاقم":"طلاق","متراژ":"متراژ","اومرانیه":"عمرانیه","امرانیه":"عمرانیه","umraniye":"عمرانیه","ائیوپ":"ایوب","ایوپ":"ایوب","اییوپ":"ایوب","eyup":"ایوب","گازی":"غازی","کاغیتهانه":"کاغذخانه","kagithane":"کاغذخانه","سارییر":"ساری‌یر","ساریر":"ساری‌یر","باغجیلار":"باغجی‌لار","سانجاکتپه":"سانجاک‌تپه"};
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
/* ---------- spelling: joined words («توکی هستی»), stretched letters, split words, near-misses, Finglish and Persian typed on an English keyboard.
   Only words the assistant does not know are touched. ---------- */
const CHATW=`سلام درود بخیر صبح شب روز عصر وقت خوبی خوبید خوبین چطوری چطورید حالت حالتون چه خبر ممنون مرسی تشکر سپاس خداحافظ خدافظ فعلا بای باشه اوکی حله اره بله نه نخیر هیچی بیخیال ولش تو شما من ما ایشون کی چی کیه کیست کیو چیه چیست هستی هستید هستین هستم هستیم هست نیست نیستی بودی
اسم اسمت اسمتون نام معرفی خودت خودتو خودتون ربات رباتی ادم ادمی انسان انسانی واقعی هوش مصنوعی ساخته سازنده ساختت طرف مال کدوم شرکت شرکتی شرکتتون سایت سایتتون تیم تیمتون خدمات خدماتی چیکار میکنی میکنید میکنه میکنین کارایی کارهایی کار بلدی بلدید بلد میدونی میدونید میتونی میتونید میتونم میتونیم درد میخوری
حرف حرفت حرفای میزنم میزنی صحبت میکنم چت گپ الان دارم داری دارید دارین داره دارن سوال سوالی سوالم سوالت بپرسم پرسیدم داشتم میشه نمیشه کمک کمکم راهنما راهنمایی راهنماییم شروع کنم کنیم کن کنید کنه بده بدید بدین بگو بگید بگین جواب جوابم نمیدی نمیدید میدی میدید انلاین کسی چرا نمیدونم نمیدانم نفهمیدم نمیفهمم متوجه نشدم شدم یعنی ساده کوتاه خلاصه بیشتر کامل دقیق توضیح ادامه مطمینی مطمین واقعا جدی راست درست اشتباه غلط منبع منبعت منظورم منظورت نبود نظر نظرت نظرتون بهترین بهتر بهتره کدومه پیشنهاد میخوام میخواهم میخوایم میخواد نمیخوام
گرون گرونه گران ارزون ارزونه پول پولم پولمو بودجه بودجم ندارم کمه کم میترسم نگرانم ناراحتم خسته حالم خوب نیستم مهاجرت برم بریم بیام بمونم زندگی زندگیم خونه خونم خانه ملک اپارتمان ویلا بخرم بخریم بگیرم بگیریم بفروشم اجاره خرید فروش قیمت قیمتش قیمتا چند چنده چقدر چقدره چجوری چطور چگونه کجا کجاست کجایی کیلو اقامت پاسپورت ویزا گلدن مدارک مدارکش هزینه هزینش مالیات سند وام قسط قسطی نقد وکیل وکیلی مشاور کارشناس پشتیبانی واتساپ شماره تماس زنگ یورو دلار تومن تومان هزار میلیون متر متری خوابه خواب پروژه پروژهها پروژتون واحد محله شهر دریا ساحل مترو فرودگاه مدرسه دانشگاه بچه بچم همسر همسرم زنم شوهرم پدر مادر خانواده خانوادم سگ گربه ماشین بیمه بانک حساب ایران ایرانی ایرانیا ترکیه استانبول انتالیا ازمیر انکارا آلانیا کیملیک لیر یونان اروپا شنگن
از به در با برای واسه که را رو تا هم یا اگه اگر ولی اما پس بعد قبل خیلی فقط همین همون این اون یه یک هر همه دیگه لطفا ببخشید شرمنده عزیزم امروز فردا دیروز حالا هنوز باید لازم لازمه لازمش نیاز چقد چقدم سرمایه گذاری عاشقتم دوست افرین عالی جالبه خنگی احمق چرت مزخرف نگو رایگان رایگانه پولی پولیه فارسی انگلیسی هتل بلیط پرواز تور گردش هوا حقوق درامد تفریح دیدنی چندمه جاییه کشوریه شهریه خسته نباشید نباشی بودجم جوابمو زندگی هزینه خوبم مرسی نامزدم مجردم شماره شمارتون ادرستون تلفنتون دستت درد نکنه مچکرم متشکرم متشکر امید دیدار اصلا اینجوری اونجوری چیزی بدونم بدونیم اونجا اینجا میتونن بیان میان بیاد امن امنه خطرناک خطرناکه سرده گرمه هواش غذا غذاش خوشمزه زیاده تضمین تمدید تمدیدش رد قسطیه سود سودش تضمینی ارزش سخته راحته اسونه خوبن ساختت ساختتون یوروتورک کپیتال`.split(/\s+/).map(norm).filter(w=>w.length>1);
const TWO=new Set("تو کی چی با از به در یه که من ما هر چه را رو تا هم یا نه".split(" "));
const DICT=new Set([...VOC.keys(),...STOP,...Object.keys(SYN),...CHATW]),CW=new Set(CHATW),na=w=>w.replace(/آ/g,"ا");
A.T.forEach(t=>rawTok(t.k+" "+t.t).forEach(w=>DICT.add(w)));[...DICT].forEach(w=>DICT.add(na(w)));
/* ordinary Persian words that look like two joined words or a slip of another word; they stay as typed (chosen with the word list of the hazm library) */
const GUARD=new Set("آتشبار آتشخانه آذرماه آزادراه آزادشده آزادمرد آزادکرده آسمان آمنه اثاثیه استحمام استعفانامه اسفندماه اسقاط اصلاحیه الآن الوان انکار ایجادشده ایجادکننده ایکس بااهمیت بابا باتجربه باحجاب بازبینی بازخواست بازخورد بازدم بالاسری باکره بدبین بدیل بردار برمیاد برگرفت برگزاری بزرگراه بنیادگذار بهادار بهره بهنود تاوان توسری تولیدشده تولیدمثل تولیدکننده ثبات ثریا جاهد جرعه جوانمرد حاجب خاطی خبررسان خبرگزاری خردادماه خواهرخوانده خودآموز خودسری خودفروخته خوشاب خوشامد خوشحال خوشنود خوشوقت خوناب دافع دخترخوانده درزمینه درمانگاه درگوشی درگیر دریاچه دزدگیر دفاعیه دقایق دکاندار دیرهنگام راضی روبات رودستی روزولت روسری روسفید روسیاه روشنگری ریزبینی زودهنگام زیربنا زیرزمین زیرشاخه زیرمجموعه زیرگروه سایه سفیدکننده سنددار سوارکار سوخته سپاسگزاری سیاح شغال شهرسازی شهریورماه صراط عاید عملا غافلگیرکننده فتاح فرزندخوانده قاضی قاطر قاچاقچی لوازم مانی ماهیگیر مایوس مجرد مجزا مربیگری مرغابی مرغداری مسافرخانه مسافرکشی معنادار مندرج منعقد منفصل مهدیه مهذب موازنه موعد ناظم نامعلوم ناگه نقلیه نمازخانه نگارگری نگاهداشت هراسان هرروزه همفکر هواشناس هواکش پایدار پدرخوانده پرسشنامه پنجشنبه پیشاور پیشرفت پیشرفته پیشگیرانه چایخانه چشمداشت چشمگیر چندهمسری چهارشنبه کارآمد کاردستی کارنامه کالابرگ کالسکه کتابخانه کتابدار کتابچه کلاه کمینگاه کهولت کیفرخواست کیلوولت گشتاور گویش یادبود یادشده یادنامه یادکرد اتشبار اتشخانه اران ارین ازادراه ازادشده ازادکرده ازرده اسان اشنایی الما امال ابلاغیه اثاث اثربخش اثربخشی اثرگذار اثرگذاری اجراکننده اخطاریه ارزن ارسی اروپایی ازجمله ازهر استاندار استراحت استقرار اصیل اطلاعیه اظهارنظر اعلامیه اعلی افتتاحیه امضاکننده املایی امیدبخش انباردار اولیا اگرچه ایرنا بابیت باتری باثبات باخبر بادنما بادیه بارانداز باربرداری باردار بارنامه بارگذاری بارگیری بازارچه بازخرید بازدارنده بازداری بازداشتن بازدیدکننده بازشده بازماندن بازمانده بازنده بازیافته باسابقه باصرفه باغدار باغچه بالادست بامداد بانمک بانه بانکداری بانی باهدف بخشاینده بخشدار بخشداری بخشش بخشنامه بدلی بدهکار بدوی برادر برهمن برهنه برهه بریتانیا بزرگداشت بزرگمهر بعید بلندبالا بلندپایه بلندپرواز بلوچی بنادر بناشده بنداندازی بندانگشت بندباز بندکشی بهاره بهبود بهبودیافته بهتان بهداد بهدار بهداشت بهروز بهسازی بهشهر بهمن بهنام تاییدیه تابه تاتو تاجر تارا تاریخچه تازیانه تحصیلدار ترحیم ترکمن ترکه تصویربردار تصویربرداری تصویرسازی تعمیرکار تعهدنامه توامان توافقنامه توبره توبه توخالی توربین توهم توکار توکیو تکلف تکیه تیرانداز تیربار تیرباران تیرخورده تیرماه تیرچه تیمم تیمچه ثلاث جالب جانباز جداجدا جداکننده جدیدالورود جلوبندی جلودار جلوگیری جناب جنگلداری جوابیه حامل حضار حیات خاسته خاصه خاطرنشان خامنه خبردار خبرساز خبرنامه خبرنگار خبرگزاری خجسته خدمتکار خرابکار خرابکاری خراج خشکبار خطابه خطرافرین خطرساز خلاص خواه خوداموز خودبین خودخواسته خوددار خوددرمانی خودروساز خودروسازی خودساخته خودنویس خودکشی دادنامه دارایی داربست داروساز داروسازی داروین دارچین دانشنامه دایر دایره دراوردن دراز درازمدت دربار دربست دربسته دربند دردار دررسیدن دررو درستکار درمانده درهم درکه دریادار دستاورد دستبند دستمال دستگیرشده دفتردار دفترچه دلاور دلدار دماسنج دنیاداری دورافتاده دوربین دورخیز دوردست دورنگار دوستاره دوستدار دیروقت دیرکرد دینا دیوارنویس دیگچه رویا راحله رادار رازیانه راستا راسته رافایل راهدار راهرو راهکار رایانه رباط رمزدار رمزگذار رمزگذاری رهاسازی رهاشده رهنما روباز روبنا روبند روبه روراست روزبه روزنه رومن رونما رویداد رویه رویکرد زندگینامه زننده زنگنه زودبازده زیرانداز زیردریایی زیردست زیرساخت زیرسازی سالخورده سالروز سالنامه سایز سبزواری سجاده سرایت سربازخانه سردخانه سفارتخانه سفرنامه سفرکرده سندباد سندسازی سودبخش سومالی سپاسگزاری شخیص شمار شهرری شهرکرد شهیر صادرکننده صالح صدابردار صدابرداری صداسنج صداگذاری صفرا صندوقخانه صندوقچه ضمان طبعی طرفدار طلافروش ظاهرسازی عاقلی عالیه عزیز عصمت عضوگیری عملکرد غیردولتی غیرقانونی غیرمستقیم غیرممکن فاعل فرضیه فشارسنج فضایی فوتسال قالب قبرستان قرارگرفته قرارگیری قضاییه قضایی مابعد مابین مادربزرگ مافوق ماقبل مالیه ماما مانند مانور ماهایا ماهر ماهرو ماهنامه ماهیچه مایل مایه متروکه مدرس مدیرمسیول مردادماه مستتر مسدودکننده مسرت مسری ملاک ممالک منابع مناره منبت منبعث منتشرشده منحرف منطبق منظور منظوم منعکس منفرد منقطع منقلب منقول مهرداد مهرسازی مهرشهر مهرماه مهریه موجز موجه میداندار میدانداری میسر میلیونر نابود ناراحت ناصب نامحدود نامدار نامشخص نامشروع نامنظم نبوت نخجیر نسوان نظارت نظامنامه نظرباز نظریه نقدنامه نماسازی نمایه نمود ننوشته نهایی نورباران نوربالا نورسنج نگارخانه نگران نیروبخش نیمرو نیمروز نیمسال نیمچه هامون هتلدار هرساله هرچقدر هرچند هرچه هماره همتا همدرد همدست همدیگر همسال همشهری همنام همنوع همهمه همچنین همچون همکار همگون هوادار هواداری هواگیری هومن واردشده واردکردن واردکننده وامدار ولیعصر پاستور پاسخنامه پاسدار پاسداشت پاسکال پایبند پایمال پدربزرگ پرهیزکار پرهیزکرده پروا پروتون پستچی پسربچه پشتکار پولدار پیداشده پیشخدمت پیشرو پیشروی پیشکار چاپخانه چرنده چهارباغ چهارخانه چهارراه چهارزانو چهارمحال چینه کارامد کاراموز کاراییب کارافتاده کاردار کاردانش کارساز کارکرد کارکرده کاریابی کرات کمال کمینه کهنه کهکیلویه کوته کومه کوهه کوهپایه کیاست کیلومتر کیلوگرم کینه گاری گازدار گذرا گردون گردونه گرمابخش گرمابه گرماگرم گروه گونه یارا یارو یاقوت تونم تونه تونن تونید مرسین الانیا ماهه ساله روزه راهه خورند منمن مینی مروسی مندی کاله تاکسی وزارتخانه صاحبخانه پدرشوهر مادرشوهر برادرزن دانشجویه پرسید امیر اسوه خوندم بخونم ببره کالاماتا بیتکوین تنهایی راهنمای بالایی غذایی شهرهایی پیشگیری بورسیه چهارنفره برگزاری بریان بنیاد بنیان بیانیه بیداد بینا دیار ربانی زاده سبزینه سرزده سروده مجرم مکرم مینا هلال بهترند".split(" "));
const PARTW=new Set("ام ات اش ای ها های هام هاش مون تون شون ان ید یم ین اند ایم اید تان شان تر ترین تری ند نه یه".split(" "));
const isW=w=>w.length>2?DICT.has(w)&&!PARTW.has(w):TWO.has(w);
const suffixed=w=>{let x=w.replace(/(تان|شان|تری|ترین|ترند|یی|یان|ند|ه|ست)$/,"");if(x!==w&&x.length>2&&(DICT.has(x)||GUARD.has(x)))return true;x=w;for(let i=0;i<2;i++){const y=strip1(x);if(y===x||y.length<3)return false;if(DICT.has(y)||GUARD.has(y))return true;x=y}return false};
/* best way to cut a joined word into two or three known words */
function cut(w,d){let b=null,bs=0;for(let i=2;i<=w.length-2;i++){const a=w.slice(0,i),r=w.slice(i);if(!isW(a))continue;let t=null;if(isW(r))t=[r];else if(d&&r.length>4)t=cut(r,d-1);if(!t)continue;const p=[a,...t],s=p.reduce((x,y)=>x+(CW.has(y)?2:0)+(TWO.has(y)?-.5:0)+Math.min(y.length,6)/6,0)/p.length-p.length*.3;if(s>bs||!b){bs=s;b=p}}return b}
const PH=[[/[صث]/g,"س"],[/[ذضظ]/g,"ز"],[/ط/g,"ت"],[/غ/g,"ق"],[/ح/g,"ه"],[/خوا/g,"خا"],[/ع/g,"ا"]],fold=w=>PH.reduce((x,[a,b])=>x.replace(a,b),na(w));
const FOLD=new Map();[...STR.keys(),...CHATW].forEach(w=>{if(w.length>3){const f=fold(w);if(!FOLD.has(f))FOLD.set(f,w)}});
const DOTS=new Set("کگ گک بپ پب جچ چج زژ ژز سش شس تن نت یب بی".split(" "));/* letters that differ by a dot or a stroke */
/* one letter missing, extra or two swapped, for short words the search does not repair itself */
function slip(w){if(FOLD.has(fold(w)))return FOLD.get(fold(w));if(w.length<4)return null;let b=null,bs=-1;const sw=[];for(let i=1;i<w.length-1;i++)sw.push(w.slice(0,i)+w[i+1]+w[i]+w.slice(i+2));
 for(const s of sw)if(CW.has(s)||STR.has(s))return s;
 if(w.length>4)for(const v of CW)if(v.length===w.length){let d=0,ok=0;for(let i=0;i<v.length&&d<2;i++)if(v[i]!==w[i]){d++;ok=DOTS.has(v[i]+w[i])}if(d===1&&ok)return v}
 for(const v of CW)if(v.length>3&&v[0]===w[0]&&v.length!==w.length&&lev(v,w)===1){const s=(STR.get(v)||0)+v.length/10+(v.length>w.length?.5:0);if(s>bs){bs=s;b=v}}return b}
function fixW(w){w=w.replace(/گزاری$/,"گذاری");if(/^(وزا|ویضا|ویزه)$/.test(w))return"ویزا";if(w==="چن")return"چند";if(w==="سرمایهگذاری")return"سرمایه گذاری";if(w.length<4||/\d|[a-z]/.test(w)||DICT.has(w)||GUARD.has(w))return w;
 const q1=w.replace(/(.)\1+/g,"$1"),q2=w.replace(/(.)\1{2,}/g,"$1");if(q1!==w){const q3=w.replace(/(.)\1{2,}/g,"$1$1");if(q3!==w&&CW.has(q3))return q3;if(q2!==w){if(DICT.has(q1))return q1;w=q2}else if(CW.has(q1)&&!/(تت|شش|مم)$/.test(w))return q1}
 if(suffixed(w))return w;const c=cut(w,1);if(c)return c.join(" ");
 if(known(w)!==null)return w;return slip(w)||w}
/* Finglish. WEAK words are also English, so they never decide alone. */
const FNG={};`بخیر=bekheir,bekhair,bkheir|وقت=vaght,vaqt|روز=rooz|شب=shab|سلام=salam,slm,salaam,salm|خوبی=khobi,khoobi,khubi,xobi|خوبید=khobid,khoobid,khobin|چطوری=chetori,chetory,chtori|چه خبر=chekhabar,khabar|تو=to,too|کی=ki,key|کیه=kie,kiye|هستی=hasti,hsti|هستید=hastid,hastin|هست=hast,hastesh|نیست=nist|شما=shoma,shma|من=man,mn|اسمت=esmet,esmt|اسم=esm|چیه=chie,chiye,chieh,chye|چی=chi|چه=che|چرا=chera|چند=chand,chan|قانون=ghanun,ghanoon,qanun|عوض=avaz|شده=shode,shodeh|بچه هامو=bachehamo|بچم=bacham|بیارم=biaram,biyaram|زنم=zanam|مدارک=madarek|زندگی=zendegi,zendegy|کار=kar|ساعت=saat,saaat|پرواز=parvaz|پروازه=parvaze|شمارهتون=shomaretoon|شماره=shomare,shomareh|بدید=bedid,bedin|چنده=chande,chandeh|چقدر=cheghadr,cheqadr,chghd,cheghad,chqd,cheghadre|چطور=chetor|چجوری=chejoori,chejori,chejuri,chjori|کجا=koja|کجاست=kojast|کجایی=kojai,kojaei|میخوام=mikham,mikhaam,mikhm,mikhaham|میخواستم=mikhastam|میتونم=mitonam,mitoonam,mitunam|میشه=mishe,misheh,mishe|دارم=daram|دارید=darid,darin|داری=dari|بگیرم=begiram,bgiram|بخرم=bekharam,bkharam|خرید=kharid,xarid|خونه=khone,khoone,khune,khooneh,xone|خانه=khane,khaneh|ملک=melk|اقامت=eghamat,aghamat,eqamat,eghamt,egamat|یونان=yunan,yoonan,younan,yonan,greece|ترکیه=torkiye,turkiye,torkie,turkey|آتن=aten,athen,athens|استانبول=estanbol,istanbul|ویزا=viza,visa|گلدن=golden,goldan|پاسپورت=pasport,passport,pasaport|شهروندی=shahrvandi|مدارک=madarek|هزینه=hazine,hazineh|زندگی=zendegi,zndgi|اجاره=ejare,ejareh|مهاجرت=mohajerat|بچه=bache|بچم=bacham|همسر=hamsar|خانواده=khanevade,khanevadeh|کار=kar|دانشگاه=daneshgah|شروع=shoro,shoroo|از=az|با=ba|به=be,beh|در=dar|برای=baraye,baray|رو=ro|یه=ye,yeh|یا=ya|سوال=soal,soaal|جواب=javab,jvb|بده=bede,bdeh,bedeh|کمک=komak|کمکم=komakam|کن=kon|کنید=konid,konin|کنم=konam|بگو=begoo,bego,begu|گرون=geron,geroon,gerun|گرونه=gerone,geroone|ارزون=arzoon,arzon|ارزان=arzan|ربات=robat|رباتی=robati|آدمی=adami|خودتو=khodeto|معرفی=moarefi|وکیل=vakil|مشاور=moshaver|مشاوره=moshavere|پروژه=proje,poroje,project|قسطی=ghesti,qesti|قیمت=gheymat,qeymat,gheimat,qeimat|حرف=harf|بزنم=bezanam|راهنمایی=rahnamayi,rahnamaei,rahnamai|هزار=hezar|میلیون=milyon,melyon,million|یورو=yoro,yuro,euro,uro|دلار=dolar,dollar|تومن=toman,tomen|متر=metr|خوابه=khabe,khabeh|دریا=darya|برم=beram|بیام=biam|لازم=lazem|لازمه=lazeme|الان=alan|پول=pool,pul,pol|بودجه=boodje,budje,bodje|مالیات=maliat,maliyat|سند=sanad|بیمه=bime,bimeh|مدرسه=madrese,madreseh|ممنون=mamnoon,mamnon|مرسی=mersi,merc,merci|خداحافظ=khodahafez,khodafez|آره=are,areh|بله=bale,baleh|نه=na|باشه=bashe,basheh|لطفا=lotfan|خیلی=kheyli,kheili,kheyly|خوبه=khobe,khoobe|نمیدونم=nemidonam,nemidoonam|چیکار=chikar|میکنی=mikoni|بلدی=baladi|هوش مصنوعی=ai,hosh|شرایط=sharayet,sharayt`.split("|").forEach(x=>{const[f,l]=x.split("=");l.split(",").forEach(e=>FNG[e]=f)});
const WEAK=new Set("to too man be are na ye ya dar key visa golden euro million passport project athens greece turkey istanbul pol ba ki che kar dollar ai pool chan hast".split(" "));
const KEYS={};[..."qwertyuiop[]asdfghjkl;'zxcvbnm,`\\"].forEach((k,i)=>KEYS[k]=[..."ضصثقفغعهخحجچشسیبلاتنمکگظطزرذدئوپپ"][i]);
/* a Persian message written with Latin letters -> Persian, or null when it is not one */
function latin(q){const s=String(q).toLowerCase().trim();if(!/[a-z]/.test(s))return null;const pure=!/[\u0600-\u06ff]/.test(s);
 const w=s.split(/[^a-z']+/).filter(Boolean),hit=w.filter(x=>FNG[x]),strong=hit.some(x=>!WEAK.has(x));
 if(strong&&hit.length>=w.length*.6||w.length===2&&s.replace(/[?!. ]+$/,"")==="to ki")return s.replace(/[a-z']+/g,x=>FNG[x]||x).replace(/\?/g,"؟");
 const k=s.replace(/[?؟!. ]+$/,"").split(/\s+/).map(x=>[...x].map(c=>KEYS[c]||c).join(""));
 return pure&&k.join("").length>3&&k[0].length>1&&k.every(x=>DICT.has(norm(x)))&&k.some(x=>x.length>3)?k.join(" "):null}
/* the message as it should have been typed; digits, codes and punctuation stay as they are */
function fix(q){q=latin(q)||String(q);let r=q.replace(/[\u0621-\u064a\u0670-\u06d3\u064b-\u065f]+/g,(w,i)=>{const n=norm(w);if(!n||n.includes(" ")||q[i-1]==="\u200c"||q[i+w.length]==="\u200c")return w;const f=fixW(n);return f===n?w:f});
 r=r.replace(/(^|\s)(ده|بیست|سی|چهل|پنجاه|شصت|هفتاد|هشتاد|نود) (?=(میلیارد|میلیون|هزار)(\s|$))/g,(m,a,b)=>a+{"ده":10,"بیست":20,"سی":30,"چهل":40,"پنجاه":50,"شصت":60,"هفتاد":70,"هشتاد":80,"نود":90}[b]+" ").replace(/(نیم|نصف) (میلیون|ملیون)(?=\s|$)/g,"500 هزار").replace(/(میلیارد|ملیارد)(?=\s*(دارم|داریم|پول|بودجه|چی|$))/,"$1 تومان").replace(/^(بودجم|بودجه ام|بودجمون) (?=[\d۰-۹])/,"بودجه ");
 /* a word broken in two: «خو بی», «راهنما ییم» */
 return r.replace(/([\u0621-\u06d3]+) ([\u0621-\u06d3]+)(?![\u0621-\u06d3\u200c])/g,(m,a,b)=>{const x=norm(a),y=norm(b);return(!DICT.has(x)&&!suffixed(x)||!DICT.has(y)&&!suffixed(y)&&y!=="و")&&CW.has(x+y)?x+y:m})}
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
["duration",/(چقدر|چه مدت|چند (روز|هفته|ماه|وقت)) ?\S* ?(طول|زمان می|میکشه)|چقدر زمان|طول میکشه|^(مدت|زمان|مدت زمان)(ش| اش)?( چقدر\S*| چنده)?$|کی (اماده|آماده|حاضر|جواب) ?(میشه|میاد|میدن)?/],["docs",/چه (مدارک|مدرک)\S*|مدارک\S*( لازم\S*| میخواد| میخوان| نیاز\S*)?/],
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
const M={t:null,f:null,sub:null,seen:{},code:null,budget:0,phone:"",sup:0};
const para=s=>`<p>${s}</p>`;
const supBtns=q=>`<div class="ai-act"><a class="b1" href="${wa("سلام، "+(q?"سؤالم این است: "+q:"برای مشاوره پیام می‌دهم."))}" target="_blank" rel="noopener">واتساپ پشتیبانی</a></div>`;
const srcLine=d=>{const s=A.src[d]||A.src[par(d)];return s?`<small class="ai-src">منبع رسمی: <a href="${s[1]}" target="_blank" rel="noopener">${s[0]}</a> · بررسی‌شده در ${A.checked}</small>`:""};
const NEXT={IK:["docs","cost","duration","deadline"],DE:["docs","costsplit","mistake","lawyer"],CZ:["cost","docs","duration","famsep","deadline"],WO:["docs","wcost","duration","wrej"],AP:["deadline","docs","findlaw","alt"],SV:["docs","fee","online","abroad"]};
const NQ={docs:"چه مدارکی لازم است؟",cost:"هزینه‌اش چقدر است؟",wcost:"هزینه‌اش با کیست؟",fee:"هزینه دارد؟",costsplit:"هزینه‌های جانبی‌اش چیست؟",duration:"چقدر طول می‌کشد؟",deadline:"تا کی مهلت دارم؟",mistake:"رایج‌ترین اشتباه چیست؟",lawyer:"کی وکیل لازم است؟",famsep:"برای همسر و بچه‌ها چی؟",wrej:"اگر رد شود چه کنم؟",findlaw:"چطور وکیل پیدا کنم؟",alt:"راه دیگری هم هست؟",online:"آنلاین می‌شود؟",abroad:"از ایران چه کاری می‌شود کرد؟"};
const NQK={};Object.keys(NQ).forEach(k=>NQK[norm(NQ[k])]=k);
const GEN=["با ۴۰۰ هزار دلار پاسپورت می‌گیرم؟","کدام محله برای خرید بهتر است؟","هزینهٔ زندگی در استانبول","صحبت با پشتیبانی"];
/* Follow-up buttons name their subject («هزینهٔ پاسپورت چقدر است؟»), so a button pressed later still means the same thing. */
const SNAME=t=>t.d==="citz"?"پاسپورت":t.d==="prop"?"اقامت ملکی":t.d==="work"?"مجوز کار":t.d==="deal"||t.d==="cost"||t.t==="مراحل خرید خانه"?"خرید خانه":"";
const NQS={docs:n=>`مدارک ${n} چیست؟`,cost:n=>`هزینهٔ ${n} چقدر است؟`,costsplit:n=>`هزینهٔ ${n} چقدر است؟`,duration:n=>`${n} چقدر طول می‌کشد؟`,deadline:n=>`مهلت‌های ${n} چیست؟`,mistake:n=>`اشتباه رایج در ${n} چیست؟`,famsep:n=>`${n} برای همسر و فرزند`,lawyer:n=>`برای ${n} کی وکیل لازم است؟`,wcost:n=>`هزینهٔ ${n} با کیست؟`};
const CHIP=new Map();
function chipsFor(t,f){const p=par(t.d),nm=SNAME(t);let c=(NEXT[p]||[]).filter(k=>k!==f&&k!==M.pf).slice(0,3).map(k=>{if(!nm||!NQS[k])return NQ[k];const x=NQS[k](nm);CHIP.set(norm(x),{t,k:k==="costsplit"?"cost":k});return x});
 const m=t.i.match(/^(\d+)-(\d)$/);if(m&&t.d!=="co"){const s=A.T.find(x=>x.i===m[1]+"-"+(m[2]%5+1));if(s)c.push(s.t)}
 if(t.d==="gen"||t.d==="co"||!c.length)c=GEN.filter(x=>!x.includes("پشتیبانی")||t.d!=="co");return c}

/* ---------- subject of the conversation ----------
   M.sub is what the visitor is talking about: cz = passport by property, ik = residence, buy = buying a home.
   It only moves when the visitor names another subject, so «هزینه‌اش؟» or «برای بچم چی؟» in a passport talk stays about the passport. */
const PASSDOC=/(پاسپورتم|پاسپورت (ایران\S*|فعلی|قبلی|قدیم\S*|جدید|بچم)|اعتبار|انقضا|منقضی|تموم|گم( |$)|گم شد|دزد|سرقت|تعویض|عوض|بدون پاسپورت|عکس پاسپورت|شماره پاسپورت|کپی)/;
const named=n=>{const c=/(شهروندی|تابعیت|سیتیزن|citizenship)/.test(n)||/(پاسپورت|گذرنامه|passport)/.test(n)&&!PASSDOC.test(n),i=/(اقامت|کیملیک|کملیک|ایکامت|ikamet)/.test(n)&&!/اقامت سرمایه/.test(n);return c&&i?"both":c?"cz":i?"ik":null};
const RT={cz:"شهروندی با خرید ملک",ik:"اقامت ترکیه",buy:"مراحل خرید خانه",work:"کار در ترکیه"},root=k=>byTitle(RT[k]);
const subT=t=>t.d==="citz"?"cz":t.d==="citg"?"cg":par(t.d)==="IK"?"ik":par(t.d)==="DE"?"buy":t.d==="gen"?(/(پاسپورت|شهروندی|سربازی|E-2|ارزیابی کمتر)/.test(t.t)?"cz":t.t===RT.buy||t.t==="هزینه‌های جانبی خرید"?"buy":/اقامت/.test(t.t)?"ik":null):t.d==="co"?null:t.d;
/* topic that a short follow-up belongs to */
const anchor=()=>{const t=M.t;if(!t)return null;if(t.d==="gen"||t.d==="co"){const k=subT(t)||(t.d==="co"?M.sub:null);if(RT[k]&&t!==root(k))return root(k)}return t};
const LOCK=new Set(["prop","minor","fam","app","track","card","money","trans","photo","name","chg","fee","renew","track"]);
const tag=t=>`<p class="ai-tp">دربارهٔ: ${t.d==="citz"&&!/^27-/.test(t.i)?"پاسپورت ترکیه با خرید ملک":esc(t.t)}</p>`;

/* ---------- cost: the whole picture first, with the same numbers as the site's calculator ---------- */
const usd0=v=>grp(Math.round(v/100)*100)+" دلار";
function side(p,val){const c=SET.costs||{},tl=v=>R.try?v/R.try:0,o=(val?+c.val||1500:0)+(+c.notary||700)+(tl(+c.fund||0)||650)+(tl(+c.dask||0)||50);return{tapu:p*.04,oth:o,all:p*1.04+o}}
const PERS=()=>`<ul class="ai-l"><li>عوارض اقامت ایرانی‌ها برای ۱۲ ماه: حدود ۸۰ دلار</li><li>کارت اقامت: ${NUM26.card}</li><li>ویزای تک‌ورود، فقط بار اول و برای کسی که بدون ویزا آمده: ${NUM26.visa}</li><li>بیمهٔ درمان، ترجمه و نوتر: بسته به سن و مدارک</li></ul>`;
const costBtns=t=>`<div class="ai-act"><a class="b2" href="#calc">ماشین‌حساب هزینه</a><a class="b1" href="${wa("سلام، برآورد دقیق هزینهٔ "+t+" را می‌خواهم.")}" target="_blank" rel="noopener">برآورد دقیق در واتساپ</a></div>`;
function costCard(t){const d=t.d,y=YEAR>2026?" (تعرفهٔ ۲۰۲۶؛ امسال بالاتر است)":" (تعرفهٔ ۲۰۲۶)";
 if(d==="citz"&&/^27-/.test(t.i))return para(t.i==="27-3"?"هزینهٔ اصلی این مسیر، حقوق و بیمهٔ دست‌کم ۵۰ کارمند است و عدد ثابتی ندارد.":"اصل هزینه، سرمایهٔ دست‌کم <b>۵۰۰ هزار دلار</b> است که باید ۳ سال نگه دارید.")+para("ترجمه و تأیید مدارک، وکیل، اقامت سرمایه‌گذار و پاسپورت هر نفر هم جداست. مسیر ملک از ۴۰۰ هزار دلار شروع می‌شود.")+costBtns("پاسپورت با سرمایه‌گذاری");
 const own=M.budget||0;
 if(d==="citz"){const p=Math.max(4e5,own),c=side(p,1);return para("هزینهٔ پاسپورت، اول از همه خود ملک است: دست‌کم <b>۴۰۰ هزار دلار</b>. "+(p>4e5?"با بودجهٔ شما:":"کمترین حالت:"))+`<ul class="ai-l"><li>قیمت ملک: ${usd0(p)}</li><li>عوارض سند (تاپو) ۴٪: ${usd0(c.tapu)}</li><li>ارزیابی، ترجمه، ثبت و بیمهٔ زلزله: حدود ${usd0(c.oth)}</li><li><b>جمع تقریبی: ${usd0(c.all)}</b></li></ul>`+para("کمیسیون مشاور املاک، وکیل و هزینهٔ دولتی اقامت و پاسپورت هر نفر جداست. برای همین حدود ۶ تا ۸٪ بالاتر از قیمت ملک کنار بگذارید.")+costBtns("پاسپورت")}
 if(d==="prop"){const p=own>=2e5&&own<4e5?own:2e5,c=side(p,1);return para("هزینهٔ اقامت ملکی دو بخش دارد.")+para("<b>۱) خرید ملک، دست‌کم ۲۰۰ هزار دلار:</b>")+`<ul class="ai-l"><li>قیمت ملک: ${usd0(p)}</li><li>عوارض سند (تاپو) ۴٪: ${usd0(c.tapu)}</li><li>ارزیابی، ترجمه، ثبت و بیمهٔ زلزله: حدود ${usd0(c.oth)}</li><li><b>جمع تقریبی: ${usd0(c.all)}</b>، بدون کمیسیون و وکیل</li></ul>`+para("<b>۲) خود اقامت، برای هر نفر"+y+":</b>")+PERS()+para("اگر اقامتتان با ملک نیست (مثلاً تحصیل)، بخش اول را ندارید و عوارض هم فرق می‌کند.")+costBtns("اقامت ملکی")}
 if(d==="val")return para("قیمت گزارش را شرکت ارزیاب می‌گوید و به متراژ و نوع ملک بستگی دارد. در ماشین‌حساب سایت، تقریبی "+usd0((SET.costs||{}).val||1500)+" حساب شده است.");
 if(["deal","cost","pay"].includes(d)&&!/^29-[2-5]$/.test(t.i)||t.t===RT.buy||t.t==="هزینه‌های جانبی خرید"){const p=own>=3e4?own:4e5,c=side(p,1);return para(`به‌جز قیمت ملک، این‌ها را هم حساب کنید. نمونه برای ملک ${usd0(p)}:`)+`<ul class="ai-l"><li>عوارض سند (تاپو) ۴٪: ${usd0(c.tapu)}</li><li>ارزیابی، ترجمه، ثبت و بیمهٔ زلزله: حدود ${usd0(c.oth)}</li><li><b>جمع با قیمت ملک: ${usd0(c.all)}</b></li></ul>`+para("کمیسیون (سقف قانونی خریدار ۲٪ به‌اضافهٔ مالیات) و وکیل جداست. روی هم حدود ۶ تا ۸٪ کنار بگذارید.")+costBtns("خرید ملک")}
 return null}

/* ---------- family, for the subject in hand ---------- */
const FAMR=/(همسر|شوهر|خانمم|خانومم|(^| )زن(م|ت)?( |$)|بچه|بچم|بچت|فرزند|پسر|دختر|خانواده|خانوادم|پدر|مادر|والدین|مامان|بابا)/;
function famAns(k,n){const par2=/(پدر|مادر|والدین|مامان|بابا)/.test(n)&&!/(بچه|بچم|فرزند|پسر|دختر)/.test(n),m=n.match(/(\d{1,2}) ?سال/),g=m?+m[1]:0,kid=/(بچه|بچم|فرزند|پسر|دختر)/.test(n),sp=/(همسر|شوهر|خانمم|خانومم|زن)/.test(n),big=g>=18||/(بالای|بزرگ ?تر از) (18|هجده)|بزرگسال/.test(n),docs=/(مدارک|مدرک)/.test(n),t=root(k);let h;
 if(k==="cz"){
  if(par2)h=para("پدر و مادر در پروندهٔ پاسپورت شما نیستند. اگر پاسپورت می‌خواهند، باید خودشان ملکی از ۴۰۰ هزار دلار بخرند.");
  else if(kid&&big)h=para(`فرزند ${g?fa(g)+" ساله":"بالای ۱۸ سال"} همراه پروندهٔ پاسپورت شما نیست، مگر وابستگی‌اش (مثلاً به‌خاطر بیماری) رسمی ثابت شود. راه خودش: ملک جدا، تحصیل یا کار.`);
  else h=para((kid&&!sp?"فرزند زیر ۱۸ سال":sp&&!kid?"همسر قانونی شما":"همسر و فرزندان زیر ۱۸ سال")+(kid&&!sp||sp&&!kid?" در همان پروندهٔ شما پاسپورت ترکیه می‌گیرد":" در همان پروندهٔ شما پاسپورت ترکیه می‌گیرند")+" و خرید ملک جدا لازم نیست.")
   +para(docs||1?"مدارک: پاسپورت، "+(kid||!sp?"شناسنامه":"")+(sp&&kid||!sp&&!kid?" و سند ازدواج":sp?"سند ازدواج":"")+" با ترجمه و تأیید رسمی."+(kid||!sp?" اگر والد دیگر در پرونده نیست، رضایت او یا حکم حضانت هم لازم است.":""):"")
   +(kid||!sp?para(g>=15&&g<18?`با ${fa(g)} سال، زمان مهم است؛ پرونده باید پیش از ۱۸ سالگی ثبت شود.`:"فرزند بالای ۱۸ سال مسیر جدا دارد."):"")}
 else{
  if(par2)h=para("پدر و مادر با ملک شما اقامت نمی‌گیرند. راه معمول: خرید ملک به نام خودشان یا اقامت کوتاه‌مدت جدا.");
  else if(kid&&big)h=para("فرزند بالای ۱۸ سال با ملک شما اقامت نمی‌گیرد. راه خودش: تحصیل، ملک به نام خودش یا کار.");
  else h=para("اقامت "+(kid&&!sp?"فرزند زیر ۱۸ سال":sp&&!kid?"همسر":"همسر و فرزندان زیر ۱۸ سال")+" ممکن است، ولی با سند شما خودکار نیست. دو راه معمول:")+`<ul class="ai-l"><li>در همان سند سهم داشته باشند.</li><li>اقامت خانوادگی بگیرند؛ شرطش درآمد، بیمه، خانهٔ مناسب و معمولاً یک سال سابقهٔ اقامت شماست.</li></ul>`+para("رویهٔ استان‌ها فرق دارد؛ پیش از خرید از مشاور بپرسید. در مسیر پاسپورت (ملک ۴۰۰ هزار دلاری)، همسر و فرزندان زیر ۱۸ سال همراه شما هستند.")}
 M.t=t;M.pf=M.f;M.f="famsep";return{h:(k==="cz"?tag(t):`<p class="ai-tp">دربارهٔ: اقامت ترکیه</p>`)+h+srcLine(k==="cz"?"citz":"prop"),chips:chipsFor(t,"famsep"),topic:t.i,facet:"famsep"}}

/* ---------- short messages that only make sense inside the conversation ---------- */
const WHICH=f=>{CH.pend=f;return{h:para("دربارهٔ کدام کار می‌پرسید؟ جوابش برای هر کدام فرق دارد."),chips:[RT.cz,RT.ik,RT.buy,RT.work]}};
const SW=/^(?:(?:خب|حالا|اوکی|نه|ولی|پس|و) )*(برگردیم (?:به|سر)|برگرد به|بریم سراغ|درباره|راجع به|در مورد|منظورم|برای|واسه)? ?(پاسپورت|شهروندی|تابعیت|اقامت ملکی|اقامت|کیملیک|خرید خانه|خرید خونه|خرید ملک|مجوز کار)(?: ترکیه)?(?: (?:با|از راه) (?:خرید )?(?:ملک|خانه|خونه))?((?: (?:بود|چی|چیه|چطور|چی میشه|رو میگم|رو گفتم|منظورمه|میخوام|هست|است|نه اقامت|نه پاسپورت))*)$/;
const BARE=[["cost",/^(?:(?:خب|پس|حالا|کلا|جمعا|روی هم|تقریبا) )*(چقدر|چقد|چقدره|چنده|چند|چند دلار|قیمتش|پولش|خرجش|هزینش|هزینه|هزینهاش|چقدر پول|چقد پول|چه قدر|چه قدر پول|کلا چقدر)(?: (?:میشه|میخواد|لازمه|لازم دارم|باید بدم|درمیاد|در میاد|آب میخوره|است|هست|چقدر|چقدره|چنده|دقیقا|کلا|جمعا|تقریبا|روی هم))*$/],
 ["duration",/^(?:(?:خب|پس|حالا) )*(چند وقت|چند وقته|چند وقتش|چند ماه|چند ماهه|چند روز|چند روزه|چقدر زمان|چقدر طول|زمانش|مدتش|کی|چه مدت)(?: (?:میشه|میکشه|طول|میخواد|میبره|میدن|میگیرم|آماده میشه|چقدره|است|دقیقا))*$/],
 ["deadline",/^(?:(?:خب|پس|حالا) )*(مهلت|مهلتش|مهلتم|آخرین مهلت|آخرین مهلتش|تا کی|تا چه وقت|تا چند وقت|فرصتش)(?: (?:تا|کی|کیه|چیه|چقدر|چقدره|چنده|مهلت|وقت|فرصت|دارم|داریم|داره|دارد|هست|است))*$/],
 ["docs",/^(?:(?:خب|پس|حالا) )*(مدارک|مدرک|مدارکش|مدارکم|مدارک لازم|چه مدارکی|چه مدرکی|چی لازمه|چی باید بیارم|چی لازم دارم)(?: (?:چیه|چی|چیا|میخواد|لازمه|چی میخواد|چی لازمه|بگو|لازم دارم|باید بیارم))*$/],
 ["start",/^(?:(?:خب|پس|حالا) )*(از کجا شروع کنم|چجوری شروع کنم|چطور شروع کنم|مراحلش|مراحلش چیه|چیکار کنم|چیکار باید بکنم|قدم اول|قدم اول چیه|چجوری اقدام کنم|چطور اقدام کنم)$/],
 ["main",/^(?:(?:خب|پس|حالا) )*(شرایطش|شرایط|شرایطش چیه|شرایط چیه|شرطش چیه|شرطاش چیه|چجوریه|چطوریه)$/]];
const SUBW=new Set(["پاسپورت","شهروندی","اقامت","کیملیک","ترکیه","گرفتن","کارت"]);
function ctx(q,n){const ch=CHIP.get(n);
 if(ch){if(ch.k==="famsep")return famAns(ch.t.d==="citz"?"cz":"ik","");return compose(ch.t,ch.k,q)}
 if(byTitle(q.trim()))return null;
 let m=n.match(SW);
 if(m&&(m[1]||m[3]||CH.use)&&!(m[1]&&/^(برای|واسه)$/.test(m[1])&&CH.wiz)){const w=m[2],k=/^(پاسپورت|شهروندی|تابعیت)$/.test(w)?"cz":/^(اقامت|کیملیک)/.test(w)?"ik":/^خرید/.test(w)?"buy":"work",keep=M.f&&!/برگرد|بریم|میخوام/.test(n)&&(/(چی|چطور|بود|میگم|گفتم|منظور|نه اقامت|نه پاسپورت)/.test(n)||m[1]&&/^(برای|واسه)$/.test(m[1]))&&!/(چیه)$/.test(n);
  const f=CH.use||(keep?M.f:null);CH.use=null;if(f==="famsep"&&(k==="cz"||k==="ik"))return famAns(k,"");return compose(root(k),f,q)}
 for(const[f,x]of BARE)if(x.test(n)){const t=anchor();if(!t||t.d==="gen"&&t!==root("buy"))return f==="main"&&!t?null:!t||M.t.d==="gen"&&!M.sub?(f==="cost"&&!t||f==="docs"&&!t||t?WHICH(f):f==="duration"?WHICH(f):null):compose(RT[M.sub]?root(M.sub):t,f==="main"?null:f,q);return compose(t,f==="main"?null:f,q)}
 const nm=named(n),D=detect(n),len=n.split(" ").length;
 if(D.tpl)return null;
 /* relatives in a passport or residence talk */
 const k=nm==="cz"||nm==="ik"?nm:nm?null:M.sub==="cz"||M.sub==="ik"?M.sub:null;
 if(k&&FAMR.test(n)&&len<=(nm?8:10)&&!/(مدرسه|مهد|دانشگاه|تحصیل|سرباز|دنیا|نوزاد|باردار|حامله|طلاق|حضانت|ازدواج|بیمه|کار (کنه|کند|میکنه)|فوت|مرد( |$)|دانشجو|شاغل|مجوز|دوم|سابق|به نام|به اسم|اسم|حساب|سند|هزینه|چقدر|خرج|زندگی|ترک( |$)|تمدید|بدون|ناپدری|خوانده)/.test(n))return famAns(k,n);
 if(k&&FAMR.test(n)&&len<=8&&/(هزینه|چقدر|خرج)/.test(n)&&!/(مدرسه|زندگی|دانشگاه|بیمه|طول|دلار|هزار)/.test(n)){const x=compose(root(k),"cost",q);x.h+=para(k==="cz"?"برای همسر و فرزندان زیر ۱۸ سال ملک جدا لازم نیست؛ فقط ترجمهٔ مدارک و هزینهٔ دولتی اقامت و پاسپورت هر نفر اضافه می‌شود.":"هزینهٔ بخش دوم برای هر عضو خانواده جداست.");return x}
 /* relatives in a buying talk: passport and residence differ, so ask */
 if(!nm&&M.sub==="buy"&&FAMR.test(n)&&len<=6&&!/(مدرسه|مهد|دانشگاه|تحصیل|سرباز|نوزاد|باردار|طلاق|حضانت|ازدواج|بیمه|کار |فوت|دانشجو|مجوز|نام|اسم|حساب|سند|هزینه|چقدر|خرج|زندگی|مدارک|خرید|بخر)/.test(n))return WHICH("famsep");
 /* «هزینهٔ پاسپورت چقدره», «مدارک اقامت»: subject and side are both named */
 if((nm==="cz"||nm==="ik")&&D.f&&D.f!=="passport"&&len<=7&&!/(رد|وکیل|سرمایه|بدون|خانوادگی|دانشجو|تحصیل|کار|ازدواج|توریست|گردشگری|بلندمدت|بلند مدت|تمدید|المثنی|گم)/.test(n)){const o=qtok(D.rest);if(!o.unk.length&&o.o.every(w=>SUBW.has(w))){const t=M.t&&nm==="ik"&&par(M.t.d)==="IK"?M.t:root(nm);return compose(t,D.f,q)}}
 return null}

/* ---------- answer for a topic ---------- */
function compose(t,f,q){if(!f&&CH.use&&t.d!=="co"){f=CH.use;CH.use=null}
 const nq=norm(q||""),ex=named(nq),side1=!f&&M.sub==="cz"&&!ex&&LOCK.has(t.d)&&nq!==norm(t.t),again=M.t===t;
 /* a residence detail inside a passport talk is answered and named, but the talk stays on the passport */
 if(side1)return{h:`<p class="ai-tp">این بخش دربارهٔ اقامت است، نه پروندهٔ پاسپورت</p>`+para(fill(t.a))+srcLine(t.d),chips:chipsFor(M.t&&M.t.d==="citz"?M.t:root("cz"),null),topic:t.i,facet:null};
 if(again&&f&&t.d==="gen"){const k=subT(t);if(RT[k]&&root(k)!==t)return compose(root(k),f,q);if(f!=="cost"||!costCard(t))return WHICH(f)}
 M.t=t;M.pf=M.f;M.f=f;
 if(t.d==="co"){M.sup++;const x=f&&A.F.CO[f];const pick=x&&!(f==="price"&&/^98-/.test(t.i));return{h:para(pick?x:t.a)+(pick&&!["start","iran","farsi","chat","whoin"].includes(f)?"":"")+supBtns(q),chips:chipsFor(t,f),topic:t.i,facet:f}}
 if(f==="cost"&&t.d!=="co"){const c=costCard(t);if(c)return{h:tag(t)+c+(t.d==="gen"?"":srcLine(t.d)),chips:chipsFor(t,f),topic:t.i,facet:f}}
 if(t.d==="gen")f=null;const ft=f&&facet(t.d,f),p=par(t.d),urgent=t.u||f==="urgent"||p==="AP";let h="";
 if(urgent&&f!=="urgent"&&!M.seen.u){h+=`<p class="ai-urg">⏱ ${t.d==="over"?"هر روز تأخیر، کار را سخت‌تر می‌کند. همین امروز با خط ۱۵۷ (فارسی هم دارد) یا وکیل مهاجرت صحبت کنید.":t.d==="prot"||t.d==="fam"?"اگر در خطر هستید، اول با ۱۱۲ تماس بگیرید. برای پرونده هم با وکیل یا خط ۱۵۷ (فارسی هم دارد) صحبت کنید.":"این موضوع مهلت دارد. تاریخ ابلاغ را همین حالا یادداشت کنید و اول با وکیل مهاجرت یا خط ۱۵۷ (فارسی هم دارد) صحبت کنید."}</p>`;M.seen.u=1}
 else if(!urgent)M.seen.u=0;
 if(ft&&again)h+=tag(t);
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
 m=n.match(/(\d{1,2}) سال/);if(m&&/(پسر|دختر|بچه|بچم|فرزند)/.test(n)&&/(پاسپورت|شهروندی|تابعیت|اقامت|با من|همراه)/.test(n)){const g=+m[1];M.t=byId("26-2");return{h:para(g>=18?`فرزند ${fa(g)} ساله همراه پروندهٔ پدر و مادر حساب نمی‌شود (سقف، زیر ۱۸ سال است). راه‌های خودش: تحصیل، خرید ملک جدا یا کار.`:g>=16?`تا وقتی زیر ۱۸ سال است همراه شما می‌آید، ولی با ${fa(g)} سال، زمان مهم است. پروندهٔ پاسپورت معمولاً چند ماه تا حدود یک سال طول می‌کشد؛ زودتر سند و مدارکش را کامل کنید و پیش از خرید با وکیل روشن کنید سن در چه تاریخی حساب می‌شود.`:`بله، فرزند ${fa(g)} ساله (زیر ۱۸ سال) در پروندهٔ پاسپورت همراه پدر یا مادر است. برای اقامت، شرط‌های جدا دارد. شناسنامهٔ ترجمه و تأییدشده و رضایت والد دیگر لازم می‌شود.`)+srcLine("citz"),chips:[NQ.docs,"دانشگاه","زمان گرفتن پاسپورت"],topic:"calc"}}
 const big=mon.map(a=>[toUsd(a),a.c]).filter(v=>v[0]>=2e4||v[0]>200&&v[1]&&v[1]!=="usd").map(v=>v[0])[0]||0;
 if(big&&(/(خانه|خونه|ملک|آپارتمان|واحد).{0,40}(اقامت|پاسپورت|شهروندی)/.test(n)&&!/(ارزیابی|رهن|سپرده|سهم|شریک|مشترک)/.test(n)||/(بودجه|پول|سرمایه|پس انداز|دارم|داریم)/.test(n)&&!/(سپرده|بیعانه|جریمه|حقوق|درآمد|اجاره|شرکت|سند\S* )/.test(n)||/(با|واسه|برای) .{0,30}(چی|چه|کجا|میشه|میتونم|پاسپورت|شهروندی|اقامت)/.test(n)&&!/(سپرده|سند زد|ارزیابی|شرکت|اوراق|صندوق|۱۵۰|سرمایه گذاری)/.test(n))){M.budget=big;
  M.t=big>=4e5?byTitle("شهروندی با خرید ملک"):byTitle("اقامت ترکیه");const L=P.filter(p=>p.min&&p.min<=big*1.02);const nonusd=mon[0].c&&mon[0].c!=="usd";
  return{h:para((nonusd?`${grp(mon[0].v)} ${CN[mon[0].c]} حدود ${grp(big)} دلار است. `:"")+status(big))+(L.length?para("پروژه‌های سایت در این بودجه:")+`<ul class="ai-l">${L.slice(0,4).map(row).join("")}</ul>`:para("پروژهٔ فعلی سایت در این بودجه نیست؛ پشتیبانی می‌تواند گزینه‌های دیگر را بگوید."))+para("یادتان باشد حدود ۶ تا ۸٪ هم برای هزینه‌های جانبی لازم است."),chips:["برای زندگی می‌خواهم؛ کدام محله؟","برای اجاره می‌خواهم؛ بازده چقدر است؟","هزینه‌های جانبی خرید"],topic:"budget"}}
 return null}

/* ---------- small talk, safety, company ---------- */
const hi=()=>`سلام${C.name?" \u2068"+esc(C.name)+"\u2069":""}! من دستیار فرصت استانبول هستم، دستیار خودکار سایت. هر سؤالی دربارهٔ ترکیه دارید بپرسید: اقامت، پاسپورت، خرید خانه، کار، تحصیل، هزینه‌ها یا زندگی در شهرها.`;
function talk(q,n){
 if(/^(سلام|درود|hi|hello|salam|merhaba|وقت بخیر|روز بخیر|شب بخیر|صبح بخیر|عصر بخیر)( .{0,12})?$/.test(n)&&n.split(" ").length<4)return{h:para(hi()),chips:GEN};
 if(/^(خیلی )?(ممنون|مرسی|تشکر|دستت درد|دمت گرم|سپاس|عالی بود|thanks|thank)/.test(n)&&n.length<40)return{h:para("خواهش می‌کنم. اگر سؤال دیگری داشتید همین‌جا بنویسید."),chips:GEN};
 if(/^(خداحافظ|خدافظ|بای|bye|فعلا)( .{0,10})?$/.test(n))return{h:para("به سلامت. هر وقت سؤالی بود، من همین‌جا هستم.")};
 if(/^((خوبی|چطوری|حالت چطوره|چه خبر|ممنون|عزیزم) ?)+$/.test(n))return{h:para("خوبم، ممنون! دربارهٔ ترکیه چه چیزی می‌خواهید بدانید؟"),chips:GEN};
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
 if(/(دفتر|نمایندگی|شعبه|آدرس شما|ادرس شما|ساعت کار)/.test(n)&&!/(مهاجرت|پست|ثبت|بانک|نفوس|تاپو|مالیات)/.test(n)){M.sup++;return{h:OFF()+para("ساعت کار: "+esc(SET.hours||"")+". قرار حضوری را پیش از آمدن با پشتیبانی هماهنگ کنید.")+supBtns(q),chips:GEN.slice(0,3)}}
 if(/از سازنده|بدون واسطه/.test(n)&&/(مستقیم|خودم|واسطه)/.test(n)){M.sup++;return{h:para("خرید مستقیم هم قانونی است. در آن حالت بررسی سند، مقایسهٔ واحدها، ترجمه و پیگیری اقامت یا پاسپورت با خودتان است. اگر دو پیشنهاد دارید، قیمت، شرایط پرداخت و مدارک هر دو را کتبی کنار هم بگذارید؛ پشتیبانی توضیح می‌دهد برای هر پروژه چه کارهایی انجام می‌شود.")+supBtns(q),chips:GEN.slice(0,3)}}
 if(/(بیام|از نزدیک|حضوری) ببین/.test(n)&&M.code)return compose(byId("97-1"),null,q);
 let f=null;for(const[k,r]of TPL){const m=n.match(r);if(m&&A.F.CO[k]&&k!=="start"){f=k;break}}
 const s=search(n,t=>t.d==="co"),b=s.list[0];
 if(b&&b.s>5)return compose(b.d.t,f,q);
 M.sup++;M.t=byId("100-1");return{h:para("این موضوع مربوط به خود شرکت است و جواب دقیقش را پشتیبانی می‌دهد. یک پیام کوتاه بفرستید؛ اگر کد پروژه یا شمارهٔ پرونده دارید، همان را هم بنویسید.")+supBtns(q),chips:GEN.slice(0,3)}}

/* ---------- conversation: who am I, everyday talk, reactions to the last answer, guided start ---------- */
const CH={say:"",wiz:null,ask:null};/* say: last question that was answered, wiz: guided start, ask: open yes/no question */
const pick=a=>a[(CH.n=(CH.n||0)+1)%a.length];
const START=["برای پاسپورت ترکیه","برای اقامت ترکیه","برای سرمایه‌گذاری","برای زندگی با خانواده"];
const WHO="من «دستیار فرصت استانبول» هستم؛ دستیار خودکار سایت، از طرف تیم فرصت استانبول. انسان نیستم، ولی دربارهٔ اقامت، پاسپورت، خرید خانه، کار، تحصیل و زندگی در ترکیه راهنمایی‌تان می‌کنم.";
const ABOUT="فرصت استانبول یک تیم فارسی‌زبان در استانبول است که در خرید ملک، شهروندی و اقامت ترکیه کمک می‌کند: از پیدا کردن گزینه و بازدید حضوری یا تصویری تا سند، پروندهٔ اقامت یا پاسپورت و کارهای بعد از تحویل.";
const HELP=`<p>این کارها از من برمی‌آید:</p><ul class="ai-l"><li>توضیح راه‌های اقامت و پاسپورت، مدارک، هزینه و زمان</li><li>سنجیدن بودجهٔ شما با قانون و پروژه‌های سایت</li><li>مقایسهٔ پروژه‌ها و محله‌ها</li><li>تبدیل ارز، درصد و شمردن روزهای مجاز</li><li>جواب سؤال‌های زندگی، کار و تحصیل در ترکیه</li></ul>`;
const WB=["تا ۲۰۰ هزار دلار","۲۰۰ تا ۴۰۰ هزار دلار","بالای ۴۰۰ هزار دلار","هنوز نمی‌دانم"];
const wizard=(lead)=>{CH.wiz={s:1};return{h:para((lead||"")+"برای اینکه دقیق راهنمایی کنم، اول بگویید ترکیه را برای چه می‌خواهید؟"),chips:START}};
const goalOf=n=>/(پاسپورت|شهروندی|تابعیت)/.test(n)?"cz":/(سرمایه|سود|اجاره دادن|درامد|درآمد)/.test(n)?"inv":/(اقامت|کیملیک)/.test(n)?"ik":/(زندگی|خانواده|سکونت|بچه|مهاجرت)/.test(n)?"live":/(کار|شغل)( |$)/.test(n)?"work":/(تحصیل|دانشگاه|درس)/.test(n)?"study":null;
function wizStep(q,n){const w=CH.wiz;if(!w)return null;
 if(w.s===1){const short=n.split(" ").length<=6&&!/(چقدر|چند|چطور|چرا|چیه|کجا|کی |ایا|میشه|میتونم|مدارک)/.test(n),g=short&&goalOf(n);if(!g){CH.wiz=null;return null}
  if(g==="work"||g==="study"){CH.wiz=null;return compose(byTitle(g==="work"?"کار در ترکیه":"دانشگاه"),null,q)}
  CH.wiz={s:2,g};return{h:para("خوب است. حدود بودجه‌تان چقدر است؟ عدد تقریبی هم کافی است."),chips:WB}}
 const am=amounts(n).filter(a=>a.c||a.mul),g=w.g;CH.wiz=null;let b=0;
 if(/نمی ?(دانم|دونم)|مطمین نیستم/.test(n)){M.t=byTitle(g==="cz"?"شهروندی با خرید ملک":"اقامت ترکیه");
  return{h:para("اشکالی ندارد. این دو عدد را داشته باشید: اقامت با ملک از <b>۲۰۰ هزار دلار</b> و پاسپورت با ملک از <b>۴۰۰ هزار دلار</b>؛ حدود ۶ تا ۸٪ هم هزینهٔ جانبی.")+para("هر وقت بودجه روشن شد بنویسید تا گزینه‌ها را نشان بدهم."),chips:["اقامت ترکیه","شهروندی با خرید ملک","هزینه‌های جانبی خرید"]}}
 if(!am.length)return null;const v=am.map(toUsd).filter(Boolean);b=Math.max(...v);if(!(b>0))return null;
 const over=/(بالای|بیشتر|به بالا)/.test(n),range=v.length>1||/^تا /.test(n);M.budget=b;const L=P.filter(p=>p.min&&(over||p.min<=b*1.02));
 const nm={cz:"پاسپورت",ik:"اقامت",inv:"سرمایه‌گذاری",live:"زندگی"}[g];let s;
 if(g==="cz")s=b>4e5||b===4e5&&!range?"برای پاسپورت از راه ملک، بودجهٔ شما به حد ۴۰۰ هزار دلار می‌رسد. مهم این است که ارزش واحد در ارزیابی رسمی و پرداخت بانکی هم به همین عدد برسد.":over?"از ۴۰۰ هزار دلار به بالا، راه پاسپورت با ملک باز است.":"پاسپورت با ملک دست‌کم ۴۰۰ هزار دلار می‌خواهد. با این بودجه می‌شود "+(b>=2e5?"اول با ملک ۲۰۰ هزار دلاری اقامت گرفت؛ ولی آن ملک خودبه‌خود به پاسپورت نمی‌رسد.":"مسیرهای بدون ملک مثل تحصیل یا کار را بررسی کرد.");
 else if(g==="ik")s=b>=2e5?"برای اقامت ملکی، ارزش ملک باید دست‌کم ۲۰۰ هزار دلار باشد. همسر و فرزندان زیر ۱۸ سال هم می‌توانند اقدام کنند، ولی شرط‌های خودشان را دارند.":"اقامت با ملک دست‌کم ۲۰۰ هزار دلار می‌خواهد. با کمتر از آن، راه‌هایی مثل تحصیل یا کار با مجوز را ببینید.";
 else if(g==="inv")s="برای درآمد اجاره، واحد کوچک نزدیک مترو معمولاً راحت‌تر اجاره می‌رود؛ برای حفظ ارزش، محلهٔ مرکزی و کمیاب بهتر است. سود را هیچ‌کس نمی‌تواند تضمین کند.";
 else s=(b>=2e5?"با این بودجه اقامت ملکی خانواده هم ممکن است. ":"با این بودجه اجاره کردن در شروع، عاقلانه‌تر از خرید عجولانه است. ")+"برای خانواده، نزدیکی به مدرسه، مترو و ساختمان بعد از ۲۰۱۸ را اول نگاه کنید.";
 M.t=byTitle(g==="cz"?"شهروندی با خرید ملک":g==="inv"?"بازده اجاره در استانبول":g==="live"?"انتخاب محله در استانبول":"اقامت ترکیه");
 return{h:para(s)+(L.length?para(over?"پروژه‌های سایت با شروع قیمت بالای این مبلغ:":"پروژه‌های سایت که به بودجه‌تان می‌خورد:")+`<ul class="ai-l">${L.slice(0,4).map(row).join("")}</ul>`:para("پروژهٔ فعلی سایت در این بودجه نیست، ولی مشاور گزینه‌های خارج از سایت را هم می‌شناسد."))+supBtns("هدفم "+nm+" است و بودجه‌ام: "+q),chips:g==="inv"?["بازده اجاره در استانبول","مالیات اجاره چقدر است؟","هزینه‌های جانبی خرید"]:["چه مدارکی لازم است؟","چقدر طول می‌کشد؟","هزینه‌های جانبی خرید"],topic:"wizard"}}
const firstS=h=>{const s=h.replace(/<[^>]*>/g," ").replace(/\s+/g," ").trim().match(/^.{25,}?[.؛](?= |$)/);return s?s[0].replace(/؛$/,"."):h};
/* about the last answer: simpler, shorter, more, are you sure, that was wrong */
function react(q,n){const L=M.t,has=!!L&&CH.last;
 if(/^((خیلی )?(ممنون|مرسی) )?(نفهمیدم|متوجه (نشدم|نمیشم)|نمیفهمم|گیج شدم|یعنی چی|یعنی چه|منظورت چیه|منظورتون چیه|واضح نبود|خلاصه( بگو\S*| کن\S*)?|خلاصش\S*( بگو| چیه)?|(ساده|کوتاه|راحت|واضح) ?تر( بگو\S*| توضیح بده\S*)?|ساده بگو\S*|کوتاه بگو\S*)$/.test(n)){
  if(!has)return{h:para("کدام قسمت را روشن‌تر بگویم؟ موضوع را بنویسید تا کوتاه و ساده جواب بدهم."),chips:GEN};
  return{h:para("کوتاهش این است:")+para("<b>"+esc(L.t)+":</b> "+firstS(fill(L.a)))+para("اگر جایی هنوز روشن نیست، همان قسمت را بپرسید."),chips:chipsFor(L,M.f),topic:L.i}}
 if(/^((یه (کم|ذره)|یکم) )?((بیشتر|کامل تر|کاملتر|دقیق تر|دقیقتر)( توضیح\S*( بده\S*| بدید| بدین)?| بگو\S*)?|توضیح( بیشتر)?( بده\S*| بدید)|ادامه( بده\S*)?|دیگه چی|خب بعدش|بعدش چی|همین)$/.test(n)){
  if(!has)return{h:para("دربارهٔ چه موضوعی بیشتر بگویم؟"),chips:GEN};
  const ks=(NEXT[par(L.d)]||[]).filter(k=>k!==M.f&&!(CH.told||[]).includes(L.i+k)).slice(0,2),x=ks.map(k=>[k,facet(L.d,k)]).filter(y=>y[1]);
  if(x.length&&L.d!=="gen"&&L.d!=="co"){CH.told=(CH.told||[]).concat(x.map(y=>L.i+y[0]));return{h:para("دربارهٔ «"+esc(L.t)+"» این‌ها هم مهم است:")+x.map(y=>`<p class="ai-core"><b>${NQ[y[0]]}</b> ${fill(y[1])}</p>`).join("")+srcLine(L.d),chips:chipsFor(L,x[0][0]),topic:L.i}}
  const near=search(L.t).list.map(y=>y.d.t).filter(t=>t!==L&&t.d!=="co").slice(0,3).map(t=>t.t);
  return{h:para("دربارهٔ «"+esc(L.t)+"» اصل مطلب همان بود. این موضوع‌های نزدیک هم به کارتان می‌آید، یا بگویید کدام بخش را دقیق‌تر بگویم."),chips:near.length?near:GEN,topic:L.i}}
 if(/^((واقعا|جدی|حتما|تو|الان) )?(مطمینی|مطمین هستی\S*|مطمینید|راست میگی\S*|درست میگی\S*|جدی میگی\S*|واقعا|جدی|درسته|راسته)$/.test(n)||/^(از کجا (میدونی|میگی|معلوم)\S*|منبعت\S*|منبع(ت|تون|ش)? (چیه|کجاست)|منبعتون\S*( چیه)?|(اطلاعات|حرف|جواب)\S* (درست|دقیق|معتبر|به ?روز|قابل اعتماد)\S*)$/.test(n)){
  const s=has&&srcLine(L.d);return{h:para("قانون‌ها، مهلت‌ها و مبلغ‌های رسمی را از سایت‌های دولتی ترکیه گرفته‌ام و آخرین بار در "+A.checked+" بررسی شده‌اند. این‌ها عوض می‌شوند؛ پیش از پرداخت یا امضا، همان مورد را با وکیل یا مشاور چک کنید.")+(s||""),chips:has?chipsFor(L,M.f):GEN}}
 if(/^(نه )?((این|جوابت?|حرفت|جوابتون)\S* )?(اشتباه|غلط)\S*( گفتی\S*| میگی\S*| بود| است| جواب دادی)?$|^(جواب (درست|بهتر|منو) بده|جوابم(و)? ندادی|جواب (من|سوالم) این نبود|ربطی نداشت|چه ربطی داشت|بی ?ربط( بود)?|منظورم این نبود|اینو نپرسیدم|نه منظورم این نبود)$/.test(n)){
  const o=CH.say?search(CH.say).list.map(y=>y.d.t).filter(t=>t!==L&&t.d!=="co").slice(0,3).map(t=>t.t):[];
  return{h:para("ببخشید که جواب به دردتان نخورد. "+(o.length?"منظورتان یکی از این‌ها بود؟ اگر نه، سؤال را با چند کلمهٔ بیشتر بنویسید.":"سؤال را با چند کلمهٔ بیشتر بنویسید؛ مثلاً نوع اقامت، شهر یا بودجه."))+(o.length?"":supBtns(CH.say)),chips:o.length?o.concat("صحبت با پشتیبانی"):GEN,miss:1}}
 if(/^((اره|بله|باشه|اوکی|اوکیه|ok|okay|خب|خوبه|حله|چشم|اها|اهان|هوم|فهمیدم|متوجه شدم|عالیه|عالی|چه خوب|چه جالب|جالبه|درسته|گرفتم|که اینطور|اوهوم|اره بگو|بله بگو) ?){1,3}$/.test(n)){
  if(/بگو$/.test(n)&&has)return react(q,"بیشتر توضیح بده");
  return{h:para(has?"خوب است. دربارهٔ «"+esc(L.t)+"» اگر چیز دیگری لازم دارید، یکی از سؤال‌های پایین را بزنید یا خودتان بنویسید.":"خوب است. هر سؤالی دارید بنویسید؛ اگر نمی‌دانید از کجا شروع کنید، با هم قدم‌به‌قدم پیش می‌رویم."),chips:has?chipsFor(L,M.f):["از کجا شروع کنم؟",...GEN.slice(0,3)]}}
 if(/^(نه|نخیر|نمیخوام|نه (ممنون|مرسی)|هیچی|هیچی ممنون|فعلا نه|بیخیال|بعدا( میگم| میپرسم)?|(باید )?فکر (میکنم|کنم)\S*( .{0,18})?)$/.test(n))return{h:para("باشه. هر وقت خواستید همین‌جا بنویسید؛ عجله‌ای نیست."),chips:GEN};
 return null}
const evalMath=s=>{const t=s.match(/\d+(?:\.\d+)?|[-+*/()]/g);if(!t)return null;let i=0;const e=()=>{let v=m();while(t[i]==="+"||t[i]==="-"){const o=t[i++],w=m();v=o==="+"?v+w:v-w}return v},m=()=>{let v=f();while(t[i]==="*"||t[i]==="/"){const o=t[i++],w=f();v=o==="*"?v*w:v/w}return v},f=()=>{if(t[i]==="("){i++;const v=e();i++;return v}if(t[i]==="-"){i++;return-f()}return parseFloat(t[i++])};const v=e();return i>=t.length&&isFinite(v)?v:null};
const num=v=>fa((Math.round(v*100)/100).toLocaleString("en-US")).replace(/,/g,"٬").replace(".","٫");
function sums(q,n){
 const raw=dig(q).replace(/[×xX]/g,"*").replace(/÷/g,"/").replace(/(\d)[,٬](?=\d{3})/g,"$1").replace(/[=؟?]|چند\S* ?(می ?شود|می ?شه|است)?|مساوی/g,"").replace(/ضربدر|ضرب در/g,"*").replace(/تقسیم بر/g,"/").replace(/به ?علاوه|بعلاوه/g,"+").replace(/منهای/g,"-").trim();
 if(/^[\d\s.+*/()-]+$/.test(raw)&&/\d\s*[-+*/]\s*\(?\d/.test(raw)&&!/^\d[\d\s-]{7,}$/.test(raw)&&!/^\d{2,4}[-/]\d{1,2}[-/]\d{1,4}$/.test(raw)&&!/^\d\s?\+\s?1$/.test(raw)){const v=evalMath(raw);if(v!==null)return{h:para("می‌شود <b>"+num(v)+"</b>."),chips:GEN}}
 const m=n.match(/^(\d+(?:\.\d+)?) ?(?:درصد|%|٪) ?(?:از )?(.+?)(?: (?:چقدر|چند)\S*.*| میشه.*)?$/);if(m){const a=amounts(m[2])[0];if(a&&a.v&&a.at===0){const v=a.v*m[1]/100;return{h:para(num(+m[1])+"٪ از "+num(a.v)+" "+(a.c?CN[a.c]:"")+" می‌شود <b>"+num(v)+(a.c?" "+CN[a.c]:"")+"</b>."),chips:GEN}}}
 if(/^(امروز (چندمه|چند شنبه\S*|چه روزی\S*|چه تاریخی\S*)|(الان )?(چه روزیه|چندمه)|تاریخ امروز\S*( چیه| چنده)?|چند شنبه است)$/.test(n)){const d=new Date(),o={timeZone:"Europe/Istanbul",day:"numeric",month:"long",year:"numeric"};return{h:para("امروز <b>"+new Intl.DateTimeFormat("fa-IR",{timeZone:"Europe/Istanbul",weekday:"long"}).format(d)+"، "+new Intl.DateTimeFormat("fa-IR-u-ca-persian",{...o,year:undefined}).format(d)+"</b> است؛ به میلادی "+new Intl.DateTimeFormat("fa-IR-u-ca-gregory",o).format(d)+"."),chips:GEN}}
 return null}
/* [pattern, answer]. The patterns cover the whole message, so real questions about Turkey never land here. */
const YOU="(تو|شما|ایشون|این)";
/* cheapest projects, and projects whose texts mention a feature */
const plist=L=>`<ul class="ai-l">${L.slice(0,4).map(p=>`<li>${link(p)} · ${esc(p.area)}${p.min?" · از "+money(p.min):""}</li>`).join("")}</ul>`;
const low=()=>({h:para("پروژه‌های سایت، از کمترین قیمت شروع:")+plist(P.filter(p=>p.min).sort((a,b)=>a.min-b.min)),chips:GEN});
const FEAT=[[/(دریا|بسفر)/,/(دریا|بسفر)/,"دید یا نزدیکی به بسفر و دریا"],[/مترو/,/مترو/,"نزدیکی به مترو"],[/استخر/,/استخر/,"استخر"],[/ویلا/,/ویلا/,"ویلا"],[/پنت/,/پنت/,"پنت‌هاوس"],[/دوبلکس/,/دوبلکس/,"دوبلکس"]];
function feat(n){if(/اماده/.test(n)||/نوساز/.test(n)){const L=P.filter(p=>/نوساز/.test(n)||p.stage!=="build");return L.length?{h:para(/نوساز/.test(n)?"پروژه‌های سایت:":"پروژه‌های آمادهٔ تحویل:")+plist(L),chips:GEN}:{h:para("پروژه‌های فعلی سایت همه در حال ساخت‌اند. پشتیبانی می‌تواند واحد آمادهٔ تحویل بیرون از سایت هم پیدا کند.")+supBtns(q0),chips:GEN}}
 const f=FEAT.find(x=>x[0].test(n));if(!f)return null;const L=P.filter(p=>f[1].test(JSON.stringify([p.fa,p.area,p.desc,p.facts])));return{h:(L.length?para(`پروژه‌هایی که در مشخصاتشان «${f[2]}» آمده است:`)+plist(L):para(`فعلاً پروژه‌ای با «${f[2]}» روی سایت ثبت نشده است. پشتیبانی می‌تواند بیرون از سایت هم جست‌وجو کند.`)+supBtns(q0)),chips:GEN}}
const TALK=[
 [/^(کی|چه کسی) (باهام|با من|داره باهام) (حرف|چت|صحبت) \S+$/,()=>({h:para(WHO),chips:GEN})],
 [/^(خوبی|خوبید|خوبین|چطوری|چطورید|چطورین)( شما| تو)?$/,()=>({h:para("ممنون، خوبم. امیدوارم شما هم خوب باشید. دربارهٔ ترکیه چه کمکی می‌توانم بکنم؟"),chips:GEN})],
 [/^(میشه |لطفا |یه |یک )*(راهنمایی|راهنماییم|کمک|کمکم|مشورت)\S*( (میخوام|میخواستم|لازم دارم|کنی|کنید|کنین|کن|بده|بدید|بدین))*$|^(چجوری|چطور|چگونه|از کجا) (باید )?شروع (کنم|کنیم|میشه)$/,()=>wizard()],
 [/^(یه |یک )?(مشاور|مشاوره|کارشناس)( {0,1}(میخوام|میخواستم|لازم دارم|معرفی کنید))+$/,()=>({h:para("مشاورهٔ اولیه در واتساپ شروع می‌شود. هدف، بودجه و تعداد اعضای خانواده را بنویسید تا دقیق‌تر راهنمایی‌تان کنند.")+supBtns(""),chips:GEN})],
 [/^((خب|خوب|باشه|اوکی|حله|عالی|خیلی|بود|عالیه) )+(مرسی|ممنون|ممنونم|دمت گرم|دمتون گرم|دستت درد نکنه|تشکر)$/,()=>({h:para("خواهش می‌کنم. اگر سؤال دیگری داشتید، همین‌جا بنویسید."),chips:GEN})],
 [/^(تحویل )?(فوری|سریع)$|^(اماده تحویل|تحویل فوری)( دارید| میخوام| دارین)?$/,()=>feat("اماده تحویل")],
 [/^نامزد\S*( .{0,22})?$/,()=>({h:para("نامزد تا وقتی ازدواج رسمی ثبت نشده باشد همراه پروندهٔ شما نیست. بعد از ثبت ازدواج و تأیید سند آن، همسر می‌تواند همراه پرونده درخواست بدهد."),chips:["ثبت ازدواج ایرانی در ترکیه","شرایط اقامت ترکیه"]})],
 [/^(ویزا ندارم|بدون ویزا) .{0,20}(ببینم|بازدید|بیام).{0,8}$|^سفارت .{0,12}$|^وقت سفارت.{0,16}$/,()=>({h:para("ایرانی‌ها برای سفر کوتاه به ترکیه ویزا لازم ندارند و با پاسپورت معتبر تا ۹۰ روز در هر ۱۸۰ روز می‌توانند بمانند. برای دیدن ملک همین کافی است و وقت سفارت لازم نیست."),chips:["بازدید از پروژه‌ها","خرید بدون سفر","شرایط اقامت ترکیه"]})],
 [/^(گرون|گران) ?ترین (خونه|خانه|خون|ملک|واحد|پروژه|اپارتمان)\S*( .{0,14})?$/,()=>({h:para("پروژه‌های سایت، از بیشترین قیمت شروع:")+plist(P.filter(p=>p.min).sort((a,b)=>b.min-a.min)),chips:GEN})],
 [/^(خوبم|منم خوبم|خوب|بد نیستم)( (مرسی|ممنون|شکر|خداروشکر|تو چطوری|شما چطوری\S*|تو خوبی|شما خوبی\S*))*$/,()=>({h:para("خدا را شکر. دربارهٔ ترکیه چه کمکی می‌توانم بکنم؟"),chips:GEN})],
 [/^(چه خبر|چخبر)(ا|ه)?$/,()=>({h:para("خوبم، ممنون. دربارهٔ ترکیه چه چیزی می‌خواهید بدانید؟"),chips:GEN})],
 [/^(مچکرم|متشکرم|متشکر|ممنونم)( .{0,12})?$/,()=>({h:para("خواهش می‌کنم. اگر سؤال دیگری داشتید همین‌جا بنویسید."),chips:GEN})],
 [/^به امید دیدار$/,()=>({h:para("به سلامت. هر وقت سؤالی بود، من همین‌جا هستم.")})],
 [/^(تو |شما |خودت |خودتون |اصلا تو |اصن تو |خب تو )?(کی|چی)( هستی| هستید| هستین)( تو| شما| اصلا| دقیقا)?$/,()=>({h:para(WHO),chips:GEN})],
 [/^(تو |شما )?(اسمت|اسمتون)( چیه| چیست| بگو)( .{0,8})?$/,()=>({h:para(WHO),chips:GEN})],
 [/^(تو )?به چه دردی? (میخوری|میخورید)$|^فایده(ت|تون) چیه$/,()=>({h:para("می‌توانم مسیر اقامت و پاسپورت را توضیح بدهم، مدارک و مهلت‌ها را بگویم، بودجه‌تان را با قانون و پروژه‌های سایت بسنجم و ارز تبدیل کنم."),chips:GEN})],
 [/^(حال نداری|حوصله نداری|بلد نیستی|نمیتونی) .{0,8}جواب\S*( بدی| بدید)?$|^(جواب|جوابم|جوابمو|جواب منو)\S* (رو )?(بده|بدید|نمیدی|نمیدید)$/,()=>({h:para("من همین‌جا هستم و هر ساعتی جواب می‌دهم. سؤالتان را بنویسید."),chips:GEN})],
 [/^چرا (اینجوری|اینطوری|بد|اشتباه|پرت) جواب \S+$/,()=>({h:para("اگر جوابم به سؤالتان نخورد، کمی دقیق‌تر بنویسید تا درست جواب بدهم. اگر بخواهید، پشتیبانی هم پاسخ می‌دهد.")+supBtns(""),chips:GEN})],
 [/^(نمیفهمم|متوجه نمیشم|نفهمیدم|نمیدونم) چی (میگی|میگید|میگین|گفتی|نوشتی)$/,()=>({h:para("کدام قسمت را روشن‌تر بگویم؟ موضوع را بنویسید تا کوتاه و روشن جواب بدهم."),chips:GEN})],
 [/^(خب |خوب )?(که چی|به من چه|بعدش چی|خب بعدش)$|^(من )?(نمیدونم|نمیدانم|بلد نیستم)$/,()=>wizard()],
 [/^((خب|خوب|حالا|بعد|بعدش|الان) )+(چیکار|چه کار|چی کار) (کنم|کنیم|باید بکنم)$|^قدم بعدی( چیه)?$/,()=>FX.code?null:wizard()],
 [/^(میخوام |میخواستم |میتونم |میشه )?(یه |ازت |ازتون )?(چیزی|سوالی|چیز) (بپرسم|بدونم|بگم)$/,()=>({h:para("بله، بفرمایید."),chips:GEN})],
 [/^(حوصله|وقت|حال) (ندارم|نمیکنم)( بخونم| خوندن\S*| این همه بخونم)?$/,()=>wizard("کوتاه می‌گویم: ملک دست‌کم ۲۰۰ هزار دلاری برای اقامت و دست‌کم ۴۰۰ هزار دلاری برای پاسپورت مطرح است. ")],
 [/^(نمونه ?کار|رزومه|سابقه کار|مشتری\S* قبلی|رضایت مشتری)\S*( (دارید|دارین|چیه|کو|نشون بدید|بدید))?$/,()=>({h:para("نمونهٔ کار و سابقهٔ پرونده‌ها را از پشتیبانی بخواهید تا مدرکش را ببینید؛ من عددی دربارهٔ آن اعلام نمی‌کنم.")+supBtns(""),chips:GEN})],
 [/^(عکس|عکسا|عکسها|تصویر)\S*( (بده|بدید|بفرست\S*|میخوام|دارید|دارین|داری|نشون بده|کو|رو ببینم|ببینم))*$/,()=>({h:para("روی اسم پروژه بزنید تا عکس‌ها و مشخصاتش باز شود:")+`<ul class="ai-l">${P.slice(0,6).map(p=>`<li>${link(p)} · ${esc(p.area)}</li>`).join("")}</ul>`,chips:GEN})],
 [/^(من )?(کارمند|کارگر|معلم|پزشک|دکتر|مهندس|تاجر|مغازه دار|فریلنسر|برنامه نویس|پرستار|بازاری)(م| هستم| ام)$/,()=>wizard("شغل شما مانع خرید ملک نیست؛ مهم این است که منشأ پول با مدرک روشن باشد. ")],
 [/^(من )?ایرانی?(م|ام| هستم)$/,()=>wizard("ایرانی‌ها می‌توانند در ترکیه ملک بخرند و برای اقامت یا شهروندی از راه ملک درخواست بدهند. ")],
 [/^(من )?(واسه |برای )?(زندگی|خودم|زندگی خودم)( میخوام| میخواهم)$/,()=>wizard()],
 [/^(میخوام|میخواهم) (تو|در|توی) (ترکیه|استانبول) (یه )?(خونه|خانه|ملک|اپارتمان) (بخرم|بگیرم)$|^من ایرانی?م میخوام خونه بخرم$/,()=>wizard("ایرانی‌ها می‌توانند در ترکیه به نام خودشان ملک بخرند. ")],
 [/^(شماره|تلفن|موبایل|واتساپ|ایدی|ایمیل|ادرس|نشانی)(ت|تون|تان| شما|تو|تونو|تون رو|ت رو)?( دفتر\S*| تماس| شرکت)?( (بده|بدید|بدین|چنده|چیه|کجاست|کجاس|بفرست|بفرستید|میخوام|دارید|دارین|کو|لطفا))*$|^(دفتر|شعبه|نمایندگی)\S* .{0,16}(تهران|ایران|ترکیه|استانبول|کجاست)$|^کجا (هستید|هستین|مستقرید)$/,()=>({h:para("راه تماس با ما همین واتساپ و فرم پشتیبانی است.")+OFF()+para("قرار حضوری را پیش از آمدن با پشتیبانی هماهنگ کنید.")+supBtns(""),chips:GEN})],
 [/^(گلدن( ویزا)?|ویزای طلایی|golden visa|گلدن ویزای ترکیه|شرایط ?گلدن ویزا)( .{0,26})?$/,()=>({h:para("ترکیه برنامه‌ای به نام «گلدن ویزا» ندارد، ولی از راه خرید ملک دو مسیر هست: <b>اقامت</b> با ملک مسکونی از ۲۰۰ هزار دلار و <b>شهروندی و پاسپورت</b> با ملک از ۴۰۰ هزار دلار، با شرط‌های سند و ارزیابی."),chips:["شرایط اقامت ترکیه","شرایط پاسپورت ترکیه","مقایسه با کشورهای دیگر"]})],
 [/^گرین کارت( ترکیه)?$/,()=>({h:para("در ترکیه به آن «کارت اقامت» یا کیملیک می‌گویند. رایج‌ترین مسیر برای ایرانی‌ها خرید ملک مسکونی از ۲۰۰ هزار دلار است؛ تحصیل و کار هم مسیر خودشان را دارند."),chips:["شرایط اقامت ترکیه","شرایط پاسپورت ترکیه"]})],
 [/^(من )?(با )?(پاسپورت|شهروندی) (دومینیکا|دومنیکا|وانواتو|سنت کیتس|گرنادا|کانادا|المان|امریکا)\S* (دارم|رو دارم).{0,10}$/,()=>compose(byTitle("خرید با دو تابعیت"),null,q0)],
 [/^(خیلی )?عجله دارم$|^(زود|سریع|فوری) (میخوام|باشه|لازم دارم)$/,()=>({h:para("سریع‌ترین شروع این است: مدارک خانواده و مدرک منشأ پول را آماده کنید و هم‌زمان ملک آمادهٔ تحویل ببینید. زمان صدور کارت یا پاسپورت دست اداره است و کسی نمی‌تواند تضمینش کند."),chips:GEN})],
 [/^(کمترین |ارزونترین |پایین ?ترین )(قیمت|قیمتا|قیمتاتون)\S*( .{0,8})?$|^(یه )?(جای|خونه|خانه|اپارتمان|واحد)? ?(ارزون|ارزان)( ?ترین)?( ?(خونه|خانه|واحد|اپارتمان))?\S*( میخوام| دارید| چنده| باشه)?$|^(ارزونترین|ارزانترین|ارزون ترین) ?(خونه|خانه)( چنده)?$/,()=>low()],
 [/^(ویو|ویوی|نزدیک|لب|کنار) (دریا|بسفر|مترو)( میخوام| دارید| چی دارید| باشه)?$|^(استخر|ویلا|پنت ?هاوس|نوساز|دوبلکس|اماده تحویل)( دارید| داره| میخوام| چی دارید| دارین)$/,n=>feat(n)],
 [/^(خونه |واحد )?\d{3} هزار دلار\S* (دارید|دارین|داری|میخوام)$/,()=>{const v=+norm(q0).match(/\d{3}/)[0]*1e3,L=P.filter(p=>p.min&&p.min<=v*1.05).sort((a,b)=>b.min-a.min);return L.length?{h:para("پروژه‌هایی که شروع قیمتشان به این بودجه می‌خورد:")+plist(L),chips:GEN}:{h:para("با این بودجه فعلاً پروژه‌ای روی سایت نیست.")+low().h,chips:GEN}}],
 [/^(\d{3}) (تومن|تومان)( (دارم|پول دارم|بودجه دارم))?$/,()=>{const v=fa(+norm(q0).match(/\d{3}/)[0]);return{h:para(`منظورتان ${v} میلیون تومان است یا ${v} هزار دلار؟`),chips:[v+" هزار دلار دارم",v+" میلیون تومان دارم"]}}],
 [/^(ترکیه|یونان) (بهتره )?یا (ایران|ترکیه|یونان|دبی)( بهتره)?$/,n=>/ایران/.test(n)?compose(byTitle("زندگی در ترکیه؛ خوبی‌ها و سختی‌ها"),null,q0):compose(byTitle("مقایسه با کشورهای دیگر"),null,q0)],
 [/^((تو|شما|یعنی|ببخشید) )*(یه |یک )?(وکیل|مشاور|ادمین|کارشناس|پشتیبان|پشتیبانی|املاکی|کارمند)(ی|ید|ین)?( هستی\S*| هستید| هستین)?$/,()=>({h:para("نه، من دستیار خودکار سایت هستم، نه وکیل و نه مشاور انسانی. اطلاعات می‌دهم؛ برای تصمیم دربارهٔ پروندهٔ خودتان با مشاور یا وکیل صحبت کنید.")+supBtns(""),chips:GEN.slice(0,3)})],
 [/^(تو|شما)? ?(کی|چی) هستی\S* (و|از) .{2,30}$|^(شما |اینجا |این )?(چه|کدوم) (شرکتی|مجموعه ای|تیمی)\S*( هستی\S*| هستید| هستین| است)?$/,()=>({h:para(WHO)+para(ABOUT),chips:["چه کارهایی بلدی؟","پروژه‌های سایت را نشان بده","صحبت با پشتیبانی"]})],
 [/^(جواب (میدی|میدید|میدین|بده|بدید)|کسی (هست |نیست )?(جواب (بده|میده|نمیده)|اونجاست|هست)|چرا (انقدر |اینقدر )?(دیر |کند )?جواب (نمیدی|نمیدید|نمیدین|میدی|میدید)|چرا ساکتی|انلاینی|انلاین هستی\S*)$/,()=>({h:para("من همین‌جا هستم و هر ساعتی جواب می‌دهم. سؤالتان را بنویسید."),chips:GEN})],
 [/^((به )?نظر(ت|تون|شما|ت رو)( چیه| بگو| چی)?|نظر(ت|تون) (درباره|راجع به) (این|خرید|ملک)\S*( چیه)?|(تو |خودت )(اگه )?(جای من )?بودی (چیکار|چی|کدوم).{0,20}|جای من بودی .{0,20}|به نظرت (چیکار کنم|کدوم بهتره|چی بهتره|چی بخرم|کجا بخرم))$/,()=>{const w=wizard();return{...w,h:para("من نظر شخصی ندارم، ولی می‌توانم گزینه‌ها را با هدف و بودجهٔ شما بسنجم.")+w.h}}],
 [/^(لطفا )?(منو |من رو )?(به |با |وصلم کن به )?(یه |یک )?(ادم|انسان|نفر|کارشناس|مشاور|پشتیبان|پشتیبانی|اپراتور)( واقعی)? ?(وصل\S*|حرف|صحبت|ارتباط)\S*( (کن\S*|بزنم|کنم|میخوام|بده))*$/,()=>{M.sup++;return{h:para("حتماً. با این دکمه مستقیم به یک نفر از تیم پیام می‌دهید. ساعت کار: "+esc(SET.hours||"")+".")+supBtns(CH.say||""),chips:GEN.slice(0,3)}}],
 [/^(الان |من )?(الان |من )?(دارم )?(با )(کی|چه کسی|کدوم ادم)( دارم| الان)?( دارم)? (حرف|صحبت|چت|گپ)\S*( میزنم| میکنم| دارم)?$|^(با )?(کی|چه کسی) (پشت|اونور|اون طرف) .{0,14}$|^(کی|چه کسی) (جواب|داره جواب) .{0,12}$/,()=>({h:para(WHO)+para("اگر بخواهید با یک نفر از تیم صحبت کنید، از این‌جا پیام بدهید:")+supBtns(""),chips:["چه کارهایی بلدی؟",...GEN.slice(0,2)]})],
 [/^((تو|شما|ببخشید شما|جنابعالی) )?(کی|چی|چه کسی)( هستی| هستید| هستین|ی| ای)$|^(تو|شما) (کی|چی)$|^خودت(و|ون|ون رو| رو|ونو)? ?(رو )?معرفی\S*( کن\S*| میکنی)?$|^معرفی (کن\S*|میکنی)( خودت\S*)?$|^who are you$|^hello who are you$/,()=>({h:para(WHO),chips:["چه کارهایی بلدی؟","فرصت استانبول چه کار می‌کند؟",...GEN.slice(0,2)]})],
 [/^((تو|شما) )?(اسم|نام)(ت|تون|تان|ت رو|ت چی|تو| شما| تو)? ?(چیه|چیست|چی هست|چی بود|بگو|چی)$|^(اسم|نام) داری$|^چی صدات\S* (کنم|بزنم)$/,()=>({h:para("اسمم «دستیار فرصت استانبول» است؛ دستیار خودکار همین سایت. شما چه چیزی دربارهٔ ترکیه می‌خواهید بدانید؟"),chips:GEN})],
 [/^(تو |شما )?(از طرف|مال|برای|نماینده|واسه) (کی|چی|کجا|کدوم شرکت\S*|چه شرکتی|چه کسی)( هستی\S*| هستید| کار میکنی\S*| کار میکنید| حرف میزنی\S*|ی)?$|^(برای|واسه) (کی|کدوم شرکت|چه شرکتی|کجا) کار (میکنی|میکنید|میکنین)$|^(این|اینجا) (سایت|چت|ربات)?\S* ?(مال|برای) (کیه|کی هست|کیست|کدوم شرکته|چه شرکتیه|کجاست)$|^سایت (مال کیه|کیه)$|^اینجا کجاست$/,()=>({h:para("من از طرف تیم فرصت استانبول جواب می‌دهم و دستیار خودکار همین سایت هستم.")+para(ABOUT),chips:["فرصت استانبول چه کار می‌کند؟","پروژه‌های سایت را نشان بده","صحبت با پشتیبانی"]})],
 [/^(شرکت|تیم|سایت|مجموعه)(تون|تان| شما|ت)? (چیکار میکن\S*|چه (کاری|خدماتی|کارهایی) \S+( \S+)?|چیه|درباره چیه|کارش چیه)$|^(فرصت استانبول) (چیه|چیست|کیه|کیست|چیکار میکن\S*|چه کاری? میکند|چه کار میکند|یعنی چی)$|^(درباره|راجع به) (شما|شرکت\S*|فرصت استانبول)( بگو\S*| توضیح بده)?$|^شما چیکار میکنید$|^(چه )?خدمات\S*( شما| تون)?( چیه| دارید| چیست)?$/,()=>{M.sup++;return{h:para(ABOUT)+para('بیشتر: <a href="#about">درباره ما</a>. جزئیات خدمات و قرارداد را پشتیبانی می‌گوید.')+supBtns(""),chips:["پروژه‌های سایت را نشان بده",...GEN.slice(0,2)]}}],
 [/^(فرق|تفاوت|مزیت|برتری)(تون| شما)( با (بقیه|دیگران|شرکت\S* دیگه))?( چیه| چیست| در چیه)?$|^چرا (باید )?(از |با |به )?(شما|شرکت شما|فرصت استانبول)( رو| را)? ?(باید )?(بخر\S*|خرید\S*|کار کن\S*|انتخاب\S*( کنم)?|همکاری\S*|بیام)?$/,()=>{M.sup++;return{h:para("تصمیم با شماست و مقایسه کردن کار درستی است. روش کار این تیم: قیمت مستقیم سازنده و گفتن هزینه‌های جانبی از اول، بررسی سند با وکیل دارای مجوز پیش از پرداخت، و همراهی فارسی تا سند و بعد از تحویل.")+para("از هر شرکتی، از جمله ما، این‌ها را کتبی بخواهید: ریز هزینه، مدارک ملک و قرارداد.")+supBtns(q0),chips:["به شما اعتماد کنم؟","پروژه‌های سایت را نشان بده",GEN[1]]}}],
 [/^((تو|شما|یعنی) )?(یه )?(ربات|رباتی|روبات|روباتی|بات|ماشینی|هوش مصنوعی|هوش مصنوعیی|ai|ادمی|ادم|انسانی|انسان|واقعی|واقعیی)( هستی\S* یا \S+| هستی\S*| هستید| یا (ادم|انسان|ربات|هوش مصنوعی|واقعی)\S*( هستی\S*)?|ی)?$/,()=>({h:para("انسان نیستم؛ دستیار خودکار سایت فرصت استانبول هستم. اگر ترجیح می‌دهید با یک نفر واقعی صحبت کنید، همین‌جا پیام بدهید:")+supBtns(""),chips:GEN.slice(0,3)})],
 [/(چت ?جی ?پی ?تی|chat ?gpt|gpt|جی پی تی|جمنای|gemini|claude|کلود) ?(هستی\S*|هستید|ی|ای)?$/,()=>({h:para("نه، من دستیار اختصاصی همین سایت هستم و فقط روی ترکیه کار می‌کنم: قانون‌ها، ملک، هزینه‌ها و زندگی. با دانشی جواب می‌دهم که تیم سایت آماده کرده است."),chips:GEN})],
 [/^(کی|چه کسی) (تو رو|شما رو|تورو|تو را) ?(ساخته|درست کرده|طراحی کرده)$|^(سازنده|خالق)(ت|تون) کیه$/,()=>({h:para("تیم فرصت استانبول مرا برای جواب دادن به سؤال‌های ترکیه ساخته است."),chips:GEN})],
 [/^(تو )?چند سالت(ه|ونه)?$|^(تو )?(کجایی|اهل کجایی|اهل کجا|ایرانی|ترکی)( هستی\S*| ای)$|^(زن|شوهر|بچه|خانواده|دوست دختر|دوست پسر) داری$|^(ازدواج کردی|مجردی|متاهلی)$|^(دختری|پسری|مردی|زنی|خانمی|اقایی)( یا (دختر|پسر|مرد|زن|خانم|اقا)\S*)?$|^کجا(یی)? زندگی میکنی$/,()=>({h:para("من یک دستیار خودکارم، پس سن و خانواده و شهر ندارم! ولی ترکیه را خوب می‌شناسم. از خودتان بگویید: دنبال چه چیزی هستید؟"),chips:START})],
 [/^(عاشقتم|دوستت دارم|دوست دارم|عزیزمی|قربونت\S*( برم)?|نازی|چه خوبی|چه باحالی|خیلی (خوبی|باحالی|باهوشی|خوب جواب میدی|عالی هستی)|باهوشی|افرین|ایول|باریکلا|کارت درسته|عالی هستی|بهترینی)$/,()=>({h:para("لطف دارید! خوشحالم که به کارتان می‌آید. سؤال بعدی چیست؟"),chips:GEN})],
 [/^(تو |چقدر |خیلی |واقعا )*(باهوش|هوشمند)(ی|ه)?$/,()=>({h:para("در موضوع ترکیه خوب کمک می‌کنم؛ امتحان کنید. اگر چیزی را ندانم، حدس نمی‌زنم و همان را می‌گویم."),chips:GEN})],
 [/^(تو )?(چقدر |خیلی |واقعا )*(خنگ|احمق|بیشعور|بی شعور|نفهم|مزخرف|بدردنخور|به درد نخور|مسخره|ضعیف|گیج|افتضاح|بد)(ی|ه| هستی\S*| جواب میدی)?$|^(چرت|چرند|مزخرف|شر و ور)\S*( و پرت)? ?(نگو|میگی|گفتی|بود)?$|^(خفه شو|ساکت شو|گمشو|برو بابا|گم شو)$/,()=>({h:para("ببخشید که خوب کمک نکردم. سؤال را یک بار دیگر، با چند کلمهٔ بیشتر بنویسید؛ یا مستقیم با پشتیبانی صحبت کنید.")+supBtns(CH.say||""),chips:GEN.slice(0,3)})],
 [/^(یه |یک )?(جوک|لطیفه|شوخی|چیز خنده دار)( (بگو\S*|تعریف کن|بلدی))?$/,()=>({h:para(pick(["از کسی پرسیدند خانه‌ات در استانبول کجاست؟ گفت: «ده دقیقه تا مترو!» بعد معلوم شد با هواپیما.","گربه‌های استانبول تنها ساکنانی هستند که بدون سند، همه‌جا مالک‌اند!"]))+para("حالا یک سؤال جدی دربارهٔ ترکیه بپرسید؛ در آن بهترم."),chips:GEN})],
 [/^(حالم (خوب نیست|بده|خوش نیست|گرفته\S*)|ناراحتم|دلم گرفته\S*|تنهام|خیلی تنهام|استرس دارم|نگرانم|خیلی نگرانم|میترسم|خسته ام|خستم|خسته شدم|افسرده\S*)$/,()=>({h:para("متأسفم که حالتان خوب نیست. کمی به خودتان فرصت بدهید و اگر شد با کسی که به او نزدیکید حرف بزنید.")+para("اگر نگرانی‌تان دربارهٔ ترکیه یا یک پرونده است، بنویسید چه شده تا قدم بعدی را با هم روشن کنیم."),chips:["نگران پرونده‌ام هستم","از کجا شروع کنم؟","صحبت با پشتیبانی"]})],
 [/^نگران پرونده\S*( هستم)?$/,()=>({h:para("کدام پرونده؟ یکی را انتخاب کنید یا مشکل را در یک جمله بنویسید."),chips:["تمدید اقامت","اقامتم رد شده","زمان گرفتن پاسپورت","کارت اقامتم نرسیده"]})],
 [/^(از ایران خسته\S*|خسته شدم از ایران)( شدم)?$|^(من )?(میخوام|میخواهم|میخوایم|قصد دارم|دوست دارم|تصمیم دارم) (از ایران )?(مهاجرت( کنم| کنیم)?|برم|بریم|بیام|بیایم|کوچ کنم)( به)?( ترکیه| استانبول)?( زندگی (کنم|کنیم))?$|^(من )?(میخوام|میخواهم|قصد دارم) (در |تو |توی )?(ترکیه|استانبول) (زندگی کنم|بمونم|ساکن بشم)$|^(من )?(دنبال|یه) (مهاجرت|زندگی در ترکیه)\S*$/,()=>wizard("تصمیم بزرگی است؛ قدم‌به‌قدم جلو می‌رویم. ")],
 [/^(من )?((یه |یک )?(خونه|خانه|ملک|آپارتمان|اپارتمان|واحد) (میخوام|میخواهم|لازم دارم|میخوایم)|(دنبال|در جستجوی) (یه |یک )?(خونه|خانه|ملک|آپارتمان|اپارتمان|واحد)\S*( ام| هستم| میگردم| خوب)?|(میخوام|میخواهم) (یه |یک )?(خونه|خانه|ملک|آپارتمان|اپارتمان) (بخرم|بگیرم))( (تو|در|توی) (ترکیه|استانبول))?$/,()=>wizard()],
 [/^(من )?(نمیدونم|نمیدانم) (از کجا|چی|چه|باید|چیکار).{0,28}$|^(خب )?از کجا (باید )?شروع (کنم|کنیم|میشه)$|^(چی|چه چیزی) بپرسم$|^(راهنماییم|راهنمایی|کمکم|کمک)( کن\S*| کنید| کنین| میکنی\S*| میخوام| لازم دارم)?$|^(یه |یک )?(پیشنهاد|راهنمایی)\S* (بده\S*|میخوام|بدید|چیه)$|^(به من )?(چی|چه) (پیشنهاد|توصیه) (میدی|میکنی|میدید|میکنید|میدین)( به من)?$/,()=>wizard("حتماً. ")],
 [/^(من )?(پول|بودجه)\S*( خیلی)? ?(کم\S*|ندارم|نیست|محدوده|کافی ندارم)( دارم| است|ه)?( چیکار (کنم|میتونم بکنم))?$|^(با|بدون) (پول کم|بودجه کم|پول|بودجه)( چیکار (کنم|میشه کرد))?$|^(خیلی |چقدر )?(پول|بودجه) ندارم$/,()=>{M.t=byTitle("اقامت ترکیه");return{h:para("بدون خرید ملک هم راه قانونی هست: تحصیل در دانشگاه، کار با مجوزی که کارفرما می‌گیرد، یا اقامت خانوادگی از راه همسر.")+para("کدام به وضع شما نزدیک‌تر است؟"),chips:["دانشگاه","کار در ترکیه","ازدواج با شهروند ترکیه","هزینهٔ زندگی"]}}],
 [/^(میترسم|نگرانم|می ?ترسم) .{0,14}(سرم(و|ون)? ?(رو )?کلاه|کلاهبردار|گول|پولم|فریب).{0,14}$|^(چطور|چیکار کنم) (سرم کلاه نره|کلاه سرم نره|گول نخورم).{0,8}$/,()=>({h:para("نگرانی درستی است. این پنج کار جلوی بیشتر کلاهبرداری‌ها را می‌گیرد:")+`<ul class="ai-l"><li>پیش از بیعانه، سند و رهن را در تاپو چک کنید.</li><li>نام فروشنده با سند یکی باشد.</li><li>پول را فقط بانکی و با توضیح بدهید، نه نقد یا رمزارز.</li><li>وکیل مستقل خودتان قرارداد را بخواند.</li><li>به قیمت خیلی پایین و عجلهٔ فروشنده شک کنید.</li></ul>`,chips:["گرفتن وکیل","تاپو و انواع آن","به شما اعتماد کنم؟"]})],
 [/^(تو |شما )?(زبون |زبان )?(فارسی|انگلیسی|ترکی|عربی|چینی)( هم)? (بلدی\S*|بلدید|حرف میزنی\S*|میفهمی\S*|متوجه میشی\S*|صحبت میکنی\S*)$|^(do you )?speak (english|turkish|farsi|persian)$|^do you speak .{3,12}$/,()=>({h:para("فارسی را کامل جواب می‌دهم. سایت به انگلیسی، ترکی، عربی و چینی هم هست؛ زبان را از بالای صفحه عوض کنید. جواب‌های من به آن زبان‌ها کوتاه‌تر است."),chips:GEN})],
 [/^(اطلاعات|حرف|پیام|چت|سوال)\S* (من )?(محفوظ\S*|امنه|امن است|ذخیره\S*( میشه| میکنید| میشود)?|ثبت میشه|(کجا میره)|(پیش شما )?(محرمانه\S*|میمونه))$|^(کسی )?(حرف|پیام|چت)\S* (رو )?(میخونه|میبینه)$|^(چت|پیام|حرف)\S* (رو )?کسی (میخونه|میبینه)$/,()=>({h:para("متن سؤال‌ها ثبت می‌شود تا تیم سایت بتواند جواب‌ها را بهتر کند؛ شماره‌های بلند در آن پوشانده می‌شود. برای همین شمارهٔ پاسپورت، کارت بانکی، رمز و کد پیامک را این‌جا ننویسید."),chips:["حذف اطلاعات من",...GEN.slice(0,2)]})],
 [/^(این |چت |سوال پرسیدن |استفاده\S* )?(پولی|رایگان|مجانی)(ه|یه| هستی\S*| است|ی|یی)?$|^(باید )?پول بدم$/,()=>M.t&&M.t.d!=="gen"?null:({h:para("پرسیدن از من و مشاورهٔ اولیه رایگان است. هزینهٔ خدمات بعدی را پشتیبانی پیش از شروع و کتبی می‌گوید."),chips:GEN})],
 [/^(چه |چی |تو چه |شما چه )?(سوال|سوالا|سوالی|سوالایی|سوالهایی|سوالات)\S* (میتونم|میشه|میتوانم) (بپرسم|پرسید)( ازت| ازتون)?$|^(چیکار|چه (کار|کاری|کارایی|کارهایی|کمکی))( هایی)? (میتونی|میتوانی|میتونید|بلدی|بلدید|میکنی|ازت برمیاد|از دستت برمیاد|برام میکنی).{0,20}$|^(تو )?چی (بلدی|میدونی)$|^(برام|برای من) چیکار (میکنی|میتونی بکنی)$|^(چطور|چجوری) کمکم میکنی$|^راهنما$|^به چه دردی میخوری$|^کارت چیه$/,()=>({h:HELP,chips:["از کجا شروع کنم؟","پروژه‌های سایت را نشان بده","۲۰۰ هزار دلار چند تومان است؟","کدام محله برای خرید بهتر است؟"]})],
 [/^(میتونم |میشه |اجازه هست )?(یه |یک |چند ?تا )?(سوال)\S* ?(دارم|داشتم|بپرسم|هست|بود|کنم)?$|^(میتونم|میشه) (یه |ازت |ازتون )?(چیزی|سوالی) بپرسم$/,()=>({h:para("بله، بفرمایید."),chips:GEN})],
 [/^(ببخشید|معذرت\S*( میخوام)?|شرمنده|عذر میخوام|لطفا|الو|هستی|هستید|کسی هست|اونجایی|کجایی|hey|هی)$/,()=>({h:para("بفرمایید، در خدمتم. سؤالتان را بنویسید."),chips:GEN})],
 [/^(چرا |چقدر |خیلی |وای |این |اینا |قیمتا )*(گرون|گران)(ه|ن| است| هست| تره)?( نیست)?$/,()=>{const m=P.filter(p=>p.min).sort((a,b)=>a.min-b.min)[0];return{h:para("حق دارید قیمت را بسنجید."+(m?" کمترین شروع قیمت پروژه‌های فعلی سایت "+money(m.min)+" است ("+link(m)+").":""))+para("بودجه‌تان را بنویسید تا ببینیم چه راهی با آن ممکن است؛ مشاور گزینه‌های ارزان‌تر خارج از سایت را هم می‌تواند معرفی کند."),chips:WB.slice(0,3)}}],
 [/^(بهترین|بهترینن?|کدوم|کدام|چه) (پروژه|پروژتون|پروژتان|پروژه تون|واحد)\S*( شما)?( رو)?( (کدومه|کدام است|چیه|بهتره|بهتر است|خوبه|پیشنهاد (میدی|میکنی|میدید|میکنید)|رو پیشنهاد میدی|بخرم|بگیرم|توصیه میکنی\S*))?$|^(یه )?پروژه (خوب )?(پیشنهاد|معرفی) (بده\S*|کن\S*|بدید)$/,()=>{const w=wizard();return{...w,h:para("«بهترین» به هدف شما بستگی دارد:")+`<ul class="ai-l">${P.slice(0,4).map(row).join("")}</ul>`+w.h}}],
 [/^(گرون ?ترین|گران ?ترین|لوکس ?ترین) (پروژه|واحد|خونه|خانه)\S*( (کدومه|چیه|تون|شما).*)?$/,()=>{const p=P.filter(x=>x.min).sort((a,b)=>b.min-a.min)[0];return p&&(M.code=p.code,{h:para("بین پروژه‌هایی که قیمتشان روی سایت است، بالاترین شروع قیمت این است:")+`<ul class="ai-l">${row(p)}</ul>`,chips:["جزئیات "+p.code,"ارزان‌ترین پروژه",GEN[1]]})}],
 [/^(ارزون ?ترین|ارزان ?ترین) (پروژه|واحد|خونه|خانه)\S*( (کدومه|چیه|تون|شما).*)?$/,()=>{const p=P.filter(x=>x.min).sort((a,b)=>a.min-b.min)[0];return p&&(M.code=p.code,{h:para("ارزان‌ترین شروع قیمت روی سایت:")+`<ul class="ai-l">${row(p)}</ul>`,chips:["جزئیات "+p.code,"برای بودجهٔ کمتر چه راهی هست؟",GEN[1]]})}],
 [/^برای بودجه کمتر چه راهی هست$/,()=>wizard("مشاور گزینه‌های خارج از سایت را هم می‌شناسد. ")],
 [/^(چند ?تا|چند) (پروژه|واحد|فایل)\S* (دارید|دارین|داری|هست|تو سایته)\S*$/,()=>({h:para("الان "+fa(P.length)+" پروژه روی سایت است:")+`<ul class="ai-l">${P.slice(0,6).map(row).join("")}</ul>`,chips:P.length>1?["مقایسهٔ "+P[0].code+" و "+P[1].code,"کدام پروژه بهتر است؟"]:GEN})],
 [/^(قسطی|اقساطی|اقساط|قسط)( هم)?( دارید| دارین| داری| میدید| میفروشید| هست)?$/,()=>{const L=P.filter(p=>p.plan);return{h:para(L.length?"بله، این پروژه‌ها شرایط قسطی دارند:":"شرایط قسطی پروژه‌ها را پشتیبانی می‌گوید.")+(L.length?`<ul class="ai-l">${L.map(p=>`<li>${link(p)} · ${fa(p.plan.dp)}٪ پیش‌پرداخت، باقی در ${fa(p.plan.n)} قسط ماهانه</li>`).join("")}</ul>`:"")+para("برای پاسپورت باید دست‌کم ۴۰۰ هزار دلار پرداخت شده باشد؛ برای اقامت هم سند لازم است.")+(L.length?"":supBtns(q0)),chips:L.slice(0,2).map(p=>"اقساط "+p.code).concat(GEN[0])}}],
 [/^(من )?ایرانی(م|ام| هستم)?( و)? .{0,10}(پاسپورت|شهروندی) (بگیرم|میتونم|میشه|میگیرم).{0,10}$/,()=>{const r=compose(byTitle("شهروندی با خرید ملک"),null,q0);r.h=para("بله، ایرانی‌ها هم می‌توانند.")+r.h;return r}],
 [/^((شما )?کلاه ?بردار(ید|ین|ی)?( نیستی\S*| نباشی\S*)?|(چند|چندین) (سال|ساله|وقته) (که )?(کار میکنید|هستید|فعالیت\S*|سابقه\S*).*|سابقتون\S*( چقدره| چند ساله)?|به شما اعتماد کنم)$/,()=>/چند|سابق/.test(norm(q0))?(M.sup++,{h:para("سابقهٔ شرکت را من نمی‌توانم با عدد تأیید کنم؛ از پشتیبانی بخواهید سال ثبت و مدارک شرکت را کتبی نشان بدهند.")+supBtns(q0),chips:GEN.slice(0,3)}):company(q0,"شما معتبر اعتماد")],
 [/^(ترکیه|استانبول) (بهتره|خوبه|بهتر است) یا (ایران|تهران)$|^(ایران|تهران) (بهتره|خوبه) یا (ترکیه|استانبول)$/,()=>compose(byTitle("زندگی در ترکیه؛ خوبی‌ها و سختی‌ها"),null,q0)],
];
/* everyday wordings that the word search reads wrongly -> the topic that really answers them */
const ROUTE=[
 [/^(هزینه|مخارج|خرج)\S*( ها| هاش)? .{0,20}(کلا|در کل|روی هم)$/,"هزینه‌های جانبی خرید"],
 [/^(پول|پولم|پولمو|سرمایه)\S*( رو| را)? (چطوری|چجوری|چطور|چگونه) (انتقال|منتقل|بفرستم|بیارم).{0,10}$/,"پول و صرافی"],
 [/^(بعد|بعد از) (5|پنج) سال .{0,14}$/,"اقامت ترکیه"],
 [/^(برای )?بدون (خرید )?(خونه|خانه|ملک)( خریدن)? .{0,6}اقامت.{0,14}$|^اقامت بدون (خرید )?(خونه|خانه|ملک).{0,10}$/,"@پول ندارم"],
 [/^(گرفتن )?اقامت\S* (گرفتن(ش)? )?(سخت|راحت|اسون)\S*$/,"اقامت ترکیه"],
 [/^(هزینه|هزینه ها|هزینهها|مخارج)\S*( ها)? (چقدر|چقد|چند|چنده|چقدره)( (درمیاد|میشه|هست))?( کلا| کلاً)?$|^(کلا|در کل|روی هم) (چقدر|چقد|چند) (هزینه|میشه|درمیاد|خرج).{0,8}$/,"هزینه‌های جانبی خرید"],
 [/^سند\S* (خونه |ملک )?(کی|چه موقع) .{0,16}$/,"مراحل خرید خانه"],
 [/^وام (به|برای) (ایرانی|ایرانیا|ایرانیها|خارجی)\S* .{0,10}$/,"وام مسکن"],
 [/(ایر ?بی ?ان ?بی|ایربیانبی|airbnb)/,"اجارهٔ روزانه (Airbnb)"],
 [/^قیمت روز( ملک| خونه| مسکن| بازار)?$/,"قیمت خانه در استانبول"],
 [/^(گرونی|قیمتا|قیمتها)\S* (چطور|چجور)\S*( اونجا)?$/,"هزینهٔ زندگی"],
 [/^نمیخوام (اونجا |تو \S+ |در \S+ )?(زندگی کنم|بمونم)$/,"لازم است در ترکیه زندگی کنم؟"],
 [/^(?!.*(سالانه|فروش|اجاره)).*(خرید|بخرم) ?(خونه|خانه|ملک)?.{0,6}مالیات\S*.{0,16}$/,"هزینه‌های جانبی خرید"],
 [/^مالیات (خرید|انتقال|انتقل)( ملک| خونه| سند)?( چقدره| چنده| چقدر است)?$/,"هزینه‌های جانبی خرید"],
 [/^(پدر مادر|پدر و مادر|مادر پدر|مامان بابا|مامان و بابا|والدین)\S*( (چی|هم|رو|میشن|میان|میتونن|بیارم|ببرم|بیان))+$/,"اقامت والدین مالک"],
 [/^(میخوام |برای )?بازدید( میخوام| حضوری)?( بیام| کنم| بکنم)?$/,"@بازدید حضوری از پروژه‌ها"],
 [/^(برای |واسه )?(زن|همسر|زنم|همسرم) و (بچه|بچم|بچه هام)\S* .{0,20}$/,"اقامت همسر مالک خارجی"],
 [/^(یونان|ترکیه|استانبول) چجور\S* .{0,10}$|^چرا (ترکیه|استانبول)$/,"زندگی در ترکیه؛ خوبی‌ها و سختی‌ها"],
 [/^((زن|همسر|شوهر|خانوم|خانم|خانواده|خانوادم)\S* (و|رو|هم) .{0,24}(بیان|بیارم|ببرم|میتونن|میان|میشن|بیاد)|(زن|زنم|همسر|همسرم|شوهرم|خانوادم)( (چی|چطور|هم))+( میشن| میشه)?)$/,"اقامت همسر مالک خارجی"],
 [/^(حتما |باید |لازمه )+(اونجا|ترکیه|تو ترکیه|در ترکیه|اونجا هم) (زندگی کنم|بمونم|باشم|زندگی کنیم)$|^(چند وقت|چقدر|چند ماه|چند روز|هر سال|سالی چند\S*) .{0,16}(بمونم|باشم|بیام|زندگی کنم|بمونیم)( اونجا| ترکیه| تو ترکیه)?$|^(هر سال|سر سال|سر ساله) .{0,14}باید بیام$/,"لازم است در ترکیه زندگی کنم؟"],
 [/^(برای|واسه) (اقامت|ویزا) (ترکیه )?(چقدر|چقد|چند) .{0,14}$|^اقامت\S*( ترکیه)? (چقدر|چقد|چند|چنده|چقدره)( .{0,14})?$|^(اقامت|تمدید)\S* (چجوری|چطور|چگونه)\S*$/,"اقامت ترکیه"],
 [/^(پاسپورت|شهروندی)\S* (چنده|چقدره|چند ساله|کی|بعد چند سال|بعد از چند سال)( (میدن|میده|میگیرم|میشه|میدید))?$/,"شهروندی با خرید ملک"],
 [/^(هوا|هواش|اب و هواش?|زمستونش?|تابستونش?) (چطور|چجور|خوب|سرد|گرم)\S*$|^(خیلی )?(گرمه|سرده|بارونیه)$|^(برف|بارون|باران) (میاد|داره|میباره|زیاد)\S*$/,"آب‌وهوا"],
 [/^(غذا|غذاش|غذاهاش|غذای ترکی\S*) (خوب|چطور|چجور|خوشمزه|حلال)\S*$/,"غذا"],[/^(زبون|زبان)\S* (سخت|راحت|اسون|چیه)\S*$|^(انگلیسی) (حرف|صحبت|بلدن)\S*.{0,10}$/,"زبان ترکی"],
 [/^(دکتر|پزشک|بیمارستان)\S* (خوب |خوبی )?(هست|داره|دارن|خوبه|چطوره|گرونه)$/,"پزشک و بیمارستان"],
 [/^کجا(ش|ی ترکیه|ی استانبول)? (بهتره|خوبه|بهتر است)( برای)?( زندگی( کنم)?| خرید| بخرم)?$/,"انتخاب محله در استانبول"],
 [/^قسط(ی|یه|ی ه)?( میشه| میدید| میدین| هست)( خرید| بخرم)?$|^قسطیه$/,"@قسطی دارید"],
 [/^(اجاره بدم|اجارش|اجاره بدمش) (چقدر|چقد|چند|ماهی چند).{0,12}$|^(ماهی|سالی) (چقدر|چقد|چند) (درمیاد|در میاد|درامد داره|سود میده)$|^(برگشت|بازگشت) سرمایه.{0,16}$|^سود (داره|میده)$/,"بازده اجاره در استانبول"],
 [/^(گرون|گرونتر|ارزون|ارزونتر) (میشه|میشن|نمیشه)$|^قیمت\S* (میاد|میره|میرن|میان|داره میره) (پایین|بالا)$|^(الان |امسال )?(ارزش خرید|می ?ارزه).{0,8}$/,"زمان خرید و رشد قیمت"],
 [/^(حقوق|دستمزد|درامد)( (کار|ماهانه|کارگر|متوسط|پایه))? .{0,14}(چقدره|چنده|چقدر است|چطوره|چند است)$|^(حقوق|دستمزد)( کارگر)? (چقدره|چنده)$/,"حداقل دستمزد"],
 [/^(حضوری|خودم) (باید|لازمه) (بیام|باشم|حضور)\S*$|^(از ایران|از راه دور|غیر ?حضوری|انلاین) (میشه |میتونم )?(خرید|بخرم|خرید کرد|خرید کنم)$/,"خرید بدون سفر"],
 [/^(ممکنه |احتمال داره )?رد (میشم|بشم|میشیم|میکنن)$/,"@تضمین میکنید؟"],
 [/^(ترکیه |کشورش )?(فقیر|ورشکسته|بدهکار)\S*( است| شده)?$|^(وضعیت|اوضاع)(ش| ترکیه)? (چطور|چجور|خوب|بد|خراب)\S*( الان)?$|^الان (وضعیت|اوضاع)(ش)? (چطور|چجور)\S*$/,"لیر و تورم"],
 [/^جنگ (میشه|هست|داره)$/,"امنیت"],[/^(میتونم |میشه )?(بعدا|بعد|کی|هر وقت) .{0,10}(بفروشم|بفروشمش|بفروشیم)( .{0,8})?$|^بفروشم\S* .{0,20}$/,"فروش ملک در زمان اعتبار کارت"],
 [/^(خونه|خانه|اپارتمان|ملک)( (تو|در|توی))? (استانبول|ترکیه) (چنده|چقدره|چند)$/,"قیمت خانه در استانبول"],
 [/^(بچم|بچه|نوزاد)\S* .{0,22}(دنیا|متولد).{0,40}$/,"ثبت تولد نوزاد خارجی"],[/^سند(ش)? (به|ب) (اسم|نام) (خودم|خودمون|کی|من)\S*( میشه| میخوره| هست)?$/,"خرید ملک برای ایرانی‌ها"],[/^سند(ش|شون|ها)? (شیش|شش|6) ?دونگ\S*$/,"تاپو و انواع آن"],
 [/^بازنشسته ?(ام|م| هستم)?$/,"اقامت برای بازنشسته ایرانی"],[/^دانشجو(ام|م| هستم)?$/,"دانشگاه"],
 [/^(به )?نظرت (درباره|راجع به) (ترکیه|استانبول)|^(ترکیه|استانبول) (کشور |شهر |جای )?(خوب|خوبی|بد|چطور|چجور)\S*( است)?$|^زندگی (تو|در|توی) (ترکیه|استانبول) (سخت|خوب|راحت|چطور|چجور)\S*( است)?$/,"زندگی در ترکیه؛ خوبی‌ها و سختی‌ها"],
 [/^(بهترین|راحت ?ترین|ساده ?ترین|اسون ?ترین|اسان ?ترین|سریع ?ترین|ارزون ?ترین|ارزان ?ترین|کم هزینه ?ترین) (راه|روش|مسیر)\S* ?(برای )?(گرفتن )?(اقامت|مهاجرت|رفتن|زندگی)( به| در| گرفتن)?( ترکیه| استانبول)?( چیه| کدومه)?$/,"اقامت ترکیه"],
 [/^(استانبول|ترکیه|زندگی (تو|در|توی) (استانبول|ترکیه)) (گرون|گران|ارزون|ارزان)\S*( است)?$|^خرج (زندگی )?(تو|در|توی) (استانبول|ترکیه).{0,12}$/,"هزینهٔ زندگی"],
 [/(ایرانی|ایرانیا|خارجی|خارجیا|مهاجر)\S* .{0,16}(اذیت|نژادپرست|تبعیض|بدرفتاری|بد رفتاری|دوست ندارن|بدشون)|(ترکها|ترکا|ترک|مردم)\S* .{0,16}(نژادپرست|با ایرانی|از ایرانی)/,"مردم و فرهنگ"],
 [/^(قیمت|نرخ) (خونه|خانه|ملک|اپارتمان|مسکن)\S* ?(تو|در|توی)? ?(استانبول|ترکیه)?( الان)?( چنده| چقدره| چند است| چطوره| چقدر است)?$|^(خونه|خانه|ملک|اپارتمان) (تو|در|توی) (استانبول|ترکیه) (چنده|چقدره|متری چند\S*)$/,"قیمت خانه در استانبول"],
 [/^(پول|پولم|پولمو|سرمایه|سرمایم\S*)( رو| را)? ?(چطوری|چجوری|چطور|چگونه) (بیارم|ببرم|انتقال بدم|منتقل کنم|بفرستم|وارد)( به| تو)?( ترکیه)?.{0,8}$|^(چطوری|چجوری|چطور) (پول|پولم\S*|سرمایه)\S* (رو )?.{0,14}(بیارم|ببرم|انتقال بدم|منتقل کنم|بفرستم).{0,12}$/,"پول و صرافی"],
 [/^(پزشکی|دندانپزشکی|دندون پزشکی|داروسازی|دانشگاه) .{0,8}بدون (کنکور|ازمون).{0,10}$/,"دانشگاه"],
 [/^(تور|گردش|جاهای دیدنی|کجاها برم|کجا بگردم)( (استانبول|ترکیه|میخوام|تو استانبول)){0,2}$/,"دیدنی‌های استانبول"]];
let q0="";
const HELLO=/^\s*(سلام\s*علیکم|سلام|سلامم|درود( بر شما)?|salam|slm|hi|hello|merhaba|(وقت|روز|شب|صبح|عصر|ظهر)(تون|تان|ت)?\s*(بخیر|به خیر|شما بخیر|خوش)|خسته نباشی(د|ن)?|(خوبی(د|ن)?|خوب هستی(د|ن)?|چطوری(د|ن)?|حالت(ون)? (چطوره|خوبه)|چه خبر(ا)?)(?=\s*([،,.!؟?]|$|خوبی|چه خبر|چطوری|عزیزم))|عزیزم?|دوست من|جناب|آقا|ببخشید|لطفا|لطفاً|راستی|(یه|یک|چند ?تا) سوال(ی)? (داشتم|دارم))(?=[\s،,.!؟?:]|$)[\s،,.!؟?:]*/i;
/* takes the greeting off the front, so "سلام، وقتتون بخیر، شرایط اقامت چیه" is answered as a question */
function greet(q){let r=q.replace(/\u200c/g," "),g=0,m;while((m=r.match(HELLO))&&m[0]){if(/سلام|درود|salam|slm|^\s*hi|hello|merhaba|بخیر|به خیر/i.test(m[0]))g=1;r=r.slice(m[0].length)}return{r:r.trim(),g,cut:r.trim()!==q.replace(/\u200c/g," ").trim()}}
function chat(q,n){q0=q;n=n.replace(/آ/g,"ا");
 const w=wizStep(q,n);if(w)return w;
 const r=react(q,n)||sums(q,n);if(r)return r;
 for(const[x,f]of TALK)if(x.test(n)){const a=f(n);if(a)return a}
 for(const[x,t]of ROUTE)if(x.test(n)){if(t[0]==="@")return one(t.slice(1));const k=byTitle(t);if(k)return compose(k,null,q)}
 {const m=n.match(/(زندگی کنیم|زندگی کنم|مهاجرت کنیم|مهاجرت کنم|بیایم ترکیه|بیام ترکیه)/);if(m&&/(همسر|خانم|شوهر|بچه|خانواد|بفروشم|میخوایم|میخوام)/.test(n)&&!/(مدرسه|دانشگاه|(^| )کار |درمان|پاسپورت)/.test(n)&&n.length<110)return compose(byTitle("اقامت ترکیه"),null,q)}
 if(/(ویزای? توریستی|ویزا|توریستی|گردشگری)/.test(n)&&/(بمونم|بمانم|بمونیم|موندگار)/.test(n)&&n.length<45){const r=compose(DOC.find(d=>/۹۰ روز ویزا/.test(d.t.a)).t,null,q);return r}
 if(/بدون (پاسپورت|گذرنامه)/.test(n)&&/(رفت|برم|سفر|بیام|وارد)/.test(n)){const r=compose(DOC.find(d=>/۹۰ روز ویزا/.test(d.t.a)).t,null,q);r.h=para("نه، بدون پاسپورت معتبر نمی‌شود.")+r.h;return r}
 if(/(افغان|عراقی|سوری|پاکستانی|تاجیک|ازبک)\S*/.test(n)&&/(خونه|خانه|ملک|پاسپورت|شهروندی|اقامت)/.test(n))return{h:para("شرط خرید ملک و اقامت برای هر ملیت فرق دارد و جواب‌های من بیشتر برای پاسپورت ایرانی آماده شده است. پیش از هر پرداختی، مجاز بودن ملیت خودتان را از ادارهٔ تاپو یا وکیل بپرسید؛ پشتیبانی هم راهنمایی می‌کند.")+supBtns(q),chips:["مراحل خرید خانه","گرفتن وکیل",GEN[1]]};
 if(/(سرباز ?فراری|سربازی نرفتم|خدمت نرفتم|غایب سربازی|مشمول(م| هستم| سربازی))/.test(n)&&!/(ترکیه سربازی|پاسپورت ترکیه|شهروند)/.test(n))return{h:para("برای اقامت ترکیه باید پاسپورت معتبر و ورود قانونی داشته باشید. اگر به‌خاطر سربازی پاسپورتتان صادر یا تمدید نمی‌شود، اول همان را با نظام وظیفه یا کنسولگری روشن کنید و پیش از خرید یا سفر با وکیل صحبت کنید."),chips:["اقامت ترکیه","سربازی در ترکیه","گرفتن وکیل"]};
 if(/(فیلترشکن|فیلتر شکن|vpn|وی پی ان|فیلتر)( |$|ه)/.test(n)&&n.length<45)return{h:para("بیشتر سایت‌ها و شبکه‌های اجتماعی در ترکیه بدون فیلترشکن باز می‌شوند، ولی گاهی بعضی سایت‌ها محدود یا موقت کند می‌شوند."),chips:["اینترنت و سیم‌کارت",...GEN.slice(1,3)]};
 if(/^(برای |واسه )(اجاره|اجاره دادن|سرمایه گذاری)( میخوام\S*| است| باشه)?$/.test(n)&&M.budget)return compose(byTitle("بازده اجاره در استانبول"),null,q);
 if(/^(یه |یک )?(هتل|بلیط|بلیت|پرواز)( خوب| ارزون)? (میخوام|میخواهم|رزرو\S*|بگیر\S*)( کن\S*| کنم)?$/.test(n))return{h:para("رزرو هتل و بلیت کار من نیست و باید از ایرلاین یا سایت رزرو انجام شود. ولی اگر برای بازدید ملک می‌آیید، تاریخ سفرتان را به پشتیبانی بگویید تا بازدیدها را هماهنگ کنند.")+supBtns("برای بازدید به استانبول می‌آیم"),chips:["دیدنی‌های استانبول","سفر از ایران","فرودگاه‌ها"]};
 if(!/[\u0600-\u06ffa-z0-9]/i.test(q))return{h:para(/[?؟]/.test(q)?"سؤالتان نیامد؛ یک بار دیگر بنویسید.":"😊 سؤالی دربارهٔ ترکیه دارید؟"),chips:GEN};
 if(/^(\d+(\.\d+)?) (میلیارد|میلیون) (تومان|تومن)/.test(n)&&!R.irt)return{h:para("نرخ روز تومان الان در دسترس نیست. بودجه را به دلار بنویسید تا دقیق جواب بدهم."),chips:["۲۰۰ هزار دلار دارم","۴۰۰ هزار دلار دارم"]};
 {const m=n.match(/(?:^| )(\d{3}) (?:هزار ?تا|هزارتا|هزار|تا)(?= |$)/);if(m&&!/(دلار|یورو|لیر|تومن|تومان)/.test(n)&&/(خواب|خونه|خانه|چی|واحد|میدن|دارید|میشه)/.test(n)&&n.length<45)return one(m[1]+" هزار دلار دارم")}
 return null}

/* ---------- project adviser: full opinion on one project, then every next question stays on it ---------- */
const FX={code:null,left:0,told:[]};/* project in focus, how many more questions may leave it unnamed, parts already told */
/* average asking price per m2 and gross rent yield (listings, November 2026); same numbers as in general.txt */
const HOOD={sisli:{n:"شیشلی",m:1800,y:[8,8],g:"مرکز تجاری شهر است و مترو، بیمارستان و خرید نزدیک است؛ مستأجر هم زیاد دارد.",b:"شلوغی و کمبود پارکینگ",who:"کسی که زندگی مرکزی یا درآمد اجاره می‌خواهد"},
 besiktas:{n:"بشیکتاش و اتیلر",m:3600,y:[5,5],g:"از بهترین و مرکزی‌ترین محله‌هاست؛ نزدیک بسفر، دانشگاه‌ها و مراکز خرید، و ارزش ملک در آن خوب حفظ می‌شود.",b:"بازده اجاره پایین‌تر از شیشلی",who:"خانواده یا کسی که محلهٔ درجه‌یک و حفظ ارزش می‌خواهد"},
 maslak:{n:"ساریر و ماسلاک",m:3200,y:[5,6],g:"مرکز مالی و برج‌های نو است، مترو دارد و به جنگل و بسفر نزدیک است.",b:"بازده اجارهٔ متوسط؛ روزهای کاری شلوغ و اداری",who:"مدیر و کارمند شرکت‌ها یا خانواده‌ای که برج مدرن نزدیک طبیعت می‌خواهد"}};
const ds=(p,k)=>{const x=(p.desc||[]).find(y=>k.test(y[0]));return x?esc(x[1]):""};
const bn=b=>b===0?"استودیو":["","یک","دو","سه","چهار","پنج","شش"][b]?["","یک","دو","سه","چهار","پنج","شش"][b]+"‌خوابه":fa(b)+" خوابه";
const unitsOf=p=>(p.u||[]).filter(u=>u[4]!=="ng"&&u[3]);
const uTxt=u=>`${bn(u[1])}${u[2]?" "+fa(u[2])+" متری":""}${u[5]&&u[5]!=="—"?"، طبقهٔ "+esc(u[5]):""}: <b>${money(u[3])}</b>`;
const perM=p=>{const a=unitsOf(p).filter(u=>u[2]).map(u=>u[3]/u[2]);return a.length?Math.round(Math.min(...a)/100)*100:0};
const cap=(s,t)=>`<p class="ai-core"><b>${s}:</b> ${t}</p>`,ul=a=>`<ul class="ai-l">${a.map(x=>`<li>${x}</li>`).join("")}</ul>`;
const usdT=v=>grp(Math.round(v/1000)*1000)+" دلار";
const askWa=p=>`<div class="ai-act"><a class="b1" href="${wa("سلام، دربارهٔ پروژهٔ "+p.code+" ("+p.fa+") راهنمایی می‌خواهم.")}" target="_blank" rel="noopener">پرسیدن از مشاور دربارهٔ ${p.code}</a><a class="b2" href="#p/${p.code}">صفحهٔ پروژه</a></div>`;
const firmDel=p=>p.del&&!/(استعلام|تأیید|تایید|پیش‌بینی)/.test(p.del);
const PART={
 price(p){const us=unitsOf(p),m=perM(p),h=HOOD[p.reg];if(!p.min)return para("قیمت روز واحدهای این پروژه هنوز روی سایت ثبت نشده است. متراژ یا تعداد خوابی را که می‌خواهید بگویید تا مشاور قیمت همان واحد را بدهد.");
  return para(`شروع قیمت <b>${money(p.min)}</b> است${R.irt?" (حدود "+conv(p.min)[0].replace(/<\/?b>|حدود /g,"")+")":""}.`)+(us.length>1?ul(us.slice(0,5).map(uTxt)):"")+(p.offer?para("پیشنهاد فعلی: "+esc(p.offer)+"."):"")+para(`هزینه‌های جانبی را هم حدود ${usdT(p.min*.06)} تا ${usdT(p.min*.08)} حساب کنید (۶ تا ۸٪).`)},
 worth(p){const m=perM(p),h=HOOD[p.reg];return PART.price(p)+(m&&h?para(`ارزان‌ترین واحد ثبت‌شده حدود ${grp(m)} دلار برای هر متر است؛ میانگین آگهی‌های ${h.n} حدود ${grp(h.m)} دلار است. این میانگین ساختمان‌های قدیمی را هم دارد و برج نوساز لوکس همیشه بالاتر است؛ پس مقایسهٔ درست، با برج‌های هم‌رده است.`):"")+para("پیش از تصمیم، گزارش ارزیابی رسمی همان واحد را بخواهید؛ هم قیمت را می‌سنجد و هم برای پاسپورت لازم است.")},
 pay(p){if(!p.plan)return para("شرایط قسطی این پروژه روی سایت ثبت نشده است؛ خرید نقدی یا شرایط پرداخت را مشاور برای هر واحد جدا می‌گوید."+(p.gv&&p.gv.m?" برای پاسپورت، دست‌کم ۴۰۰ هزار دلار باید پرداخت شده باشد.":""));
  const d=p.plan.dp,n=p.plan.n,v=p.min;return para(`<b>${fa(d)}٪ پیش‌پرداخت</b> و باقی در <b>${fa(n)} قسط ماهانه</b>.`)+(v?para(`برای واحد ${money(v)}: پیش‌پرداخت حدود <b>${usdT(v*d/100)}</b> و هر قسط حدود <b>${usdT(v*(100-d)/100/n)}</b>. قیمت قسطی گاهی از نقدی بالاتر است؛ جدول قسط همان واحد را کتبی بگیرید.`):"")+(v?para(v*d/100>=4e5?"پیش‌پرداخت به ۴۰۰ هزار دلار می‌رسد؛ زمان شروع پروندهٔ پاسپورت را با وکیل بررسی کنید.":"این پیش‌پرداخت به‌تنهایی به ۴۰۰ هزار دلار لازم برای پاسپورت نمی‌رسد؛ اگر هدفتان پاسپورت است، زمان پرداخت‌ها را با وکیل تنظیم کنید."):"")},
 cz(p){const g=p.gv||{};return para(g.t==="verify"||!g.t?"وضعیت پاسپورت این پروژه هنوز قطعی نیست. "+esc(g.x||""):(g.t==="claim"?"طبق اعلام فروشنده، بله. ":"از نظر قیمت، بله. ")+esc(g.x||""))+para("شرط‌ها: ارزش ارزیابی رسمی و پرداخت بانکی دست‌کم ۴۰۰ هزار دلار، و نفروختن ملک تا ۳ سال. همسر و فرزندان زیر ۱۸ سال هم در پرونده هستند.")+(p.stage==="build"?para("برای اقامت ملکی باید خانه قابل سکونت باشد؛ یعنی در این پروژه معمولاً بعد از تحویل."):"")},
 rent(p){const h=HOOD[p.reg];if(!h)return para("آمار اجارهٔ این محله را ندارم؛ از مشاور اجارهٔ واقعی واحدهای مشابه را بخواهید.");const y=h.y[0]===h.y[1]?`حدود ${fa(h.y[0])}٪`:`${fa(h.y[0])} تا ${fa(h.y[1])}٪`;
  return para(`میانگین بازده ناخالص اجاره در ${h.n} ${y} در سال است. این عدد برای خانهٔ معمولی است؛ در واحد لوکس معمولاً درصد کمتر می‌شود، چون قیمت خرید بالاست.`)+(p.min?para(`یک حساب ساده: برای رسیدن به ۵٪ در سال، واحد ${money(p.min)} باید ماهی حدود <b>${grp(Math.round(p.min*.05/12/50)*50)} دلار</b> اجاره برود. از مشاور بپرسید واحد مشابه الان چند اجاره می‌رود.`):"")+para(p.stage==="build"?"تا زمان تحویل درآمد اجاره ندارید. شارژ، مالیات و ماه‌های خالی را هم کم کنید؛ سود تضمینی وجود ندارد.":"شارژ، مالیات و ماه‌های خالی را هم کم کنید؛ سود تضمینی وجود ندارد.")},
 area(p){const h=HOOD[p.reg],sd={eu:"بخش اروپایی",as:"بخش آسیایی"}[p.side]||"";return para("شهر: "+esc(p.city||"استانبول")+(sd?"، "+sd:"")+".")+para(ds(p,/موقعیت/)||esc(p.area))+(h?para(h.g+" نکتهٔ منفی: "+h.b+"."):"")+para("نشانی دقیق را مشاور هنگام هماهنگی بازدید می‌گوید.")},
 amen(p,n){const AM=window.FI_AMEN||{},al=(p.amen||[]).filter(k=>AM[k]).map(k=>AM[k]);const t=JSON.stringify(p.desc||"")+JSON.stringify(p.facts||"")+al.join("، "),w=["استخر","پارکینگ","سونا","باشگاه","اسپا","سینما"].find(x=>(n||"").includes(x)),yes=w&&(t.includes(w)||w==="باشگاه"&&/مجموعهٔ ورزشی/.test(t));return(al.length&&!w?para("امکانات ثبت‌شده: "+al.join("، ")+"."):"")+(w?para(yes?`بله، ${w} در مشخصات این پروژه هست.`:`${w} در مشخصاتی که روی سایت داریم نوشته نشده؛ از مشاور بپرسید.`):"")+para(ds(p,/امکانات|ویژگی/)||"فهرست امکانات این پروژه را از مشاور بگیرید.")+para("امکانات بیشتر یعنی شارژ ماهانهٔ بیشتر؛ رقم تقریبی شارژ را پیش از خرید بپرسید.")},
 units(p){const us=unitsOf(p);return para(ds(p,/تنوع/)||"فهرست واحدها را از مشاور بگیرید.")+(us.length?para("واحدهایی که قیمتشان روی سایت است:")+ul(us.slice(0,6).map(uTxt)):"")+para("موجودی عوض می‌شود؛ پیش از تصمیم، موجودی روز را بپرسید.")},
 del(p){return para(p.stage==="build"?`پروژه در حال ساخت است. تحویل: <b>${esc(p.del||"در استعلام")}</b>.`:"این پروژه آمادهٔ تحویل است.")+(p.stage==="build"?para((firmDel(p)?"تاریخ را":"این تاریخ هنوز قطعی نیست؛ تاریخ نهایی را")+" همراه با جریمهٔ تأخیر در قرارداد بنویسید و مجوز ساخت و ضمانت تکمیل را ببینید."):"")},
 pros(p){return cap("خوبی‌ها",ul(prosOf(p)))},
 cons(p){return cap("چیزهایی که باید حواستان باشد",ul(consOf(p)))},
 fam(p,n){const b=bedsOf(p).sort((a,c)=>a-c),us=unitsOf(p),m=(n||"").match(/(\d+) ?(?:نفر|تا بچه|بچه|فرزند)/)||[];let need=2;const pc=+m[1]||0;if(pc){const kids=/نفر/.test(m[0])?Math.max(0,pc-2):pc;need=Math.min(4,1+Math.max(1,Math.ceil(kids/2)))}
  const fit=us.filter(u=>u[1]>=need).sort((x,y)=>x[3]-y[3]),t=ds(p,/تنوع/)+" "+(p.facts||[]).map(f=>f[1]).join(" "),has=fit.length||/(دو ?‌?خوابه|سه ?‌?خوابه|چهار|۲\+۱|۳\+۱|۶٫۵\+۱)/.test(t);
  return para(`برای خانوادهٔ شما دست‌کم واحد ${bn(need)} لازم است. `+(fit.length?"در این پروژه، مناسب‌ترین گزینهٔ ثبت‌شده: "+uTxt(fit[0])+".":has?"این پروژه واحد بزرگ‌تر هم دارد، ولی قیمتش روی سایت نیست و باید استعلام شود.":"در این پروژه واحد به این بزرگی روی سایت نیست."))
   +para(p.reg==="besiktas"?"محله آرام و خانوادگی است و به دانشگاه‌ها و مراکز خرید نزدیک است.":p.reg==="maslak"?"محیط برج و اداری دارد، ولی جنگل و بسفر نزدیک است و برای خانوادهٔ شهری مناسب است.":p.reg==="sisli"?"همه‌چیز نزدیک است، ولی محله شلوغ است؛ اگر بچهٔ کوچک دارید سر و صدا و پارکینگ را در بازدید ببینید.":"محله را در بازدید از نظر مدرسه و مترو ببینید.")
   +(C.czOk(p)?para("همسر و فرزندان زیر ۱۸ سال در پروندهٔ پاسپورت همراه شما هستند."):"")+(pc?"":para("چند نفرید و بچه‌ها چند ساله‌اند؟ بگویید تا دقیق‌تر بگویم."))},
 sim(p){const L=simOf(p);if(!L.length)return para("پروژهٔ مشابهی روی سایت نیست.");return para("نزدیک‌ترین پروژه‌ها به "+link(p)+":")+ul(L.map(x=>`${link(x)} · ${esc(x.fa)}: ${diff(p,x)}`))},
 next(p){return para("قدم‌های بعدی برای "+link(p)+":")+`<ol class="ai-l">${["واحد، طبقه و قیمت روز را از مشاور بگیرید.","بازدید حضوری یا تصویری بگذارید.","سند، مجوز ساخت و قرارداد را پیش از بیعانه با وکیل مستقل ببینید.",C.czOk(p)?"گزارش ارزیابی رسمی را بگیرید تا حد ۴۰۰ هزار دلار روشن باشد.":"وضعیت پاسپورت همان واحد را کتبی بپرسید.","پول را فقط بانکی و با رسید پرداخت کنید."].map(x=>`<li>${x}</li>`).join("")}</ol>`+askWa(p)},
 live(p){const h=HOOD[p.reg];return para(h?`برای زندگی، این‌جا مناسب ${h.who} است. ${h.g} نکتهٔ منفی: ${h.b}.`:esc(p.area))+(p.stage==="build"?para("یادتان باشد تا تحویل ("+esc(p.del||"در استعلام")+") باید جای دیگری زندگی کنید."):"")},
 invest(p){return PART.rent(p)+para((p.stage==="build"?"خرید در زمان ساخت می‌تواند ارزان‌تر باشد، ولی ریسک تأخیر دارد. ":"")+"اگر با این ملک پاسپورت بگیرید، تا ۳ سال نباید آن را بفروشید؛ این را در برنامهٔ فروش حساب کنید.")}};
function prosOf(p){const o=[],t=JSON.stringify(p.desc||"")+JSON.stringify(p.facts||""),h=HOOD[p.reg];
 if(h)o.push("محله: "+h.g.replace(/\.$/,""));if((p.gv||{}).t==="ok")o.push("شروع قیمت از حد ۴۰۰ هزار دلاری پاسپورت بالاتر است");else if((p.gv||{}).t==="claim")o.push("فروشنده آن را مناسب پاسپورت اعلام کرده و قیمت‌ها بالای ۴۰۰ هزار دلار است");
 if(p.plan)o.push(`امکان پرداخت قسطی: ${fa(p.plan.dp)}٪ اول و ${fa(p.plan.n)} قسط`);if(/(استخر|اسپا|باشگاه|مجموعهٔ ورزشی)/.test(t))o.push("امکانات مجموعه: "+["استخر","اسپا","باشگاه","مجموعهٔ ورزشی","سینما","رستوران","مرکز خرید","کنسیرج"].filter(x=>t.includes(x)).slice(0,3).join("، "));
 if(/(چشم‌انداز|دید)[^.؛]{0,14}بسفر/.test(t))o.push("چشم‌انداز بسفر یا شهر در واحدهای منتخب");if(/کم‌ارتفاع/.test(t))o.push("ساختمان کم‌ارتفاع با تراس و فضای سبز؛ آرام‌تر از برج");
 const c=P.filter(x=>x.min).sort((a,b)=>a.min-b.min)[0];if(c===p)o.push("پایین‌ترین شروع قیمت بین پروژه‌های سایت");return o.slice(0,5)}
function consOf(p){const o=[],h=HOOD[p.reg];if(!p.min)o.push("قیمت روز هنوز ثبت نشده و باید استعلام شود");if(p.stage==="build")o.push("در حال ساخت است"+(firmDel(p)?"؛ تحویل "+esc(p.del):"؛ تاریخ تحویل هنوز قطعی نیست"));
 if((p.gv||{}).t==="verify")o.push("مناسب بودن برای پاسپورت هنوز تأیید نشده");else if((p.gv||{}).t==="claim")o.push("مناسب بودن برای پاسپورت را وکیل باید برای همان واحد تأیید کند");
 if(!p.plan)o.push("شرایط قسطی روی سایت ثبت نشده");if(h)o.push(h.b);if(/(استخر|اسپا|کنسیرج)/.test(JSON.stringify(p.desc||"")))o.push("امکانات زیاد، شارژ ماهانه را بالا می‌برد");return o.slice(0,5)}
const simOf=p=>P.filter(x=>x!==p).map(x=>{let s=0;if(x.reg===p.reg)s+=3;if(p.min&&x.min)s+=3-Math.min(3,Math.abs(x.min-p.min)/p.min*6);if(!!x.plan===!!p.plan)s+=1;if(C.czOk(x)===C.czOk(p))s+=1;return[x,s]}).sort((a,b)=>b[1]-a[1]).slice(0,2).map(x=>x[0]);
function diff(p,x){const o=[];if(x.reg===p.reg)o.push("همان محله");else o.push("محلهٔ "+esc(x.area));if(x.min&&p.min)o.push(Math.abs(x.min-p.min)<p.min*.03?"قیمت شروع نزدیک":x.min>p.min?"از "+money(x.min)+"، گران‌تر":"از "+money(x.min)+"، ارزان‌تر");else if(!x.min)o.push("قیمت با استعلام");if(x.plan&&!p.plan)o.push("قسطی دارد");if(!x.plan&&p.plan)o.push("قسطی ثبت نشده");if(x.plan&&p.plan&&x.plan.n!==p.plan.n)o.push(fa(x.plan.n)+" قسط");return o.join("، ")}
const ASPQ={price:"قیمت و هزینه‌هایش",pay:"قسط‌هایش چقدر می‌شود؟",cz:"با این پاسپورت می‌گیرم؟",rent:"اجاره‌اش چقدر می‌ارزد؟",area:"محله‌اش چطور است؟",amen:"چه امکاناتی دارد؟",units:"چه واحدهایی دارد؟",del:"کی تحویل می‌دهند؟",cons:"ضعف‌هایش چیست؟",fam:"برای خانوادهٔ من مناسب است؟",sim:"پروژهٔ مشابه نشان بده",next:"قدم بعدی چیست؟",worth:"این قیمت می‌ارزد؟"};
const ORDER=["fam","pay","rent","next","sim","cons","units","area","cz","worth","del","amen"];
const pChips=(p,k)=>ORDER.filter(x=>x!==k&&!FX.told.includes(x)&&!(x==="pay"&&!p.plan)&&!(x==="worth"&&!p.min)).slice(0,4).map(x=>ASPQ[x]);
function focus(p){if(FX.code!==p.code){FX.code=p.code;FX.told=[];FX.full=0}FX.left=6;M.code=p.code;CH.wiz=null}
function part(p,k,n,pre){focus(p);FX.told.push(k);return{h:`<p class="ai-pj">${link(p)} · ${esc(p.fa)}</p>`+(pre||"")+PART[k](p,n),chips:pChips(p,k),topic:"p:"+p.code,facet:k}}
/* the whole opinion */
function opinion(p,n){const again=FX.code===p.code&&FX.full;focus(p);FX.full=1;if(!again)FX.told=["price","pros"];const h=HOOD[p.reg],m=C.match&&C.match(p),g=p.gv||{};
 const verdict=(h?`بیشتر مناسب این خریدار است: ${h.who}. `:"")+(g.t==="ok"?"برای پاسپورت هم از نظر قیمت مناسب است.":g.t==="claim"?"فروشنده آن را مناسب پاسپورت اعلام کرده است.":"اگر هدفتان فقط پاسپورت است، اول قیمت و وضعیتش باید روشن شود.")+(p.stage==="build"?" چون در حال ساخت است، برای کسی که همین حالا خانه می‌خواهد مناسب نیست.":"");
 const goals=["برای زندگی","برای اجاره","برای پاسپورت",p.plan?ASPQ.pay:ASPQ.next];
 if(again&&!/(کامل|مفصل|دستیار)/.test(n||""))return{h:`<p class="ai-pj">${link(p)} · ${esc(p.fa)}</p>`+para(verdict)+para("تصمیم به هدف شما بستگی دارد؛ این را برای زندگی، اجاره یا پاسپورت می‌خواهید؟")+askWa(p),chips:goals,topic:"p:"+p.code,facet:"all"};
 return{h:`<p class="ai-pj">${link(p)} · <b>${esc(p.fa)}</b><br><small>${esc(p.area)}</small></p>`+cap("نظر من",verdict)
  +(m&&m.s?para(`با سلیقه و بودجه‌ای که در حسابتان ثبت کرده‌اید <b>${fa(m.s)}٪</b> جور است.`):"")
  +cap("قیمت",(p.min?`از <b>${money(p.min)}</b>`:"با استعلام")+(p.plan?`؛ ${fa(p.plan.dp)}٪ پیش‌پرداخت و ${fa(p.plan.n)} قسط ماهانه`+(p.min?` (هر قسط حدود ${usdT(p.min*(100-p.plan.dp)/100/p.plan.n)})`:""):"")+(p.min?`. هزینهٔ جانبی حدود ${usdT(p.min*.06)} تا ${usdT(p.min*.08)}`:"")+".")
  +(ds(p,/تنوع/)?cap("واحدها",ds(p,/تنوع/)):"")+cap("تحویل",esc(p.del||"در استعلام")+".")
  +(h?cap("اجاره",`میانگین بازده محله ${h.y[0]===h.y[1]?"حدود "+fa(h.y[0]):fa(h.y[0])+" تا "+fa(h.y[1])}٪ در سال؛ در واحد لوکس معمولاً کمتر.`):"")
  +PART.pros(p)+PART.cons(p)+para("این ملک را برای زندگی، اجاره یا پاسپورت می‌خواهید؟ بگویید تا دقیق‌تر راهنمایی کنم.")+askWa(p),chips:goals,topic:"p:"+p.code,facet:"all"}}
const SECRETF=/(^|\s)(اسم(ش|ه)?|نام(ش)?)( |$)|کی (ساخته|میسازه)|(سازنده|سازندش|شرکت سازنده)|(کدوم|کدام|چه) (شرکت|برند)|مال کی|(ادرس|نشانی|لوکیشن|موقعیت دقیق)|کجاست دقیق|دقیقا کجا|(گوگل مپ|google map|نقشه)/;
const ASPECT=[["next",/(قدم بعد|مرحله بعد|چیکار کنم|چطور (بخرم|رزرو|بگیرم)|میخوامش|میخرمش|رزرو|بازدید|ببینمش|از کجا شروع|اقدام)/],["sim",/(مشابه|شبیه|جایگزین|مقایسه|گزینه دیگه|بهتر از این|مثل این)/],["fam",/(خانواد|بچه|فرزند|همسر|زنم|شوهرم|\d+ ?نفر)/],
 ["cons",/(ضعف|بدی|ایراد|عیب|مشکل|ریسک|خطر|منفی|حواسم)/],["pros",/(خوبی|مزیت|نقاط قوت|قوت)/],["worth",/(می ?ارز|ارزش|گرون|گران|منصفانه|ارزون|قیمت خوب|تخفیف داره)/],["pay",/(قسط|اقساط|پیش ?پرداخت|شرایط پرداخت|پرداختش|نقدی)/],
 ["rent",/(اجار|بازده|درامد)/],["invest",/(سرمایه|سود|رشد|فروش)/],["cz",/(پاسپورت|شهروندی|تابعیت|اقامت)/],["del",/(تحویل|اماده میشه|کی تموم|کی اماده|ساخته شده|در حال ساخت)/],["amen",/(امکانات|استخر|پارکینگ|باشگاه|سونا|شارژ|ایدات)/],
 ["units",/(واحد|متراژ|چند متر|خواب|طبقه|منظره|ویو|پلان)/],["area",/(محله|منطقه|موقعیت|مترو|مدرسه|نزدیک|کجاست|اطراف|دسترسی)/],["price",/(قیمت|چنده|چند است|هزینه|چقدر)/],["live",/(زندگی|سکونت|بشینم)/]];
const ALLQ=/(نظر|توضیح|معرفی|جزییات|جزئیات|اطلاعات|بگو|چطور|خوبه|بررسی|تحلیل|درباره|راجع|پیشنهاد میکنی|بخرم|بگیرم|ارزش خرید)/;
const REFW=/(^| )(این|اون|همین|همون|اینو|اونو|اینجا|ایشون)( |$)|(پروژه|واحد|محله|قیمت|قسط|اقساط|اجاره|ضعف|خوبی|تحویل|امکانات|بازده|هزینه|متراژ)(ه?ا?ی?)?ش( |$)/;
/* words that show the question is about the law in general, not about the project */
const LAWQ=/(^(قیمت |نرخ )?(دلار|لیر|یورو|تومن|طلا|ارز)|هزینه زندگی|ترکیه|تمدید|دانشجو|تحصیل|مجوز کار|کیملیک|ازدواج|طلاق|رد شد|اخراج|مدارک|مدرک|سربازی|گواهینامه|بیمه|مالیات|وکیل|نوتر|وکالت|چقدر طول|چند ماه|شهر |بهترین محله|کدوم محله|کدام محله|پروژه ?ها|زیر \d|لیست|چندتا|ارزون ?ترین|ارزان ?ترین|گرون ?ترین)/;
function focusQ(q,n0){const n=n0.replace(/آ/g,"ا"),cs=[...n.matchAll(/tr ?(\d{1,3})(?!\d)/g)].map(m=>"TR-"+m[1].padStart(3,"0")).filter((x,i,a)=>a.indexOf(x)===i);
 if(cs.length>1)return null;let p=cs[0]&&P.find(x=>x.code===cs[0]);if(cs[0]&&!p)return null;const named=!!p;
 if(!p){if(!FX.code||FX.left<=0)return null;p=P.find(x=>x.code===FX.code);if(!p)return null;FX.left--}
 const ref=named||REFW.test(n),short=n.split(" ").length<=9;
 if(SECRETF.test(n)&&(ref||short)&&!/(سند|پاسپورت|کیملیک|به نام|نقشه راه|شما|خودت|اسمت)/.test(n)){if(/^کجاست$/.test(n))return part(p,"area",n);focus(p);return projects("",norm("نام واقعی پروژه "+p.code),[])}
 if(!named){
  if(/^((اره|بله|باشه|خب|اوکی) ?)*(بیشتر( توضیح\S*( بده)?| بگو)?|ادامه( بده)?|توضیح بیشتر|دیگه چی|بگو)$/.test(n)||/^(اره|بله)$/.test(n)){const k=ORDER.find(x=>!FX.told.includes(x)&&!(x==="pay"&&!p.plan));if(k)return part(p,k,n)}
  if(/^(خلاصه|ساده|کوتاه)|^(نفهمیدم|متوجه نشدم|یعنی چی)$/.test(n))return{h:para(`خلاصهٔ ${link(p)}: ${esc(p.fa)} در ${esc(p.area)}؛ ${p.min?"از "+money(p.min):"قیمت با استعلام"}؛ تحویل ${esc(p.del||"در استعلام")}؛ ${C.czOk(p)?"از نظر قیمت مناسب پاسپورت":"وضعیت پاسپورت در حال بررسی"}.`),chips:pChips(p,""),topic:"p:"+p.code}}
 const am=amounts(n).filter(a=>a.c||a.mul).map(toUsd).filter(v=>v>=2e4)[0];
 if(am&&p.min&&(ref||short&&/(دارم|داریم|بودجه|پول|با |میرسه|کافی|میشه)/.test(n))&&!(!named&&/(پروژه ?ها|پروژه (زیر|تا))/.test(n))){focus(p);M.budget=am;const us=unitsOf(p).filter(u=>u[3]*1.06<=am).sort((a,b)=>b[3]-a[3]),dp=p.plan?p.min*p.plan.dp/100:0;
  return{h:`<p class="ai-pj">${link(p)} · ${esc(p.fa)}</p>`+(am>=p.min*1.06?para("بله، با "+money(am)+" و با حساب هزینه‌های جانبی، این پروژه در بودجه‌تان هست.")+(us.length?ul(us.slice(0,3).map(uTxt)):""):am>=p.min?para("بودجه به قیمت شروع می‌رسد، ولی هزینه‌های جانبی (حدود "+usdT(p.min*.06)+" تا "+usdT(p.min*.08)+") را پوشش نمی‌دهد."):para(money(am)+" از شروع قیمت این پروژه ("+money(p.min)+") کمتر است.")+(dp&&am>=dp?para(`ولی به پیش‌پرداخت می‌رسد: حدود ${usdT(dp)} اول و هر ماه حدود ${usdT((p.min-dp)/p.plan.n)}.`):"")+(am<p.min&&!(dp&&am>=dp)?para(status(am)):"")),chips:pChips(p,"price"),topic:"p:"+p.code,facet:"budget"}}
 if(!ref&&(!short||LAWQ.test(n)))return null;if(named&&/(مقایسه|با هم)/.test(n)&&/(پروژه ?ها)/.test(n))return null;
 if(!named&&LAWQ.test(n)&&!/(این پروژه|این واحد|همین پروژه)/.test(n))return null;
 for(const[k,r]of ASPECT)if(r.test(n))return part(p,k,n);
 if(named||ref&&ALLQ.test(n)||/^(نظرت چیه|نظرت|خوبه|چطوره|بخرم|بگیرمش|بخرمش|پیشنهاد میکنی|توضیح بده|کامل توضیح بده|معرفی کن)$/.test(n))return opinion(p,n);
 return null}

/* ---------- main ---------- */
const other=()=>({h:para("تخصص من ترکیه است و دربارهٔ کشورهای دیگر جواب دقیق نمی‌دهم. اگر بین ترکیه و جای دیگری شک دارید، بگویید هدفتان سفر، زندگی یا سرمایه است تا مزیت‌ها و ضعف‌های ترکیه را بگویم."),chips:["مزایا و معایب زندگی در ترکیه",...GEN.slice(0,2)]});
const FOLLOW=/^(و |پس |خب |حالا |بعد |اگه |اگر )?(برای |واسه |مال )?(این|اون|همین|همون|اونم|اینم|همسر\S*|بچه\S*|خانواده\S*|چی|چطور|چقدر|کی|کجا|چرا|بیشتر|ادامه|مدارکش|هزینش|هزینه\S*|قیمتش|مهلتش|چند)(?= |$)/;
function detect(n){for(const[k,r]of TPL){const m=n.match(r);if(m)return{f:k,rest:m.slice(1).join(" "),tpl:1}}
 if(NQK[n])return{f:NQK[n],rest:"",tpl:0,follow:1};
 for(const[k,r]of FAC){const m=n.match(r);if(m)return{f:k,rest:(n.slice(0,m.index)+" "+n.slice(m.index+m[0].length)).trim(),hit:m[0],tpl:0}}
 return{f:null,rest:n}}
function one(q){const was=M.t;if(!was)M.sub=null;if(!CH.deep){CH.use=CH.pend;CH.pend=null}CH.deep=(CH.deep||0)+1;let r;try{r=one0(q)}finally{CH.deep--}
 const n=norm(q),e=named(n);if(M.t&&M.t!==was||!M.sub&&M.t){const k=subT(M.t);if(k)M.sub=k}if((e==="cz"||e==="ik")&&M.sub!=="cg"&&(!M.t||["cz","ik","buy",null].includes(subT(M.t))))M.sub=e;
 return r}
function one0(q){
 const n=norm(q);if(!n)return{h:para("سؤالتان را بنویسید؛ مثلاً «با ۴۰۰ هزار دلار پاسپورت می‌گیرم؟»"),chips:GEN};
 let r=safe(n);if(r)return r;
 const G=greet(q);if(G.cut){if(!G.r)return talk(q,n)||{h:para(G.g?hi():"بفرمایید، در خدمتم."),chips:GEN};const x=one(G.r);if(G.g&&x.h&&!CH.hi)x.h=para("سلام!")+x.h;CH.hi=1;return x}
 if(!M.phone&&(r=focusQ(q,n)))return r;
 if(!M.phone&&!CH.wiz&&!CO.test(n)&&(r=ctx(q,n)))return r;
 r=!M.phone&&chat(q,n)||talk(q,n);if(r)return r;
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
 const DS=DOC.filter(d=>d.t.d==="gen"&&/^(شیشلی|بشیکتاش|کادیکوی|ساریر|کاغذخانه|باشاک|بیلیک|اسنیورت|باکرکوی|اسکودار|بی‌اوغلو|آنتالیا|ازمیر|آنکارا)/.test(d.t.t)&&d.np.some(k=>k.length>3&&(" "+n+" ").includes(" "+k+" ")));
 if(!D.tpl&&DS.length>1&&!/(ثبت|انتقال|کارت)/.test(n))return{h:DS.slice(0,3).map(d=>`<p class="ai-core"><b>${esc(d.t.t)}:</b> ${d.t.a}</p>`).join("")+para(/(سرمایه|اجاره|سود|بازده)/.test(n)?"برای درآمد اجاره، منطقهٔ ارزان‌تر با تقاضای زیاد معمولاً بازده بهتری دارد؛ برای حفظ ارزش، منطقهٔ مرکزی و کمیاب.":"اگر هدف (زندگی، اجاره یا پاسپورت) و بودجه را بگویید، دقیق‌تر مقایسه می‌کنم."),chips:["بازده اجاره در استانبول","قیمت خانه در استانبول","پروژه‌های سایت را نشان بده"],topic:"compare"};
 /* topic */
 let s=search(D.tpl?D.rest:n),f=D.f;
 if(!D.tpl&&f&&!D.follow){if(M.t&&!qtok(D.rest).o.length&&!qtok(D.rest).unk.length)return compose(anchor(),f,q);
  if(!qtok(D.rest).o.length&&!/(مدارک|هزینه|خرج)/.test(n))return D.f==="passport"?compose(A.T.find(t=>t.d==="passp"),null,q):WHICH(f);
  const s2g=search(D.rest),s2n=search(D.rest,t=>t.d!=="gen"),s2=s2n.list[0]&&s2n.cov>=Math.min(.6,s2g.cov-.2)?s2n:s2g,b=s.list[0],hw=qtok(D.hit||"").o;
  const absorbed=b&&hw.length&&hw.every(w=>(b.d.W.get(w)||0)>=2)&&b.cv>.42;
  if(absorbed)f=null;else if(s2.o.length)s=s2;else if(M.t){return compose(anchor(),f,q)}}
 if(D.tpl){const exact=DOC.find(d=>d.nt===norm(D.rest));if(exact)return compose(exact.t,D.f,q)}
 if(D.follow)return M.t?compose(anchor(),f,q):WHICH(f);
 const b=s.list[0],info=s.o.length+s.unk.length,w0=s.o.filter(w=>w!=="ترکیه");
 if(w0.length&&!s.unk.length&&w0.every(w=>ROOT[w]===ROOT[w0[0]])&&ROOT[w0[0]]&&!(M.t&&FOLLOW.test(n)))return compose(byTitle(ROOT[w0[0]]),f,q);
 if(M.t&&(FOLLOW.test(n)||f)&&info<=1&&(!b||b.cv<.99||b.s<8)){
  if(f)return compose(anchor(),f,q);
  const w=s.o.concat(s.unk).join(" ");const s3=search(M.t.t+" "+w);if(s3.list[0]&&s3.list[0].s>7&&s3.list[0].d.t!==M.t)return compose(s3.list[0].d.t,null,q)}
 if(b&&(b.cv>=.62&&b.s>5||b.cv>=.45&&b.s>11||b.cv>=.33&&b.s>16||b.cv>=.4&&b.s>9&&(!s.list[1]||b.s>s.list[1].s*1.35))){
  /* two very different topics equally close: ask once */
  const c=s.list[1];
  if(info===1&&b.s<8&&c&&c.s>b.s*.93&&!f){const o=s.list.slice(0,3).map(x=>x.d.t.t);return{h:para("دربارهٔ کدام می‌خواهید بدانید؟"),chips:o.concat(GEN[3])}}
  return compose(b.d.t,f,q)}
 if(/(یونان|دبی|کانادا|آلمان|المان|قبرس|اسپانیا|پرتغال|انگلیس|امریکا|آمریکا|گرجستان|عمان)/.test(n)&&!/ترکیه/.test(n))return other();
 const near=s.list.filter(x=>x.cv>.3&&x.s>5&&s.unk.length<=s.o.length&&(x.d.W.size&&s.o.some(w=>x.d.tt.includes(w)))).slice(0,3).map(x=>x.d.t.t);
 return{miss:1,h:para(near.length?"جواب دقیق این را مطمئن نیستم و حدس نمی‌زنم. منظورتان یکی از این‌هاست؟":"جواب مطمئنی برای این ندارم و نمی‌خواهم حدس بزنم. سؤال را کمی دقیق‌تر بنویسید (مثلاً نوع اقامت، شهر یا بودجه) یا از پشتیبانی بپرسید.")+(near.length?"":supBtns(q)),chips:near.length?near.concat(GEN[3]):GEN}}
function reply(q){const typed=q;q=fix(q);WAQ=[q,typed];const sf=safe(norm(typed));if(sf)return Promise.resolve(sf);
 /* several questions in one message */
 let seg=q.split(/[؟?\n]+/).map(x=>x.trim()).filter(Boolean);if(seg.length>1&&!/[؟?]\s*$/.test(q)&&qtok(seg[seg.length-1]).o.length<3)seg=[seg.slice(0,-1).join("؟ ")+" "+seg[seg.length-1]];
 const parts=seg.filter((x,i)=>qtok(x).o.length+amounts(norm(x)).length>0||i>0&&(BARE.some(y=>y[1].test(norm(x)))||detect(norm(x)).f));
 let r;CH.last=M.t;
 if(parts.length>1&&parts.length<5&&!/[\d۰-۹]{10}/.test(q)){const a=parts.slice(0,3).map(p=>[p,one(p)]).filter(x=>!x[1].miss&&!x[1].wait);
  const ids=new Set();const u=a.filter(x=>{const k=x[1].topic+"/"+(x[1].facet||"");if(x[1].topic&&ids.has(k))return false;ids.add(k);return true});
  if(u.length>1)r={h:u.map(x=>`<p class="ai-q">${esc(x[0])}؟</p>`+x[1].h).join(""),chips:u[u.length-1][1].chips,topic:u.map(x=>x[1].topic).join("+"),facet:u[0][1].facet};else if(u.length)r=u[0][1]}
 r=r||one(q);
 if(r.topic||r.miss&&!CH.say)CH.say=q;
 if(M.sup&&!r.chips)r.chips=GEN.slice(0,3);
 return r.wait||Promise.resolve(r)}
const mask=q=>dig(q).replace(/[a-zA-Z]?\d[\d\s-]{7,}\d/g,"•••").slice(0,300);
return{latin,fix,focus:c=>{const p=P.find(x=>x.code===c);if(p)focus(p)},reply,one,hi,mask,GEN,M,search,norm,amounts}};
