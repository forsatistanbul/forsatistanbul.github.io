/* The tutorial page learn/ in five languages. Called by tools/build-pages.js, which passes its helpers.
   The texts of the first two lessons come from js/learn-tour.js (TX), so the page and the guide on the site always say the same.
   The film appears when vid/learn.mp4 and img/learn/poster.jpg exist; it is downloaded only after pressing play. */
const fs=require("fs"),path=require("path");
module.exports=function({root,BASE,LANGS,W,T,esc,fa,frame,STEPS,urls}){
const src=fs.readFileSync(path.join(root,"js/learn-tour.js"),"utf8");
const TX=Function("return "+src.match(/const TX=(\{[\s\S]*?\})\[L\];/)[1])();
const film=fs.existsSync(path.join(root,"vid/learn.mp4"));
const X={
fa:{h:"آموزش سایت فرصت استانبول",d:"در چهار درس کوتاه یاد بگیرید سایت چطور کار می‌کند، ماشین‌حساب چیست، خرید با ما چه مراحلی دارد و ما چه شرکتی هستیم.",
 v:"ویدیوی آموزش",vd:"فیلم صدا ندارد و توضیح‌ها با زیرنویس فارسی آمده است.",play:"پخش ویدیو",go:"نشانم بده، روی خود سایت",
 L:["کار با سایت","ماشین‌حساب","خرید با ما، قدم‌به‌قدم","ما چه شرکتی هستیم؟"],
 ex:"یک مثال: خانهٔ ۴۰۰ هزار دلاری",exn:"این عددها تقریبی است. هزینه‌های لیری با نرخ روز تغییر می‌کند و ماشین‌حساب سایت عدد همان لحظه را نشان می‌دهد.",
 w0:["پیش از خرید","در واتساپ پیام می‌دهید و بودجه و هدفتان را می‌گویید. چند گزینهٔ دقیق پیشنهاد می‌دهیم و بازدید حضوری یا تصویری زنده می‌گذاریم. اگر نمی‌توانید سفر کنید، خرید با وکالت‌نامهٔ رسمی هم انجام می‌شود."],w1:"از انتخاب تا کلید",
 w2:["بعد از خرید","در اجاره، قبوض، بیمه، تمدید اقامت و فروش دوباره هم کنارتان هستیم."],
 pay:["پرداخت امن","هیچ پولی را به حساب شخصی واریز نکنید. پرداخت فقط به حساب رسمی سازنده یا فروشنده انجام می‌شود."],
 no:["چه چیزی را قول نمی‌دهیم","گرفتن اقامت یا شهروندی، زمان قطعی پرونده و سود سرمایه‌گذاری را تضمین نمی‌کنیم. تصمیم نهایی با ادارات ترکیه است."],
 code:["چرا پروژه‌ها کد دارند؟","هر پروژه با کدی مثل TR-001 معرفی می‌شود. نام سازنده و نشانی دقیق را در مشاوره می‌گوییم."],wa:"سؤالم را در واتساپ می‌پرسم",wm:"سلام، صفحهٔ آموزش سایت را دیدم و سؤال دارم."},
en:{h:"How the Forsat Istanbul website works",d:"Four short lessons: using the site, the calculator, the steps of buying with us, and who we are.",
 v:"Tutorial video",vd:"The film has Persian captions and no sound.",play:"Play the video",go:"Show me on the site",
 L:["Using the site","The calculator","Buying with us, step by step","Who are we?"],
 ex:"An example: a $400,000 home",exn:"These figures are approximate. Costs in lira change with the exchange rate, and the calculator on the site shows the figure of the moment.",
 w0:["Before you buy","You message us on WhatsApp with your budget and goal. We suggest a few precise options and arrange a visit in person or by live video. If you cannot travel, the purchase can be done with an official power of attorney."],w1:"From choice to key",
 w2:["After you buy","We also help with renting out, bills, insurance, residence renewal and resale."],
 pay:["Safe payment","Never pay money into a personal account. Payment goes only to the official account of the developer or seller."],
 no:["What we do not promise","We do not guarantee residence, citizenship, exact processing times or investment profit. The final decision is with the Turkish authorities."],
 code:["Why do projects have codes?","Each project is shown with a code such as TR-001. We give the developer's name and exact address in consultation."],wa:"Ask my question on WhatsApp",wm:"Hello, I saw the tutorial page and have a question."},
tr:{h:"Forsat İstanbul sitesi nasıl çalışır?",d:"Dört kısa ders: siteyi kullanmak, hesaplayıcı, bizimle satın alma adımları ve biz kimiz.",
 v:"Eğitim videosu",vd:"Film Farsça altyazılıdır ve sessizdir.",play:"Videoyu oynat",go:"Site üzerinde göster",
 L:["Siteyi kullanmak","Hesaplayıcı","Adım adım bizimle satın alma","Biz kimiz?"],
 ex:"Örnek: 400.000 dolarlık bir ev",exn:"Bu rakamlar yaklaşıktır. Lira cinsinden masraflar kura göre değişir; sitedeki hesaplayıcı o anki rakamı gösterir.",
 w0:["Satın almadan önce","WhatsApp'tan bütçenizi ve amacınızı yazarsınız. Birkaç net seçenek önerir, yerinde veya canlı görüntülü gezi ayarlarız. Seyahat edemiyorsanız satın alma resmî vekâletnameyle de yapılabilir."],w1:"Seçimden anahtara",
 w2:["Satın aldıktan sonra","Kiraya verme, faturalar, sigorta, oturum yenileme ve yeniden satışta da yanınızdayız."],
 pay:["Güvenli ödeme","Kişisel hesaba asla para yatırmayın. Ödeme yalnızca müteahhidin veya satıcının resmî hesabına yapılır."],
 no:["Neyin sözünü vermiyoruz?","Oturum, vatandaşlık, kesin süre veya yatırım kârı garanti etmiyoruz. Son karar Türk makamlarınındır."],
 code:["Projelerin neden kodu var?","Her proje TR-001 gibi bir kodla gösterilir. Müteahhidin adını ve tam adresi danışmanlıkta veririz."],wa:"Sorumu WhatsApp'tan sorayım",wm:"Merhaba, eğitim sayfasını gördüm ve bir sorum var."},
ar:{h:"كيف يعمل موقع فرصت إسطنبول؟",d:"أربعة دروس قصيرة: استخدام الموقع، والحاسبة، وخطوات الشراء معنا، ومن نحن.",
 v:"فيديو تعليمي",vd:"الفيلم بترجمة فارسية ومن دون صوت.",play:"تشغيل الفيديو",go:"أرني على الموقع نفسه",
 L:["استخدام الموقع","الحاسبة","الشراء معنا خطوة بخطوة","من نحن؟"],
 ex:"مثال: بيت بسعر 400 ألف دولار",exn:"هذه الأرقام تقريبية. التكاليف بالليرة تتغيّر مع سعر الصرف، وتعرض حاسبة الموقع رقم اللحظة.",
 w0:["قبل الشراء","تراسلنا على واتساب وتذكر ميزانيتك وهدفك. نقترح خيارات محددة ونرتّب زيارة حضورية أو بالفيديو المباشر. وإن تعذّر السفر يتم الشراء بوكالة رسمية."],w1:"من الاختيار حتى المفتاح",
 w2:["بعد الشراء","نساعدك أيضًا في التأجير والفواتير والتأمين وتجديد الإقامة وإعادة البيع."],
 pay:["الدفع الآمن","لا تحوّل أي مبلغ إلى حساب شخصي. الدفع يكون فقط إلى الحساب الرسمي للمطوّر أو البائع."],
 no:["ما الذي لا نعد به؟","لا نضمن الإقامة أو الجنسية أو مدة محددة للملف أو ربح الاستثمار. القرار النهائي للجهات التركية."],
 code:["لماذا للمشاريع رموز؟","يُعرض كل مشروع برمز مثل TR-001. نذكر اسم المطوّر والعنوان الدقيق في الاستشارة."],wa:"أطرح سؤالي على واتساب",wm:"مرحبًا، شاهدت صفحة الدليل ولدي سؤال."},
zh:{h:"Forsat Istanbul 网站使用教程",d:"四节短课：如何使用网站、计算器、购房步骤，以及我们是谁。",
 v:"教程视频",vd:"影片配有波斯语字幕，无声音。",play:"播放视频",go:"在网站上演示",
 L:["如何使用网站","计算器","一步一步购房","我们是谁？"],
 ex:"示例：40 万美元的房子",exn:"以上为大约数字。里拉费用随汇率变化，网站计算器显示即时数字。",
 w0:["购房之前","您在 WhatsApp 上告诉我们预算和目的。我们推荐几个合适的选项，并安排实地或实时视频看房。如无法前往，也可通过正式授权委托书完成购买。"],w1:"从选房到拿钥匙",
 w2:["购房之后","我们还协助出租、账单、保险、居留续期和转售。"],
 pay:["安全付款","切勿把钱汇入个人账户。款项只付至开发商或卖方的正式账户。"],
 no:["我们不承诺什么","我们不保证获得居留或国籍、具体办理时间或投资收益。最终决定权在土耳其政府部门。"],
 code:["为什么项目用编号？","每个项目都以 TR-001 这样的编号展示。开发商名称和准确地址在咨询时提供。"],wa:"在 WhatsApp 上提问",wm:"您好，我看了教程页面，有一个问题。"}};
const VAL=[["صداقت در قیمت","قیمت مستقیم سازنده و همهٔ هزینه‌های جانبی، پیش از هر تصمیم."],["فقط مسیر قانونی","بررسی سند و مجوزها توسط وکیل دارای مجوز، پیش از هر پرداخت."],["همراهی فارسی‌زبان","از مشاوره تا محضر و اداره ثبت، همه‌چیز به زبان خودتان."],["بعد از خرید هم کنارتان","اجاره، قبوض، بیمه، تمدید اقامت و فروش مجدد ملک."]];
const ABOUT="ما تیمی فارسی‌زبان در استانبول هستیم که خرید ملک، شهروندی و اقامت ترکیه را برای خانواده‌های ایرانی ساده و امن می‌کنیم. پروژه‌ها را خودمان بررسی می‌کنیم، قیمت را مستقیم از سازنده می‌گیریم و هر قدم را با زبان خودتان توضیح می‌دهیم.";
/* the same sum the calculator makes with its default costs */
const COST=[["قیمت ملک",400000],["انتقال سند (تاپو) ۴٪",16000],["گزارش ارزیابی رسمی (تقریبی)",1500],["ترجمه، محضر و وکالت",700],["هزینهٔ اداری ثبت",650],["بیمهٔ زلزله (DASK)",50]];
const CSS=`<style>main.learn h1{margin-bottom:4px}
main.learn .toc{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;padding:0;margin:20px 0 6px;list-style:none;counter-reset:t}
main.learn .toc a{display:flex;align-items:center;gap:12px;height:100%;padding:14px 16px;border-radius:16px;background:var(--card);border:1px solid var(--line);color:var(--ink);--lk:var(--ink);font-weight:700;line-height:1.6;text-decoration:none}
main.learn .toc a:hover{border-color:var(--acc)}
main.learn .n{flex:none;width:32px;height:32px;border-radius:50%;display:grid;place-items:center;background:#0b7a73;color:#fff;--lk:#fff;font-size:15px;font-weight:700;line-height:1}
main.learn section{padding-top:34px;scroll-margin-top:70px}
main.learn section>h2{display:flex;align-items:center;gap:12px;margin:0 0 12px;font-size:clamp(20px,4vw,26px);line-height:1.5}
main.learn .cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:12px;padding:0;margin:0 0 14px;list-style:none}
main.learn .cards li{margin:0;padding:16px 18px;border-radius:18px;background:var(--card);border:1px solid var(--line)}
main.learn .cards h3{margin:0 0 4px;padding:0;border:0;font-size:16.5px;line-height:1.6}
main.learn .cards p{margin:0;font-size:15px;color:var(--ans,var(--mut));--lk:var(--ans,var(--mut))}
main.learn .ex{padding:18px;border-radius:18px;background:var(--card);border:1px solid var(--line);margin-bottom:14px}
main.learn .ex h3{margin:0 0 6px;border:0;padding:0}
main.learn .ex td{border-width:0 0 1px;background:none}main.learn .ex td:last-child{text-align:end;white-space:nowrap}
main.learn .ex tr:last-child td{border-bottom:0;font-weight:800;color:var(--acc);--lk:var(--acc);font-size:17px}
main.learn .film{position:relative;display:block;width:100%;aspect-ratio:16/9;margin:0;padding:0;border:0;border-radius:20px;overflow:hidden;background:#04121b;cursor:pointer;font:inherit}
main.learn .film img,main.learn .film video{display:block;width:100%;height:100%;object-fit:cover}
main.learn .film span{position:absolute;inset:auto 0 0;margin:0 auto 7%;width:max-content;max-width:90%;padding:12px 26px;border-radius:40px;background:#0b7a73;color:#fff;--lk:#fff;font-weight:700;font-size:16px;line-height:1.6}
main.learn .btn{margin-top:4px}</style>`;
const alt=LANGS.map(([l])=>[l,BASE+"learn/"+(l==="fa"?"":l+"/")]);
for(const [l,dir,hl] of LANGS){const x=X[l],up=l==="fa"?"../":"../../",home=up+(l==="fa"?"":l+"/"),n=i=>l==="fa"?fa(i):i,t=s=>esc(T(l,s)),title=x.h+" | "+W[l][0],self=alt.find(a=>a[0]===l)[1];
 const card=a=>`<li><h3>${esc(a[0])}</h3><p>${esc(a[1])}</p></li>`,cards=a=>`<ul class="cards">${a.map(card).join("")}</ul>`;
 const go=k=>`<p><a class="btn" href="${home}?learn=${k}">${esc(x.go)}</a></p>`,sec=(i,id,h)=>`<section id="${id}"><h2><span class="n">${n(i)}</span>${esc(x.L[i-1])}</h2>${h}</section>`;
 const usd=v=>`<bdi dir="ltr">$${v.toLocaleString("en-US")}</bdi>`,ids=["site","calc","work","about"];
 const body=`<h1>${esc(x.h)}</h1><p>${esc(x.d)}</p>
${film?`<section id="video" style="padding-top:8px"><button type="button" class="film" aria-label="${esc(x.play)}" onclick="var v=document.createElement('video');v.src='${up}vid/learn.mp4';v.controls=v.autoplay=v.playsInline=v.muted=true;v.poster='${up}img/learn/poster.jpg';var d=document.createElement('div');d.className='film';d.appendChild(v);this.replaceWith(d);v.play()"><img src="${up}img/learn/poster.jpg" alt="${esc(x.v)}" width="1280" height="720"><span>▶ ${esc(x.play)}</span></button><p class="m">${esc(x.vd)}</p></section>`:""}
<ul class="toc">${ids.map((id,i)=>`<li><a href="#${id}"><span class="n">${n(i+1)}</span>${esc(x.L[i])}</a></li>`).join("")}</ul>
${sec(1,"site",cards(TX[l].site)+go("site"))}
${sec(2,"calc",cards(TX[l].calc)+`<div class="ex"><h3>${esc(x.ex)}</h3><table>${COST.map(c=>`<tr><td>${t(c[0])}</td><td>${usd(c[1])}</td></tr>`).join("")}<tr><td>${t("جمع کل تقریبی")}</td><td>${usd(COST.reduce((s,c)=>s+c[1],0))}</td></tr></table><p class="m">${esc(x.exn)}</p></div>`+go("calc"))}
${sec(3,"work",`<h3>${esc(x.w0[0])}</h3><p>${esc(x.w0[1])}</p><h3>${esc(x.w1)}</h3><ol>${STEPS.map(s=>`<li><b>${t(s[1])}</b>: ${t(s[2])}</li>`).join("")}</ol><h3>${esc(x.w2[0])}</h3><p>${esc(x.w2[1])}</p>`+go("work"))}
${sec(4,"about",`<p>${t(ABOUT)}</p>`+cards([...VAL.map(v=>v.map(s=>T(l,s))),x.code,x.pay,x.no])+`<p><a class="btn" href="https://wa.me/905555256752?text=${encodeURIComponent(x.wm)}" target="_blank" rel="noopener">${esc(x.wa)}</a></p>`)}`;
 const ld={"@context":"https://schema.org","@type":"WebPage","url":self,"name":title,"description":x.d,"inLanguage":hl,"publisher":{"@type":"RealEstateAgent","@id":BASE+"#org","name":"Forsat Istanbul","url":BASE}};
 const d=path.join(root,"learn",l==="fa"?"":l);fs.mkdirSync(d,{recursive:true});
 fs.writeFileSync(path.join(d,"index.html"),frame({l,dir,hl,up,slug:"learn",title,desc:x.d,alt,ld,body:CSS+body}))}
alt.forEach(a=>urls.push([a[1],alt]))};
