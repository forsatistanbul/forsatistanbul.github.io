/* The guide page learn/ in five languages. Called by tools/build-pages.js, which passes its helpers.
   The texts of the first two parts come from js/learn-tour.js (TX), so the page and the guide on the site always say the same.
   The film is vid/learn-{language}.mp4 with img/learn/poster-{language}.webp; it is downloaded only after pressing play. Raise VER whenever the films or posters change. */
const VER=5;
const fs=require("fs"),path=require("path");
module.exports=function({root,BASE,LANGS,W,T,esc,fa,frame,STEPS,urls}){
const src=fs.readFileSync(path.join(root,"js/learn-tour.js"),"utf8");
const TX=Function("return "+src.match(/const TX=(\{[\s\S]*?\})\[L\];/)[1])();
const MINI=Function("return "+src.match(/const MINI=(\{[\s\S]*?\});/)[1])();
const mini=(k,up)=>MINI[k].replace(/\{r\}/g,up).replace("{n}","$418,900");
const miniCss=fs.readFileSync(path.join(root,"css/learn.css"),"utf8").match(/\/\* mini \*\/([\s\S]*?)\/\* \/mini \*\//)[1];
const X={
fa:{h:"آشنایی با فرصت استانبول",d:"در چهار بخش کوتاه ببینید سایت چطور کار می‌کند، ماشین‌حساب چیست، خرید با ما چه مراحلی دارد و ما چه شرکتی هستیم.",
 v:"ویدیوی راهنما",vd:"حدود یک دقیقه، با صدای فارسی",go:"نشانم بده، روی خود سایت",
 L:["کار با سایت","ماشین‌حساب","خرید با ما، قدم‌به‌قدم","ما چه شرکتی هستیم؟"],
 ex:"یک مثال: خانهٔ ۴۰۰ هزار دلاری",exn:"این عددها تقریبی است. هزینه‌های لیری با نرخ روز تغییر می‌کند و ماشین‌حساب سایت عدد همان لحظه را نشان می‌دهد.",
 w0:["پیش از خرید","در واتساپ پیام می‌دهید و بودجه و هدفتان را می‌گویید. چند گزینهٔ دقیق پیشنهاد می‌دهیم و بازدید حضوری یا تصویری زنده می‌گذاریم. اگر نمی‌توانید سفر کنید، خرید با وکالت‌نامهٔ رسمی هم انجام می‌شود."],w1:"از انتخاب تا کلید",
 w2:["بعد از خرید","در اجاره، قبوض، بیمه، تمدید اقامت و فروش دوباره هم کنارتان هستیم."],
 pay:["پرداخت امن","هیچ پولی را به حساب شخصی واریز نکنید. پرداخت فقط به حساب رسمی سازنده یا فروشنده انجام می‌شود."],
 no:["چه چیزی را قول نمی‌دهیم","گرفتن اقامت یا شهروندی، زمان قطعی پرونده و سود سرمایه‌گذاری را تضمین نمی‌کنیم. تصمیم نهایی با ادارات ترکیه است."],
 code:["چرا پروژه‌ها کد دارند؟","هر پروژه با کدی مثل TR-001 معرفی می‌شود. نام سازنده و نشانی دقیق را در مشاوره می‌گوییم."],wa:"سؤالم را در واتساپ می‌پرسم",wm:"سلام، صفحهٔ راهنمای سایت را دیدم و سؤال دارم."},
en:{h:"How the Forsat Istanbul website works",d:"Four short parts: using the site, the calculator, the steps of buying with us, and who we are.",
 v:"Guide video",vd:"About one minute, with an English voice",go:"Show me on the site",
 L:["Using the site","The calculator","Buying with us, step by step","Who are we?"],
 ex:"An example: a $400,000 home",exn:"These figures are approximate. Costs in lira change with the exchange rate, and the calculator on the site shows the figure of the moment.",
 w0:["Before you buy","You message us on WhatsApp with your budget and goal. We suggest a few precise options and arrange a visit in person or by live video. If you cannot travel, the purchase can be done with an official power of attorney."],w1:"From choice to key",
 w2:["After you buy","We also help with renting out, bills, insurance, residence renewal and resale."],
 pay:["Safe payment","Never pay money into a personal account. Payment goes only to the official account of the developer or seller."],
 no:["What we do not promise","We do not guarantee residence, citizenship, exact processing times or investment profit. The final decision is with the Turkish authorities."],
 code:["Why do projects have codes?","Each project is shown with a code such as TR-001. We give the developer's name and exact address in consultation."],wa:"Ask my question on WhatsApp",wm:"Hello, I saw the site guide and have a question."},
tr:{h:"Forsat İstanbul sitesi nasıl çalışır?",d:"Dört kısa bölüm: siteyi kullanmak, hesaplayıcı, bizimle satın alma adımları ve biz kimiz.",
 v:"Rehber videosu",vd:"Yaklaşık bir dakika, Türkçe seslendirme",go:"Site üzerinde göster",
 L:["Siteyi kullanmak","Hesaplayıcı","Adım adım bizimle satın alma","Biz kimiz?"],
 ex:"Örnek: 400.000 dolarlık bir ev",exn:"Bu rakamlar yaklaşıktır. Lira cinsinden masraflar kura göre değişir; sitedeki hesaplayıcı o anki rakamı gösterir.",
 w0:["Satın almadan önce","WhatsApp'tan bütçenizi ve amacınızı yazarsınız. Birkaç net seçenek önerir, yerinde veya canlı görüntülü gezi ayarlarız. Seyahat edemiyorsanız satın alma resmî vekâletnameyle de yapılabilir."],w1:"Seçimden anahtara",
 w2:["Satın aldıktan sonra","Kiraya verme, faturalar, sigorta, oturum yenileme ve yeniden satışta da yanınızdayız."],
 pay:["Güvenli ödeme","Kişisel hesaba asla para yatırmayın. Ödeme yalnızca müteahhidin veya satıcının resmî hesabına yapılır."],
 no:["Neyin sözünü vermiyoruz?","Oturum, vatandaşlık, kesin süre veya yatırım kârı garanti etmiyoruz. Son karar Türk makamlarınındır."],
 code:["Projelerin neden kodu var?","Her proje TR-001 gibi bir kodla gösterilir. Müteahhidin adını ve tam adresi danışmanlıkta veririz."],wa:"Sorumu WhatsApp'tan sorayım",wm:"Merhaba, rehber sayfasını gördüm ve bir sorum var."},
ar:{h:"كيف يعمل موقع فرصت إسطنبول؟",d:"أربعة أقسام قصيرة: استخدام الموقع، والحاسبة، وخطوات الشراء معنا، ومن نحن.",
 v:"فيديو الدليل",vd:"نحو دقيقة ونصف، بصوت عربي",go:"أرني على الموقع نفسه",
 L:["استخدام الموقع","الحاسبة","الشراء معنا خطوة بخطوة","من نحن؟"],
 ex:"مثال: بيت بسعر 400 ألف دولار",exn:"هذه الأرقام تقريبية. التكاليف بالليرة تتغيّر مع سعر الصرف، وتعرض حاسبة الموقع رقم اللحظة.",
 w0:["قبل الشراء","تراسلنا على واتساب وتذكر ميزانيتك وهدفك. نقترح خيارات محددة ونرتّب زيارة حضورية أو بالفيديو المباشر. وإن تعذّر السفر يتم الشراء بوكالة رسمية."],w1:"من الاختيار حتى المفتاح",
 w2:["بعد الشراء","نساعدك أيضًا في التأجير والفواتير والتأمين وتجديد الإقامة وإعادة البيع."],
 pay:["الدفع الآمن","لا تحوّل أي مبلغ إلى حساب شخصي. الدفع يكون فقط إلى الحساب الرسمي للمطوّر أو البائع."],
 no:["ما الذي لا نعد به؟","لا نضمن الإقامة أو الجنسية أو مدة محددة للملف أو ربح الاستثمار. القرار النهائي للجهات التركية."],
 code:["لماذا للمشاريع رموز؟","يُعرض كل مشروع برمز مثل TR-001. نذكر اسم المطوّر والعنوان الدقيق في الاستشارة."],wa:"أطرح سؤالي على واتساب",wm:"مرحبًا، شاهدت صفحة الدليل ولدي سؤال."},
zh:{h:"Forsat Istanbul 网站导览",d:"四个简短部分：如何使用网站、计算器、购房步骤，以及我们是谁。",
 v:"导览视频",vd:"约一分钟，中文语音讲解",go:"在网站上演示",
 L:["如何使用网站","计算器","一步一步购房","我们是谁？"],
 ex:"示例：40 万美元的房子",exn:"以上为大约数字。里拉费用随汇率变化，网站计算器显示即时数字。",
 w0:["购房之前","您在 WhatsApp 上告诉我们预算和目的。我们推荐几个合适的选项，并安排实地或实时视频看房。如无法前往，也可通过正式授权委托书完成购买。"],w1:"从选房到拿钥匙",
 w2:["购房之后","我们还协助出租、账单、保险、居留续期和转售。"],
 pay:["安全付款","切勿把钱汇入个人账户。款项只付至开发商或卖方的正式账户。"],
 no:["我们不承诺什么","我们不保证获得居留或国籍、具体办理时间或投资收益。最终决定权在土耳其政府部门。"],
 code:["为什么项目用编号？","每个项目都以 TR-001 这样的编号展示。开发商名称和准确地址在咨询时提供。"],wa:"在 WhatsApp 上提问",wm:"您好，我看了网站导览，有一个问题。"}};
const VAL=[["صداقت در قیمت","قیمت مستقیم سازنده و همهٔ هزینه‌های جانبی، پیش از هر تصمیم."],["فقط مسیر قانونی","بررسی سند و مجوزها توسط وکیل دارای مجوز، پیش از هر پرداخت."],["همراهی فارسی‌زبان","از مشاوره تا محضر و اداره ثبت، همه‌چیز به زبان خودتان."],["بعد از خرید هم کنارتان","اجاره، قبوض، بیمه، تمدید اقامت و فروش مجدد ملک."]];
const ABOUT="ما تیمی فارسی‌زبان در استانبول هستیم که خرید ملک، شهروندی و اقامت ترکیه را برای خانواده‌های ایرانی ساده و امن می‌کنیم. پروژه‌ها را خودمان بررسی می‌کنیم، قیمت را مستقیم از سازنده می‌گیریم و هر قدم را با زبان خودتان توضیح می‌دهیم.";
/* the same sum the calculator makes with its default costs */
const COST=[["قیمت ملک",400000],["انتقال سند (تاپو) ۴٪",16000],["گزارش ارزیابی رسمی (تقریبی)",1500],["ترجمه، محضر و وکالت",700],["هزینهٔ اداری ثبت",650],["بیمهٔ زلزله (DASK)",50]];
const IC={site:["search","chat","tag","bank","building","star","scale","calc","receipt","pen","bulb","key","headset"],calc:["calc","passport","deed","kimlik","receipt","bank","chart"],
 work:["building","receipt","bank","pen","brief","deed","passport"],about:["tag","scale","chat","key","search","bank","bulb"]};
const CSS=`<style>${miniCss}
main.learn{max-width:1180px;padding-top:34px}
main.learn .top{display:grid;grid-template-columns:clamp(230px,calc((100vh - 130px)*.5625),380px) minmax(0,1fr);grid-template-areas:"v t" "v c";grid-template-rows:auto 1fr;gap:20px 48px;align-items:start}
main.learn .hi{grid-area:t;padding-top:14px}
main.learn h1{margin:0 0 8px;font-size:clamp(28px,4.6vw,46px);line-height:1.4}
main.learn .hi p{margin:0;font-size:17px;max-width:620px}
main.learn #video{grid-area:v;padding:0;margin:0;scroll-margin-top:84px}
main.learn #video video{display:block;width:100%;height:auto;aspect-ratio:9/16;object-fit:contain;border-radius:26px;background:#04121b;box-shadow:0 34px 70px -34px rgba(4,30,40,.75)}
main.learn #video video:fullscreen{border-radius:0;aspect-ratio:auto;width:100%;height:100%;box-shadow:none}
main.learn #video .m{margin:10px 0 0;text-align:center}
main.learn .toc{grid-area:c;display:grid;grid-template-columns:1fr 1fr;gap:14px;padding:0;margin:0;list-style:none}
main.learn .toc li{margin:0}
main.learn .toc a{display:block;height:100%;padding:10px 10px 14px;border-radius:24px;background:var(--card);border:1px solid var(--line);color:var(--ink);--lk:var(--ink);font-weight:700;font-size:16.5px;line-height:1.6;text-align:center;text-decoration:none;transition:transform .5s cubic-bezier(.2,.9,.25,1),box-shadow .5s!important}
main.learn .toc a:hover{transform:translateY(-5px);box-shadow:0 22px 40px -24px rgba(11,122,115,.8)}
main.learn .toc .mn{width:100%;height:142px;margin-bottom:10px}
main.learn .n{flex:none;width:42px;height:42px;border-radius:50%;display:grid;place-items:center;background:#0b7a73;color:#fff;--lk:#fff;font-size:18px;font-weight:700;line-height:1}
main.learn section.pt{margin-top:46px;padding:28px;border-radius:32px;background:var(--card);border:1px solid var(--line);scroll-margin-top:84px}
main.learn .pt>h2{display:flex;align-items:center;gap:14px;margin:0 0 20px;font-size:clamp(21px,3.4vw,30px);line-height:1.5}
main.learn .pt>h2 .mn{width:112px;height:76px;margin-inline-start:auto}
main.learn .pt>h2 .mn-bars strong{display:none}
main.learn .cards{display:flex;flex-wrap:wrap;gap:12px;padding:0;margin:0 0 16px;list-style:none}
main.learn .cards li{flex:1 1 min(100%,310px);display:flex;align-items:flex-start;gap:14px;margin:0;padding:16px;border-radius:22px;background:rgba(44,196,182,.09)}
main.learn .cards img{flex:none;width:58px;height:58px}
main.learn .cards h3{margin:0 0 3px;padding:0;border:0;font-size:16.5px;line-height:1.6}
main.learn .cards p{margin:0;font-size:15px;line-height:1.85;color:var(--ans,var(--mut));--lk:var(--ans,var(--mut))}
main.learn .ex{padding:20px;border-radius:22px;border:1px solid var(--line);margin-bottom:16px}
main.learn .ex h3{margin:0 0 6px;border:0;padding:0}
main.learn .ex td{border-width:0 0 1px;background:none}main.learn .ex td:last-child{text-align:end;white-space:nowrap}
main.learn .ex tr:last-child td{border-bottom:0;font-weight:800;color:var(--acc);--lk:var(--acc);font-size:17px}
main.learn .lead{margin:0 0 16px;max-width:900px}
main.learn .up{opacity:.25;transform:translateY(24px);transition:opacity .7s ease,transform .9s cubic-bezier(.2,.9,.25,1)!important}
main.learn .up.on{opacity:1;transform:none}
main.learn .btn{margin-top:4px;padding:11px 26px}
@media(max-width:820px){main.learn{padding-top:18px}main.learn .top{grid-template-columns:minmax(0,1fr);grid-template-areas:"t" "v" "c";grid-template-rows:none;gap:18px}main.learn #video{max-width:370px;width:100%;margin:0 auto}main.learn .hi{padding:0}main.learn .hi p{font-size:16px}main.learn .toc{gap:10px}main.learn .toc .mn{height:96px}main.learn .toc a{font-size:15px}main.learn section.pt{margin-top:26px;padding:20px 14px;border-radius:26px}main.learn .cards li{padding:14px 12px}main.learn .pt>h2 .mn{width:84px;height:60px}main.learn .pt .btn{display:block;text-align:center}}@media(max-width:820px) and (orientation:landscape){main.learn #video{max-width:clamp(210px,calc((100vh - 40px)*.5625),370px)}}</style>`;
/* parts rise softly while scrolling; without JavaScript everything is simply visible */
const JS=`<script>(function(){if(!("IntersectionObserver" in window))return;var o=new IntersectionObserver(function(l){l.forEach(function(e){if(e.isIntersecting){e.target.classList.add("on");o.unobserve(e.target)}})},{rootMargin:"0px 0px -6% 0px"});document.querySelectorAll("main.learn .cards li,main.learn .ex").forEach(function(e){if(e.getBoundingClientRect().top>innerHeight){e.classList.add("up");o.observe(e)}})})()</script>`;
const alt=LANGS.map(([l])=>[l,BASE+"learn/"+(l==="fa"?"":l+"/")]);
for(const [l,dir,hl] of LANGS){const x=X[l],up=l==="fa"?"../":"../../",home=up+(l==="fa"?"":l+"/"),n=i=>l==="fa"?fa(i):i,t=s=>esc(T(l,s)),title=x.h+" | "+W[l][0],self=alt.find(a=>a[0]===l)[1];
 const card=(a,ic)=>`<li><img src="${up}img/ic/s/${ic}.webp" alt="" width="58" height="58" loading="lazy"><div><h3>${esc(a[0])}</h3><p>${esc(a[1])}</p></div></li>`,cards=(a,k)=>`<ul class="cards">${a.map((c,i)=>card(c,Array.isArray(k)?k[i]:IC[k][i])).join("")}</ul>`;
 const go=k=>`<a class="btn" href="${home}?learn=${k}">${esc(x.go)}</a>`,sec=(i,id,h)=>`<section class="pt" id="${id}"><h2><span class="n">${n(i)}</span>${esc(x.L[i-1])}${mini(id,up)}</h2>${h}</section>`;
 const usd=v=>`<bdi dir="ltr">$${v.toLocaleString("en-US")}</bdi>`,ids=["site","calc","work","about"];
 const body=`<div class="top"><div class="hi"><h1>${esc(x.h)}</h1><p>${esc(x.d)}</p></div>
<div id="video"><video controls playsinline preload="none" width="864" height="1536" poster="${up}img/learn/poster-${l}.webp?v=${VER}" src="${up}vid/learn-${l}.mp4?v=${VER}" aria-label="${esc(x.v)}"></video><p class="m">${esc(x.vd)}</p></div>
<ul class="toc">${ids.map((id,i)=>`<li><a href="#${id}">${mini(id,up)}${esc(x.L[i])}</a></li>`).join("")}</ul></div>
${sec(1,"site",cards(TX[l].site,"site")+go("site"))}
${sec(2,"calc",cards(TX[l].calc,"calc")+`<div class="ex"><h3>${esc(x.ex)}</h3><table>${COST.map(c=>`<tr><td>${t(c[0])}</td><td>${usd(c[1])}</td></tr>`).join("")}<tr><td>${t("جمع کل تقریبی")}</td><td>${usd(COST.reduce((s,c)=>s+c[1],0))}</td></tr></table><p class="m">${esc(x.exn)}</p></div>`+go("calc"))}
${sec(3,"work",cards([x.w0],["headset"])+`<h3>${esc(x.w1)}</h3>`+cards(STEPS.map((s,i)=>[n(i+1)+". "+T(l,s[1]),T(l,s[2])]),"work")+cards([x.w2],["key"])+go("work"))}
${sec(4,"about",`<p class="lead">${t(ABOUT)}</p>`+cards([...VAL.map(v=>v.map(s=>T(l,s))),x.code,x.pay,x.no],"about")+`<a class="btn" href="https://wa.me/905555256752?text=${encodeURIComponent(x.wm)}" target="_blank" rel="noopener">${esc(x.wa)}</a>`)}`;
 const ld={"@context":"https://schema.org","@type":"WebPage","url":self,"name":title,"description":x.d,"inLanguage":hl,"publisher":{"@type":"RealEstateAgent","@id":BASE+"#org","name":"Forsat Istanbul","url":BASE}};
 const d=path.join(root,"learn",l==="fa"?"":l);fs.mkdirSync(d,{recursive:true});
 fs.writeFileSync(path.join(d,"index.html"),frame({l,dir,hl,up,slug:"learn",title,desc:x.d,alt,ld,body:CSS+body+JS}))}
alt.forEach(a=>urls.push([a[1],alt]))};
