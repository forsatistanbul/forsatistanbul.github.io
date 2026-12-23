/* Guide on the live site: a chooser and three guided parts. Each step opens the right page, lights up one part and explains it.
   Needs window.FI_SITE from js/app.js ({go, calc, ai, close}). A step whose part is not on the page is skipped.
   Step: [page id, selectors (first visible one wins), title, text, options {live: the visitor may use the part, run: do this first, tab: calculator tab it needs}] */
(function(){
"use strict";
const S=window.FI_SITE,D=document,L=window.FI_LANG||"fa";
const num=n=>L==="fa"?String(n).replace(/\d/g,d=>"۰۱۲۳۴۵۶۷۸۹"[d]):String(n);
const UI={
 fa:{next:"بعدی",prev:"قبلی",end:"پایان",skip:"بستن راهنما",of:"از",h:"با کدام بخش آشنا شویم؟",p:"راهنما روی خود سایت اجرا می‌شود و هر وقت بخواهید می‌توانید آن را ببندید.",done:"این بخش تمام شد",dp:"هر وقت خواستید، از دکمهٔ «راهنمای سایت» در کنار صفحه دوباره ببینید.",page:"همهٔ بخش‌ها در یک صفحه",wa:"سؤال دارم، واتساپ",vid:["ویدیوی راهنما","همه‌چیز در یک دقیقه، با صدا"],
  l:{site:["کار با سایت","پروژه‌ها، مقایسه، دستیار، حساب و واتساپ"],calc:["ماشین‌حساب چیست؟","با یک مثال ۴۰۰ هزار دلاری"],work:["ما که هستیم و چطور کار می‌کنیم","از اولین پیام تا کلید"]}},
 en:{next:"Next",prev:"Back",end:"Finish",skip:"Close the guide",of:"of",h:"What would you like to see?",p:"The guide runs on the site itself, and you can close it at any time.",done:"This part is finished",dp:"You can watch it again at any time with the “How it works” button at the side of the page.",page:"Everything on one page",wa:"Ask on WhatsApp",vid:["Guide video","Everything in about a minute, with voice"],
  l:{site:["Using the site","Projects, compare, assistant, account, WhatsApp"],calc:["What is the calculator?","With a $400,000 example"],work:["Who we are and how we work","From the first message to the key"]}},
 tr:{next:"İleri",prev:"Geri",end:"Bitir",skip:"Rehberi kapat",of:"/",h:"Neyi görmek istersiniz?",p:"Rehber sitenin üzerinde çalışır; istediğiniz an kapatabilirsiniz.",done:"Bu bölüm tamamlandı",dp:"Sayfanın kenarındaki “Nasıl çalışır?” düğmesiyle istediğiniz zaman yeniden izleyebilirsiniz.",page:"Tüm bölümler tek sayfada",wa:"WhatsApp'tan sorun",vid:["Rehber videosu","Her şey yaklaşık bir dakikada, sesli"],
  l:{site:["Siteyi kullanmak","Projeler, karşılaştırma, asistan, hesap, WhatsApp"],calc:["Hesaplayıcı nedir?","400.000 dolarlık bir örnekle"],work:["Biz kimiz, nasıl çalışırız?","İlk mesajdan anahtara"]}},
 ar:{next:"التالي",prev:"السابق",end:"إنهاء",skip:"إغلاق الدليل",of:"من",h:"ما الذي تودّ التعرّف عليه؟",p:"يعمل الدليل على الموقع نفسه، ويمكنك إغلاقه متى شئت.",done:"انتهى هذا القسم",dp:"يمكنك مشاهدته مجددًا في أي وقت من زر «دليل الموقع» على جانب الصفحة.",page:"كل الأقسام في صفحة واحدة",wa:"اسأل عبر واتساب",vid:["فيديو الدليل","كل شيء في نحو دقيقة، مع الصوت"],
  l:{site:["استخدام الموقع","المشاريع والمقارنة والمساعد والحساب وواتساب"],calc:["ما هي الحاسبة؟","مع مثال بقيمة 400 ألف دولار"],work:["من نحن وكيف نعمل","من أول رسالة حتى المفتاح"]}},
 zh:{next:"下一步",prev:"上一步",end:"完成",skip:"关闭导览",of:"/",h:"您想了解什么？",p:"导览直接在网站上演示，您可以随时关闭。",done:"本部分已完成",dp:"随时可以通过页面侧边的“网站导览”按钮重新观看。",page:"在一个页面查看全部内容",wa:"WhatsApp 咨询",vid:["导览视频","约一分钟，配有语音讲解"],
  l:{site:["如何使用网站","项目、对比、助手、账户、WhatsApp"],calc:["计算器是什么？","以 40 万美元为例"],work:["我们是谁、如何工作","从第一条消息到拿到钥匙"]}}}[L];
/* step texts: [title, text] per language, in the order of STEPS */
const TX={
fa:{site:[
 ["منوی سایت","همهٔ بخش‌ها از اینجا باز می‌شوند: پروژه‌ها، مقایسه، ماشین‌حساب، خدمات و تماس."],
 ["زبان سایت","سایت پنج زبان دارد: فارسی، انگلیسی، ترکی، عربی و چینی. دکمهٔ کنارش هم سایت را روز یا شب می‌کند."],
 ["فیلتر پروژه‌ها","بگویید دنبال چه هستید: مناسب شهروندی، اقساطی یا یک محلهٔ مشخص. همین حالا هم می‌توانید امتحان کنید."],
 ["قیمت با پول دلخواه","قیمت‌ها را به دلار، تومان، لیر یا یورو ببینید. تبدیل با نرخ روز انجام می‌شود."],
 ["کارت پروژه","هر پروژه یک کد دارد، مثل TR-001. روی کارت بزنید تا عکس‌ها، شرایط و قیمت باز شود. نام سازنده و نشانی دقیق را در مشاوره می‌گوییم."],
 ["افزودن به مقایسه","دکمهٔ «مقایسه» روی هر کارت، پروژه را کنار می‌گذارد تا بعد با بقیه مقایسه‌اش کنید."],
 ["مقایسهٔ پروژه‌ها","دو تا چهار پروژه را انتخاب کنید. قیمت، محله، پرداخت و شرایط شهروندی کنار هم می‌آید."],
 ["ماشین‌حساب","قیمت ملک را بنویسید و هدفتان را انتخاب کنید. ما برای مثال ۴۰۰ هزار دلار گذاشتیم."],
 ["جواب ماشین‌حساب","جمع کل و تک‌تک هزینه‌های جانبی همین‌جا دیده می‌شود. ماشین‌حساب راهنمای جداگانه‌ای هم دارد."],
 ["نظر مشتری‌ها","نظرها و امتیازها را بخوانید. اگر حساب دارید، نظر خودتان را هم بنویسید."],
 ["دستیار هوشمند","سؤالتان دربارهٔ ملک، اقامت یا پاسپورت را بنویسید تا همان لحظه جواب بگیرید. دستیار یک برنامهٔ خودکار است."],
 ["حساب شما","با ساختن حساب، پروژه‌های پسندیده‌تان می‌ماند و پیشنهادهای مناسب بودجه‌تان را می‌بینید."],
 ["گفت‌وگو با مشاور","هر جا سؤالی داشتید دکمهٔ سبز واتساپ را بزنید. مشاور فارسی‌زبان در واتساپ جواب می‌دهد و مشاورهٔ اول رایگان است."]],
calc:[
 ["ماشین‌حساب به چه درد می‌خورد؟","پیش از خرید نشان می‌دهد خانه در نهایت چقدر تمام می‌شود. اول قیمت ملک را بنویسید. مثال ما ۴۰۰ هزار دلار است."],
 ["هدف از خرید","پاسپورت، اقامت یا فقط خرید. ماشین‌حساب می‌گوید مبلغ شما به آن هدف می‌رسد یا نه."],
 ["هزینهٔ انتقال سند","رایج این است که خریدار ۴٪ بدهد. برای ۴۰۰ هزار دلار می‌شود ۱۶ هزار دلار. اگر با فروشنده نصف کنید، ۸ هزار دلار."],
 ["خانواده","همسر و فرزندان زیر ۱۸ سال را وارد کنید تا ببینید با یک ملک چند نفر پاسپورت می‌گیرند. در اقامت ملکی، شرط هر عضو خانواده جداست."],
 ["نتیجه","عدد بزرگ، جمع کل تقریبی است. زیرش هر هزینه جدا آمده و پایین‌تر نوشته شده که شرط شهروندی را دارید یا نه."],
 ["اقساط","پیش‌پرداخت و تعداد قسط را انتخاب کنید. مثلاً ۴۰۰ هزار دلار با ۵۰٪ پیش‌پرداخت و ۱۸ قسط، ماهی حدود ۱۱٬۱۰۰ دلار می‌شود."],
 ["بازده اجاره","اجارهٔ ماهانه را بنویسید تا درآمد خالص سال را ببینید. این عددها برآورد است؛ عدد دقیق هر ملک را از مشاور بپرسید."]],
work:[
 ["ما که هستیم؟","فرصت استانبول تیمی فارسی‌زبان است که در خرید ملک، شهروندی و اقامت ترکیه همراه خانواده‌های ایرانی است."],
 ["قول ما","قیمت مستقیم سازنده، فقط مسیر قانونی و همراهی بعد از خرید. سند و مجوزها را پیش از هر پرداخت، وکیل دارای مجوز بررسی می‌کند."],
 ["کدام مسیر مال شماست؟","سه سؤال کوتاه را جواب بدهید تا مسیر مناسبتان را ببینید: پاسپورت، اقامت یا سرمایه‌گذاری."],
 ["هفت قدم تا کلید","انتخاب و رزرو، شمارهٔ مالیاتی، حساب بانکی، قرارداد، ارزیابی رسمی، انتقال سند و در آخر اقامت یا پاسپورت. کارهای اداری را ما پیگیری می‌کنیم."],
 ["خدمات ما","از انتخاب خانه تا سند، اقامت، اجاره دادن و فروش دوباره. هر کدام را جداگانه هم می‌توانید بخواهید."],
 ["شروع کار","با این دکمه واتساپ با پیام آماده باز می‌شود. بودجه و هدفتان را بنویسید تا چند گزینه پیشنهاد بدهیم. هیچ پولی را به حساب شخصی واریز نکنید."]]},
en:{site:[
 ["Site menu","Every part opens from here: projects, compare, calculator, services and contact."],
 ["Language","The site speaks five languages: Persian, English, Turkish, Arabic and Chinese. The button beside it switches day and night."],
 ["Project filters","Say what you are looking for: suitable for citizenship, instalments or one district. You can try it right now."],
 ["Prices in your currency","See prices in dollars, tomans, lira or euros, converted at the current rate."],
 ["Project card","Every project has a code, such as TR-001. Tap the card for photos, terms and price. We give the developer's name and exact address in consultation."],
 ["Add to compare","The Compare button on each card puts a project aside, so you can compare it with others later."],
 ["Compare projects","Choose two to four projects. Price, district, payment and citizenship terms appear side by side."],
 ["Calculator","Enter the property price and choose your goal. We put in $400,000 as an example."],
 ["The result","The total and every extra cost are listed here. The calculator has its own guide too."],
 ["Client reviews","Read the reviews and ratings. With an account you can write your own."],
 ["Smart assistant","Type a question about property, residence or citizenship and get an answer at once. The assistant is an automated program."],
 ["Your account","With an account, your favourite projects are kept and you see suggestions that fit your budget."],
 ["Talk to an adviser","Press the green WhatsApp button whenever you have a question. An adviser answers there, and the first consultation is free."]],
calc:[
 ["What is the calculator for?","It shows what a home really costs in the end, before you buy. First enter the price. Our example is $400,000."],
 ["Your goal","Passport, residence or just buying. The calculator tells you whether your amount is enough for that goal."],
 ["Title deed transfer","Usually the buyer pays 4%. On $400,000 that is $16,000. If you split it with the seller, it is $8,000."],
 ["Family","Add your spouse and children under 18 to see how many people get a passport with one property. For property residence, each family member has separate conditions."],
 ["The result","The big number is the approximate total. Each cost is listed below it, and then whether you meet the citizenship condition."],
 ["Instalments","Choose the down payment and the number of instalments. $400,000 with 50% down and 18 instalments is about $11,100 a month."],
 ["Rental yield","Enter the monthly rent to see the net income for a year. These are estimates; ask an adviser for the exact figures of a property."]],
work:[
 ["Who are we?","Forsat Istanbul is a Persian-speaking team that helps families with buying property, citizenship and residence in Türkiye."],
 ["What we stand for","Prices directly from the developer, legal routes only and support after purchase. A licensed lawyer checks the deed and permits before any payment."],
 ["Which route is yours?","Answer three short questions to see the route that suits you: passport, residence or investment."],
 ["Seven steps to the key","Choose and reserve, tax number, bank account, contract, official valuation, deed transfer, then residence or passport. We follow up the paperwork."],
 ["Our services","From choosing a home to the deed, residence, renting out and resale. You can also ask for any one of them on its own."],
 ["Getting started","This button opens WhatsApp with a ready message. Write your budget and goal and we suggest a few options. Never pay money into a personal account."]]},
tr:{site:[
 ["Site menüsü","Tüm bölümler buradan açılır: projeler, karşılaştırma, hesaplayıcı, hizmetler ve iletişim."],
 ["Dil","Site beş dilde: Farsça, İngilizce, Türkçe, Arapça ve Çince. Yanındaki düğme gündüz ve gece görünümünü değiştirir."],
 ["Proje filtreleri","Ne aradığınızı seçin: vatandaşlığa uygun, taksitli ya da belirli bir semt. Hemen deneyebilirsiniz."],
 ["Kendi para biriminizle","Fiyatları güncel kurla dolar, tümen, lira veya euro olarak görün."],
 ["Proje kartı","Her projenin TR-001 gibi bir kodu vardır. Fotoğraflar, koşullar ve fiyat için karta dokunun. Müteahhidin adını ve tam adresi danışmanlıkta veririz."],
 ["Karşılaştırmaya ekle","Karttaki “Karşılaştır” düğmesi projeyi ayırır; sonra diğerleriyle karşılaştırırsınız."],
 ["Projeleri karşılaştırın","İki ila dört proje seçin. Fiyat, semt, ödeme ve vatandaşlık koşulları yan yana gelir."],
 ["Hesaplayıcı","Mülk fiyatını yazın ve amacınızı seçin. Örnek olarak 400.000 dolar girdik."],
 ["Sonuç","Toplam tutar ve tüm ek masraflar burada görünür. Hesaplayıcının ayrı bir rehberi de var."],
 ["Müşteri yorumları","Yorumları ve puanları okuyun. Hesabınız varsa kendi yorumunuzu da yazabilirsiniz."],
 ["Akıllı asistan","Mülk, oturum veya vatandaşlık sorunuzu yazın, hemen yanıt alın. Asistan otomatik bir programdır."],
 ["Hesabınız","Hesap açınca beğendiğiniz projeler saklanır ve bütçenize uygun öneriler görürsünüz."],
 ["Danışmanla konuşun","Sorunuz olduğunda yeşil WhatsApp düğmesine basın. Danışmanımız oradan yanıtlar; ilk danışma ücretsizdir."]],
calc:[
 ["Hesaplayıcı ne işe yarar?","Satın almadan önce evin toplam kaça mal olacağını gösterir. Önce fiyatı yazın. Örneğimiz 400.000 dolar."],
 ["Amacınız","Pasaport, oturum ya da yalnızca satın alma. Tutarınızın bu amaca yetip yetmediğini söyler."],
 ["Tapu devir masrafı","Genellikle alıcı %4 öder. 400.000 dolarda bu 16.000 dolardır. Satıcıyla paylaşırsanız 8.000 dolar olur."],
 ["Aile","Eşinizi ve 18 yaşından küçük çocuklarınızı ekleyin; tek mülkle kaç kişinin pasaport alacağını görün. Mülk oturumunda her aile üyesinin şartı ayrıdır."],
 ["Sonuç","Büyük rakam yaklaşık toplamdır. Altında her masraf ayrı yazılır, sonra vatandaşlık şartını karşılayıp karşılamadığınız görünür."],
 ["Taksitler","Peşinatı ve taksit sayısını seçin. %50 peşinat ve 18 taksitle 400.000 dolar, ayda yaklaşık 11.100 dolar eder."],
 ["Kira getirisi","Aylık kirayı yazın, yıllık net geliri görün. Bunlar tahmindir; her mülkün kesin rakamını danışmana sorun."]],
work:[
 ["Biz kimiz?","Forsat İstanbul, Türkiye'de mülk alımı, vatandaşlık ve oturumda ailelere eşlik eden, Farsça konuşan bir ekiptir."],
 ["İlkelerimiz","Doğrudan müteahhit fiyatı, yalnızca yasal yol ve satıştan sonra destek. Tapu ve izinleri her ödemeden önce ruhsatlı avukat inceler."],
 ["Hangi yol size uygun?","Üç kısa soruyu yanıtlayın, size uygun yolu görün: pasaport, oturum veya yatırım."],
 ["Anahtara yedi adım","Seçim ve rezervasyon, vergi numarası, banka hesabı, sözleşme, resmî değerleme, tapu devri, ardından oturum veya pasaport. Resmî işleri biz takip ederiz."],
 ["Hizmetlerimiz","Ev seçiminden tapuya, oturuma, kiraya vermeye ve yeniden satışa. Her birini ayrı ayrı da isteyebilirsiniz."],
 ["Başlangıç","Bu düğme WhatsApp'ı hazır mesajla açar. Bütçenizi ve amacınızı yazın, birkaç seçenek önerelim. Kişisel hesaba asla para yatırmayın."]]},
ar:{site:[
 ["قائمة الموقع","كل الأقسام تُفتح من هنا: المشاريع والمقارنة والحاسبة والخدمات والتواصل."],
 ["اللغة","الموقع بخمس لغات: الفارسية والإنجليزية والتركية والعربية والصينية. والزر المجاور يبدّل بين النهار والليل."],
 ["تصفية المشاريع","حدّد ما تبحث عنه: مناسب للجنسية أو بالتقسيط أو حيّ معيّن. يمكنك التجربة الآن."],
 ["السعر بعملتك","شاهد الأسعار بالدولار أو التومان أو الليرة أو اليورو وفق سعر اليوم."],
 ["بطاقة المشروع","لكل مشروع رمز مثل TR-001. اضغط على البطاقة لرؤية الصور والشروط والسعر. نذكر اسم المطوّر والعنوان الدقيق في الاستشارة."],
 ["أضف إلى المقارنة","زر «مقارنة» على كل بطاقة يحفظ المشروع جانبًا لتقارنه بغيره لاحقًا."],
 ["مقارنة المشاريع","اختر من مشروعين إلى أربعة، فيظهر السعر والحي والدفع وشروط الجنسية جنبًا إلى جنب."],
 ["الحاسبة","اكتب سعر العقار واختر هدفك. وضعنا 400 ألف دولار مثالًا."],
 ["النتيجة","هنا ترى المجموع وكل تكلفة إضافية على حدة. وللحاسبة دليل مستقل أيضًا."],
 ["آراء العملاء","اقرأ الآراء والتقييمات. وإن كان لديك حساب يمكنك كتابة رأيك."],
 ["المساعد الذكي","اكتب سؤالك عن العقار أو الإقامة أو الجنسية واحصل على الجواب فورًا. المساعد برنامج آلي."],
 ["حسابك","مع الحساب تبقى مشاريعك المفضلة محفوظة وترى اقتراحات تناسب ميزانيتك."],
 ["تحدّث مع مستشار","اضغط زر واتساب الأخضر كلما كان لديك سؤال. يجيبك المستشار هناك، والاستشارة الأولى مجانية."]],
calc:[
 ["ما فائدة الحاسبة؟","تُظهر لك قبل الشراء كم سيكلّفك البيت في النهاية. اكتب السعر أولًا. مثالنا 400 ألف دولار."],
 ["هدفك","الجواز أو الإقامة أو الشراء فقط. تخبرك الحاسبة هل يكفي مبلغك لهذا الهدف."],
 ["رسوم نقل السند","المعتاد أن يدفع المشتري 4٪. على 400 ألف دولار تكون 16 ألف دولار، وإن تقاسمتها مع البائع فهي 8 آلاف."],
 ["العائلة","أضف الزوج أو الزوجة والأولاد دون 18 عامًا لترى كم شخصًا يحصل على الجواز بعقار واحد. أما في الإقامة العقارية فلكل فرد شروط منفصلة."],
 ["النتيجة","الرقم الكبير هو المجموع التقريبي. تحته كل تكلفة على حدة، ثم هل تستوفي شرط الجنسية أم لا."],
 ["الأقساط","اختر الدفعة الأولى وعدد الأقساط. 400 ألف دولار مع دفعة 50٪ و18 قسطًا تساوي نحو 11,100 دولار شهريًا."],
 ["العائد الإيجاري","اكتب الإيجار الشهري لترى صافي الدخل السنوي. هذه تقديرات، والرقم الدقيق لكل عقار تسأل عنه المستشار."]],
work:[
 ["من نحن؟","فرصت إسطنبول فريق ناطق بالفارسية يرافق العائلات في شراء العقار والجنسية والإقامة في تركيا."],
 ["مبادئنا","السعر مباشرة من المطوّر، والطرق القانونية فقط، ومرافقة بعد الشراء. ويفحص محامٍ مرخّص السند والتراخيص قبل أي دفعة."],
 ["أي مسار يناسبك؟","أجب عن ثلاثة أسئلة قصيرة لترى المسار المناسب: الجواز أو الإقامة أو الاستثمار."],
 ["سبع خطوات حتى المفتاح","الاختيار والحجز، الرقم الضريبي، الحساب البنكي، العقد، التقييم الرسمي، نقل السند، ثم الإقامة أو الجواز. نحن نتابع المعاملات."],
 ["خدماتنا","من اختيار البيت إلى السند والإقامة والتأجير وإعادة البيع. ويمكنك طلب أي خدمة وحدها."],
 ["البداية","هذا الزر يفتح واتساب برسالة جاهزة. اكتب ميزانيتك وهدفك لنقترح عليك خيارات. لا تحوّل أي مبلغ إلى حساب شخصي."]]},
zh:{site:[
 ["网站菜单","所有部分都从这里打开：项目、对比、计算器、服务和联系方式。"],
 ["语言","网站支持五种语言：波斯语、英语、土耳其语、阿拉伯语和中文。旁边的按钮可切换日间和夜间模式。"],
 ["项目筛选","选择您的需求：适合入籍、分期付款或某个区域。现在就可以试一试。"],
 ["用您的货币看价格","可按当前汇率以美元、土曼、里拉或欧元显示价格。"],
 ["项目卡片","每个项目都有编号，例如 TR-001。点击卡片查看照片、条件和价格。开发商名称和准确地址在咨询时提供。"],
 ["加入对比","点击卡片上的“对比”按钮先保存项目，稍后与其他项目对比。"],
 ["对比项目","选择两到四个项目，价格、区域、付款方式和入籍条件并排显示。"],
 ["计算器","输入房价并选择目的。这里以 40 万美元为例。"],
 ["计算结果","这里列出总额和每一项附加费用。计算器还有单独的导览。"],
 ["客户评价","阅读评价和评分。拥有账户后，您也可以写下自己的评价。"],
 ["智能助手","输入有关房产、居留或入籍的问题，立即得到回答。助手是自动程序。"],
 ["您的账户","注册后可保存喜欢的项目，并看到符合预算的推荐。"],
 ["联系顾问","有问题随时点击绿色 WhatsApp 按钮。顾问会在那里回复，首次咨询免费。"]],
calc:[
 ["计算器有什么用？","购房前告诉您最终总共要花多少钱。先输入房价，我们的例子是 40 万美元。"],
 ["购房目的","护照、居留或仅购房。计算器会告诉您金额是否达到要求。"],
 ["产权过户费","通常由买方支付 4%。40 万美元即 1.6 万美元；若与卖方平摊则为 8 千美元。"],
 ["家庭成员","填写配偶和 18 岁以下子女，查看一套房产可让多少人获得护照。购房居留则每位家庭成员条件各不相同。"],
 ["结果","大号数字是大约总额，下面列出每项费用，再往下显示是否符合入籍条件。"],
 ["分期付款","选择首付和期数。40 万美元、首付 50%、18 期，每月约 11,100 美元。"],
 ["租金回报","输入月租金，查看全年净收入。这些是估算，具体房产的准确数字请咨询顾问。"]],
work:[
 ["我们是谁？","Forsat Istanbul 是一支讲波斯语的团队，协助家庭办理土耳其购房、入籍和居留。"],
 ["我们的原则","开发商直接报价、只走合法途径、购房后继续服务。任何付款之前，由持证律师审核产权和许可。"],
 ["哪条路径适合您？","回答三个简短问题，即可看到适合您的路径：护照、居留或投资。"],
 ["七步拿到钥匙","选房预订、税号、银行账户、合同、官方评估、产权过户，最后是居留或护照。手续由我们跟进。"],
 ["我们的服务","从选房到产权、居留、出租和转售，也可以只选其中一项。"],
 ["开始","此按钮会打开 WhatsApp 并附上准备好的消息。写下预算和目的，我们会推荐几个选项。切勿把钱汇入个人账户。"]]}}[L];
const ex=o=>()=>S.calc(o),EX=400000;
const STEPS={
 site:[["top",["#menu","#burger"]],["top",["#lsw","#bLang"]],["projects",["#ptools"],1],["projects",["#ptools .cur"],1],["projects",["#grid .card"]],["projects",["#grid .card .cmp"]],["compare",["#cmpPick"],1],
  ["calc",["#calcBox .panel"],1,ex({tab:"cost",price:EX}),"cost"],["calc",["#cOut"],1,0,"cost"],["reviews",["#reviews .rvtop","#reviews .sh"]],["top",["#bAi"]],["top",["#bAcc"]],["top",["#fWa","#mWa"]]],
 calc:[["calc",["#calcBox .fld"],1,ex({tab:"cost",price:EX,grow:1}),"cost"],["calc",["#cG"],1,ex({tab:"cost"}),"cost"],["calc",["#cB"],1,ex({tab:"cost"}),"cost"],["calc",["#calcBox .frow"],1,ex({tab:"cost"}),"cost"],["calc",["#cOut"],1,ex({tab:"cost"}),"cost"],
  ["calc",["#calcBox"],1,ex({tab:"inst"}),"inst"],["calc",["#calcBox"],1,ex({tab:"rent"}),"rent"]],
 work:[["about",["#about .ab-t"]],["about",["#about .ab-v"]],["paths",["#quiz"],1],["paths",["#stepsBox"]],["services",["#svGroups"]],["contact",["#cform"]]]};
const LS={get(){try{return JSON.parse(localStorage.getItem("fi_learn"))||{}}catch(e){return{}}},done(k){const o=this.get();o[k]=1;try{localStorage.setItem("fi_learn",JSON.stringify(o))}catch(e){}}};
const IC={ok:'<path d="m5 12.5 4.5 4.5L19 7.5"/>'};
const svg=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]}</svg>`;
/* small moving pictures of the real parts; css between the "mini" marks in css/learn.css. {r} = path to the site root, {n} = the calculator's answer */
const MINI={
 site:'<span class="mn mn-s" aria-hidden="true"><span class="mn-ph"><span class="mn-roll"><img src="{r}img/w4/TR-001_0.webp" alt=""><img src="{r}img/w4/TR-003_0.webp" alt=""><img src="{r}img/w4/TR-004_0.webp" alt=""><img src="{r}img/w4/TR-001_0.webp" alt=""></span><u></u></span><b class="mn-tap"></b></span>',
 calc:'<span class="mn mn-c" aria-hidden="true"><img src="{r}img/ic/s/calc.webp" alt=""><span class="mn-bars"><strong dir="ltr">{n}</strong><u style="--w:92%"></u><u style="--w:46%"></u><u style="--w:64%"></u></span></span>',
 work:'<span class="mn mn-w" aria-hidden="true"><img src="{r}img/ic/s/building.webp" alt=""><span class="mn-dots"><u></u><u></u><u></u><u></u></span><img class="mn-key" src="{r}img/ic/s/key.webp" alt=""></span>',
 about:'<span class="mn mn-a" aria-hidden="true"><img src="{r}img/logo192.webp" alt=""></span>',
 vid:'<span class="mn mn-v" aria-hidden="true"><img src="{r}img/learn/poster-{l}.webp?v=2" alt=""><b><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l10.5-6.5z"/></svg></b></span>'};
const mini=k=>MINI[k].replace(/\{r\}/g,"").replace("{l}",L).replace("{n}","$418,900");
let root=null,cur=null,back=null;
const MAIN=()=>D.querySelector("main");
const FULL=()=>`transform:translate(-30px,-30px);width:${innerWidth+60}px;height:${innerHeight+60}px;border-radius:40px`;
/* the old layer leaves softly: the light opens over the whole page, the box sinks away */
function wipe(){if(root){const o=root,h=o.querySelector(".lrn-hole");root=null;o.classList.add("bye");if(h&&o.classList.contains("on")){void h.offsetWidth;h.style.cssText=FULL()}setTimeout(()=>o.remove(),620)}if(cur){cancelAnimationFrame(cur.raf);removeEventListener("keydown",cur.key,true);D.removeEventListener("click",cur.guard,true);cur=null}const m=MAIN();if(m)m.classList.remove("lrn-out");D.documentElement.classList.remove("lrn-on")}
function shut(){wipe();if(back&&back.focus)try{back.focus({preventScroll:true})}catch(e){}}
/* ---------- guide chooser ---------- */
function menu(doneK){wipe();S.close();S.ai(false);const d=LS.get(),V=window.FI_LEARN_VIDEO;
 root=D.createElement("div");root.className="lrn-ov";root.setAttribute("translate","no");
 const row=k=>`<button type="button" class="lrn-row${d[k]?" ok":""}" data-k="${k}">${mini(k)}<span class="tx"><b>${UI.l[k][0]}</b><small>${UI.l[k][1]}</small></span><em>${d[k]?svg("ok"):""}</em></button>`;
 root.innerHTML=`<div class="lrn-box" role="dialog" aria-modal="true" aria-label="${UI.h}"><button type="button" class="lrn-x" aria-label="${UI.skip}">✕</button><h3>${doneK?UI.done:UI.h}</h3><p>${doneK?UI.dp:UI.p}</p><div class="lrn-g${V?"":" t3"}">${V?`<button type="button" class="lrn-row vid" data-k="video">${mini("vid")}<span class="tx"><b>${UI.vid[0]}</b><small>${UI.vid[1]}</small></span><em></em></button>`:""}${["site","calc","work"].map(row).join("")}</div><div class="lrn-f"><a href="${window.FI_LEARN_PAGE}">${UI.page}</a><button type="button" data-consult="">${UI.wa}</button></div></div>`;
 D.body.appendChild(root);requestAnimationFrame(()=>requestAnimationFrame(()=>root&&root.classList.add("on")));
 root.onclick=e=>{if(e.target===root||e.target.closest(".lrn-x")||e.target.closest("[data-consult]")){shut();return}const b=e.target.closest("[data-k]");if(b)b.dataset.k==="video"?film():tour(b.dataset.k)};
 const key=e=>{if(e.key==="Escape"){e.stopPropagation();shut()}else if(e.key==="Tab"){const f=[...root.querySelectorAll("button,a")],i=f.indexOf(D.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus()}}};
 cur={raf:0,key,guard:()=>{}};addEventListener("keydown",key,true);root.querySelector(".lrn-row").focus({preventScroll:true})}
/* the film, one file per language; nothing is downloaded before this opens */
function film(){wipe();S.close();S.ai(false);root=D.createElement("div");root.className="lrn-ov";root.setAttribute("translate","no");
 root.innerHTML=`<div class="lrn-box lrn-film" role="dialog" aria-modal="true" aria-label="${UI.vid[0]}"><button type="button" class="lrn-x" aria-label="${UI.skip}">✕</button><video src="${window.FI_LEARN_VIDEO}" poster="img/learn/poster-${L}.webp?v=2" controls autoplay playsinline></video></div>`;
 D.body.appendChild(root);requestAnimationFrame(()=>requestAnimationFrame(()=>root&&root.classList.add("on")));const v=root.querySelector("video");v.play().catch(()=>{});
 const end=()=>{v.pause();menu()};v.onended=end;root.onclick=e=>{if(e.target===root||e.target.closest(".lrn-x")){v.pause();shut()}};
 const key=e=>{if(e.key==="Escape"){e.stopPropagation();v.pause();shut()}};cur={raf:0,key,guard:()=>{}};addEventListener("keydown",key,true);root.querySelector(".lrn-x").focus({preventScroll:true})}
/* ---------- guided part ---------- */
const seen=e=>{if(!e)return false;const r=e.getBoundingClientRect();return r.width>4&&r.height>4&&getComputedStyle(e).visibility!=="hidden"};
const find=s=>{for(const q of s[1])for(const e of D.querySelectorAll(q))if(seen(e))return e;return null};
const spring=a=>{const n=1-(1+a)*Math.exp(-a);return t=>t<=0?0:t>=1?1:(1-(1+a*t)*Math.exp(-a*t))/n},ease=spring(6.8),trail=spring(5.6),wait=ms=>new Promise(r=>setTimeout(r,ms)),frame=()=>new Promise(r=>requestAnimationFrame(()=>r()));
/* From step to step nothing jumps: the lit frame and the box glide to their next place while the page scrolls along with them.
   When a step needs another page (or another calculator tab), the page fades out, changes and fades in under the moving frame. */
function tour(k){wipe();S.close();S.ai(false);D.documentElement.classList.add("lrn-on");const A=STEPS[k],T=TX[k];let i=-1,run=0,G=null,sh=null,from=null,t0=0,dur=1,goal=null,size="",tipH=0;
 root=D.createElement("div");root.className="lrn-t";root.setAttribute("translate","no");
 root.innerHTML=`<div class="lrn-hole"><i></i></div><div class="lrn-tip" role="dialog" aria-label="${UI.l[k][0]}" tabindex="-1"><div class="lrn-bar"><i></i></div><button type="button" class="lrn-x" aria-label="${UI.skip}">✕</button><div class="lrn-in"><small></small><div aria-live="polite"><h4></h4><p></p></div><div class="lrn-nav"><button type="button" class="pv">${UI.prev}</button><button type="button" class="nx"></button></div></div></div>`;
 D.body.appendChild(root);const hole=root.firstChild,tip=root.lastChild,q=s=>tip.querySelector(s);
 const NAV=118,maxY=()=>Math.max(0,D.documentElement.scrollHeight-innerHeight),fixed=e=>!!e.closest("#nav,#fab,#mbar");
 /* where the frame and the box belong once the page has finished scrolling: [top,left,width,height,round, box left, box top] */
 function spot(e){const r=e.getBoundingClientRect(),W=innerWidth,H=innerHeight,p=8,d=goal==null||fixed(e)?0:scrollY-goal,t=Math.max(Math.min(r.top+d-p,H-40),4),b=Math.max(t+20,Math.min(r.bottom+d+p,H-4)),l=Math.max(r.left-p,4),x=Math.min(r.right+p,W-4),w=tip.offsetWidth,h=tipH,g=14;let y,z=null;
  if(H-b>=h+g+8)y=b+g;else if(t>=h+g+8)y=t-g-h;
  else{y=Math.max(8,Math.min(H-h-12,(t+b)/2-h/2));if(l>=w+g+8)z=l-g-w;else if(W-x>=w+g+8)z=x+g;else{y=H-h-12;z=(W-w)/2}}
  if(z==null)z=(l+x)/2-w/2;
  return[t,l,Math.max(0,x-l),b-t,Math.min(22,(b-t)/2),Math.max(12,Math.min(W-w-12,z)),y]}
 function paint(v){const s=v.map(n=>n.toFixed(1)).join();if(s===size)return;size=s;sh=v;hole.style.cssText=`transform:translate(${v[1]}px,${v[0]}px);width:${v[2]}px;height:${v[3]}px;border-radius:${v[4]}px`;tip.style.transform=`translate(${v[5]}px,${v[6]}px)`}
 function loop(now){if(!cur)return;cur.raf=requestAnimationFrame(loop);if(G==null)return;const e=find(A[G]);if(!e)return;if(!sh)return;const f=(now-t0)/dur,k=ease(f),k2=trail(Math.max(0,f-.045)/.955);
  if(goal!=null){if(f>=1){if(cur.s0!=null)scrollTo(0,goal);goal=null;cur.s0=null}else if(cur.s0!=null)scrollTo(0,cur.s0+(goal-cur.s0)*k)}
  const v=spot(e);paint(from&&f<1?v.map((n,j)=>from[j]+(n-from[j])*(j<5?k:k2)):v)}
 function text(){const o=tip.offsetHeight;q("small").textContent=`${UI.l[k][0]} · ${num(i+1)} ${UI.of} ${num(A.length)}`;q("h4").textContent=T[i][0];q("p").textContent=T[i][1];q(".nx").textContent=i===A.length-1?UI.end:UI.next;q(".pv").disabled=!i;q(".lrn-bar i").style.width=(i+1)/A.length*100+"%";
  tip.style.height="auto";tipH=tip.offsetHeight;if(sh){tip.style.height=o+"px";void tip.offsetHeight}tip.style.height=tipH+"px"}
 async function show(n){if(n<0)return;if(n>=A.length){LS.done(k);const b=D.getElementById("lrnTab");if(b)b.classList.remove("new");menu(k);S.calc({restore:1});return}
  const my=++run,dir=n>=i?1:-1,s=A[n],page=!cur.pg||s[0]!==cur.pg||(s[4]&&s[4]!==cur.tab),first=G==null&&!sh,ok=()=>my===run&&cur;i=n;
  tip.classList.add("sw");const m=MAIN(),fade=page&&!(first&&!s[3]&&find(s));if(fade){m.classList.add("lrn-out");G=null;goal=null}
  await wait(first?60:fade?300:190);for(let c=0;fade&&c<20&&+getComputedStyle(m).opacity>.03;c++)await wait(30);if(!ok())return;
  if(page){if(s[0]!==cur.pg)S.go(s[0]);cur.pg=s[0];if(s[4])cur.tab=s[4]}if(s[3])s[3]();
  let e=null;for(let c=0;c<25&&!(e=find(s));c++){await wait(80);if(!ok())return}
  if(!e)return show(n+dir);
  await frame();await frame();if(!ok())return;
  text();const r=e.getBoundingClientRect(),H=innerHeight;let to=null;
  if(!fixed(e)){const room=innerWidth<900?H-tipH-30:H-40,want=r.height<room-NAV?NAV+(room-NAV-r.height)/2.5:NAV;to=Math.min(maxY(),Math.max(0,Math.round(scrollY+r.top-want)))}
  const far=to==null?0:Math.abs(to-scrollY); /* the first step: the light closes in from the whole page */
  if(first){const v=spot(e);paint([-30,-30,innerWidth+60,innerHeight+60,40,v[5],Math.min(v[6]+46,innerHeight-tipH-4)])}from=sh;goal=to;cur.s0=null;
  if(to!=null){if(fade){scrollTo(0,to)}else cur.s0=scrollY}
  dur=first?1300:fade?1150:Math.min(1500,980+far*.45);t0=performance.now();G=n;
  if(fade)m.classList.remove("lrn-out");
  if(first)root.classList.add("on");
  hole.classList.remove("hit");await wait(first?320:90);if(!ok())return;tip.classList.remove("sw");tip.focus({preventScroll:true});await wait(dur*.62);if(ok())hole.classList.add("hit")}
 addEventListener("resize",function f(){if(!root||!root.contains(tip)){removeEventListener("resize",f);return}tip.style.height="auto";tipH=tip.offsetHeight;tip.style.height=tipH+"px"});
 const quit=()=>{shut();S.calc({restore:1})};
 const key=e=>{const f=/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.nodeName);if(e.key==="Escape"){e.stopPropagation();quit()}else if(!f&&(e.key==="ArrowRight"||e.key==="ArrowLeft")){e.preventDefault();const fw=(e.key==="ArrowRight")!==(D.documentElement.dir==="rtl");show(fw?i+1:i-1)}};
 /* only the lit part can be used, and only where the step allows it; its links never leave the guide */
 const guard=e=>{if(!root||root.contains(e.target))return;const x=A[i]&&find(A[i]);if(x&&A[i][2]&&x.contains(e.target)&&!e.target.closest("a[href]")&&!e.target.closest("#fTour"))return;e.preventDefault();e.stopPropagation()};
 cur={raf:0,key,guard,pg:null,tab:null,s0:null};addEventListener("keydown",key,true);D.addEventListener("click",guard,true);
 tip.onclick=e=>{if(e.target.closest(".lrn-x"))quit();else if(e.target.closest(".nx"))show(i+1);else if(e.target.closest(".pv"))show(i-1)};
 cur.raf=requestAnimationFrame(loop);show(0)}
window.FI_TOUR=k=>{back=D.activeElement;if(STEPS[k])tour(k);else if(k==="video"&&window.FI_LEARN_VIDEO)film();else menu()};
})();
