/* Forsat Istanbul assistant for English, Turkish, Arabic and Chinese (the Persian one is js/ai.js).
   It remembers the subject of the talk (cz = citizenship, ik = residence by property, buy = buying, inv = investor permit), so a short
   follow-up such as "how much?" is answered for that subject and names it. When the subject is unclear it asks instead of guessing.
   Rules: a cost answer always starts with the price of the property, never with one small fee. Facts checked December 2026; the same
   facts are in tools/ai/*.txt, so change both. SN and FN are also the chip texts and must match SUB and FAC below. */
(function(){"use strict";
const SN={
 en:{cz:"Turkish citizenship",ik:"Residence by property",buy:"Buying property",inv:"Investor residence"},
 tr:{cz:"Türk vatandaşlığı",ik:"Mülkle ikamet",buy:"Ev satın alma",inv:"Yatırımcı ikameti"},
 ar:{cz:"الجنسية التركية",ik:"الإقامة العقارية",buy:"شراء العقار",inv:"الإقامة الاستثمارية"},
 zh:{cz:"土耳其入籍",ik:"购房居留",buy:"购买房产",inv:"投资居留"}};
const FN={
 en:{main:"conditions",cost:"total cost",time:"how long",docs:"documents",family:"family",deadline:"deadlines",stay:"living in Turkey",work:"work",sell:"selling"},
 tr:{main:"şartlar",cost:"toplam maliyet",time:"ne kadar sürer",docs:"belgeler",family:"aile",deadline:"son tarihler",stay:"Türkiye'de yaşamak",work:"çalışma",sell:"satış"},
 ar:{main:"الشروط",cost:"التكلفة الكاملة",time:"المدة",docs:"الوثائق",family:"العائلة",deadline:"المواعيد النهائية",stay:"العيش في تركيا",work:"العمل",sell:"البيع"},
 zh:{main:"条件",cost:"总费用",time:"多久",docs:"文件",family:"家人",deadline:"期限",stay:"必须住在土耳其吗",work:"工作",sell:"出售"}};
/* interface lines */
const UI={
 en:{con:"The first consultation is free. If you need further services, our team tells you the price in writing before starting.",thx:"You're welcome. Ask whenever you want.",ab:"About: ",which:"Which one do you mean? The answer is different for each.",uns:"I'm not sure what this question is about, and I don't want to guess. Did you mean one of these? You can also ask our team.",miss:"I don't have a reliable answer to this and I don't want to guess. Our team can give you an exact one.",wa:"Ask on WhatsApp",calc:"Cost calculator",src:"Official source",
  rows:["Property price","Title deed fee (4%)","Valuation, translation, registration and earthquake insurance: about","Estimated total"],
  chg:"Rules and fees can change. Please confirm with our team before you decide."},
 tr:{con:"İlk danışmanlık ücretsizdir. Başka hizmetlere ihtiyacınız olursa ekibimiz ücreti başlamadan önce yazılı olarak bildirir.",thx:"Rica ederim. İstediğiniz zaman sorun.",ab:"Konu: ",which:"Hangisini soruyorsunuz? Cevap her biri için farklı.",uns:"Bu sorunun hangi konuyla ilgili olduğundan emin değilim ve tahmin etmek istemem. Bunlardan birini mi kastettiniz? Ekibimize de sorabilirsiniz.",miss:"Bunun için güvenilir bir cevabım yok ve tahmin etmek istemem. Ekibimiz size kesin cevap verebilir.",wa:"WhatsApp'tan sorun",calc:"Maliyet hesaplayıcı",src:"Resmî kaynak",
  rows:["Mülk fiyatı","Tapu harcı (%4)","Değerleme, tercüme, tescil ve deprem sigortası: yaklaşık","Tahmini toplam"],
  chg:"Kurallar ve ücretler değişebilir. Karar vermeden önce ekibimize teyit ettirin."},
 ar:{con:"الاستشارة الأولى مجانية. إذا احتجت إلى خدمات أخرى يخبرك فريقنا بالسعر كتابةً قبل البدء.",thx:"على الرحب والسعة. اسأل متى شئت.",ab:"الموضوع: ",which:"أيّها تقصد؟ الجواب يختلف من موضوع إلى آخر.",uns:"لست متأكدًا من موضوع هذا السؤال ولا أريد أن أخمّن. هل تقصد أحد هذه المواضيع؟ يمكنك أيضًا سؤال فريقنا.",miss:"ليس لدي جواب موثوق عن هذا ولا أريد أن أخمّن. فريقنا يعطيك جوابًا دقيقًا.",wa:"اسأل على واتساب",calc:"حاسبة التكاليف",src:"المصدر الرسمي",
  rows:["سعر العقار","رسوم الطابو (4%)","التقييم والترجمة والتسجيل وتأمين الزلازل: نحو","المجموع التقريبي"],
  chg:"القوانين والرسوم قد تتغير. تأكد من فريقنا قبل أن تقرر."},
 zh:{con:"首次咨询免费。如需后续服务，我们的团队会在开始前书面告知价格。",thx:"不客气，有问题随时问我。",ab:"主题：",which:"您问的是哪一项？每一项的答案不同。",uns:"我不确定这个问题指的是什么，也不想猜测。您是指下面这些吗？也可以直接问我们的团队。",miss:"这个问题我没有可靠的答案，也不想猜测。我们的团队可以给您准确答复。",wa:"在 WhatsApp 上咨询",calc:"费用计算器",src:"官方来源",
  rows:["房产价格","过户税（4%）","评估、翻译、登记和地震保险：约","估计总额"],
  chg:"规定和费用可能变化，决定之前请先向我们的团队确认。"}};
/* answers: one text or several paragraphs. A cost text is [before the table, after the table, …] */
const TX={
en:{
 cz:{main:"Buy property officially valued at <b>$400,000 or more</b>, pay through a bank, and do not sell it for <b>3 years</b>. Your spouse and children under 18 are in the same file. Turkey accepts dual citizenship, and no language test is needed.",
  cost:["The main cost is the property itself: at least <b>$400,000</b>. In the lowest case:","Agent's commission, lawyer, and the government fees for each person's residence permit and passport are extra. Plan for about 6 to 8% on top of the price."],
  time:"From title deed to passport it usually takes a few months to about a year. The law sets no fixed time; complete family documents make the biggest difference.",
  docs:"Passport, birth and marriage certificates (certified and translated), title deed with the 3-year commitment, official valuation report, bank receipts and the currency exchange certificate, certificate of conformity, biometric photos, and the children's documents.",
  family:["Your <b>spouse and children under 18</b> get citizenship with you, on the same property. The child must be under 18 when you apply.","Children over 18 and your parents are not included; they need their own route."],
  deadline:["The programme has no announced end date. These three dates matter:","• Do not sell the property for 3 years after the deed is registered.<br>• A child must be under 18 on the application date, so start early if they are close to 18.<br>• The valuation report is valid for 12 months."],
  stay:"For citizenship through property you do not have to live in Turkey.",
  work:"Turkish citizens need no work permit. Until you become a citizen, you need one.",
  sell:"You can sell after <b>3 years</b>, and you keep the citizenship. If you sell earlier, the condition is broken and the citizenship can be cancelled."},
 ik:{main:["Buy a home valued at <b>$200,000 or more</b> and live in it. The permit is given for up to 2 years each time, often 1 year, and can be renewed while you own the home and live there.","Some neighbourhoods are closed to new foreign registrations, so check before you buy. This is a residence permit, not a passport."],
  cost:["The cost has two parts. <b>1) Buying the home, at least $200,000:</b>","Commission and lawyer are extra. <b>2) The permit itself, for each person (2026 fees):</b> card 964 lira, a residence fee that depends on nationality and length (for Iranians about $80 for 12 months), health insurance and translations. First-time applicants who entered without a visa also pay a visa fee of 9,376 lira."],
  time:"Buying and the title deed usually take a few weeks. After your appointment and complete documents, the immigration office can take up to 90 days to decide.",
  docs:"Title deed in your name, passport with a copy of the entry stamp, 4 biometric photos, health insurance, fee receipts and the signed application form. For family members, translated and certified marriage and birth certificates are added.",
  family:["Your spouse and children are <b>not covered automatically</b> by your property. Each one needs a share in the title deed, or a family permit with its own conditions: enough income, insurance, suitable housing, and usually 1 year of residence by you first.","Our team can check which way fits your family."],
  deadline:"Apply for renewal within the last 60 days before your permit ends. Register your address within 20 working days after you get the permit. More than 120 days outside Turkey in one year can lead to cancellation.",
  stay:"You must really live in the home. If you spend more than 120 days outside Turkey in one year, the permit can be cancelled or not renewed.",
  work:"No. This permit does not give the right to work. For a job you need a separate work permit.",
  sell:"You may sell whenever you want, but the reason for your permit ends with the sale. You then need another property or another type of permit."},
 buy:{main:"The steps are: choose the property, check the deed and debts, get a Turkish tax number, get the official valuation report, pay through a bank, then sign the transfer at the land registry. A passport needs $400,000 or more; residence needs $200,000 or more.",
  cost:["Besides the price, count these too. Example for a $400,000 property:","The buyer's commission is capped by law at 2% plus VAT, and a lawyer is extra. Altogether plan for about 6 to 8% on top of the price. A new home from the builder may also have VAT."],
  time:"If the documents are ready, checks, valuation and the title deed usually take a few days to a few weeks.",
  docs:"Passport with a certified translation, Turkish tax number, photo, official valuation report, earthquake insurance (DASK) and proof of bank payment. If you cannot come, a certified power of attorney.",
  family:"You can buy in one name or share the deed between family members. For citizenship, your spouse and children under 18 are included. For residence they are not automatic; each needs a share in the deed or a family permit.",
  deadline:"Buying has no deadline. The valuation report is valid for 12 months, so finish the transfer in that time.",
  stay:"Not needed. Foreigners can buy without living in Turkey, and even without travelling, through a power of attorney.",
  sell:"You can sell whenever you want. Two limits: 3 years if you used it for citizenship, and possible income tax on the profit if you sell within 5 years."},
 inv:{main:["Since November 2026 Turkey has an investor residence permit: about <b>$150,000 for 3 years</b> or <b>$200,000 for 5 years</b>. The money goes into financial investment, <b>not property</b>, and it does not count for citizenship.","The details are new and may change, so please check your case with our team."]},
 cmp:["<b>Citizenship:</b> property from $400,000, no sale for 3 years, passport for you, your spouse and children under 18. You do not have to live in Turkey.","<b>Residence by property:</b> home from $200,000, you must live there, renewed every 1 to 2 years. No passport, and family members are not automatic."]},
tr:{
 cz:{main:"Resmî değeri <b>en az 400.000 dolar</b> olan gayrimenkul alın, ödemeyi bankadan yapın ve <b>3 yıl</b> satmayın. Eşiniz ve 18 yaş altı çocuklarınız aynı dosyadadır. Türkiye çifte vatandaşlığı kabul eder; dil sınavı yoktur.",
  cost:["Asıl maliyet gayrimenkulün kendisidir: en az <b>400.000 dolar</b>. En düşük durumda:","Emlak komisyonu, avukat ve her kişinin ikamet ve pasaport harçları ayrıdır. Fiyatın üzerine yaklaşık %6-8 ayırın."],
  time:"Tapudan pasaporta genellikle birkaç ay ile yaklaşık bir yıl arası sürer. Kanunda sabit bir süre yok; en çok aile belgelerinin tam olması etkiler.",
  docs:"Pasaport, onaylı ve tercümeli doğum ve evlilik belgeleri, 3 yıl taahhütlü tapu, resmî değerleme raporu, banka dekontları ve döviz alım belgesi, uygunluk belgesi, biyometrik fotoğraf ve çocukların belgeleri.",
  family:["<b>Eşiniz ve 18 yaş altı çocuklarınız</b> aynı gayrimenkulle sizinle birlikte vatandaşlık alır. Çocuk başvuru tarihinde 18 yaşından küçük olmalıdır.","18 yaş üstü çocuklar ve anne babanız dahil değildir; onlar için ayrı yol gerekir."],
  deadline:["Program için açıklanmış bir bitiş tarihi yok. Şu üç tarih önemli:","• Tapu tescilinden sonra 3 yıl satmayın.<br>• Çocuk başvuru tarihinde 18 yaş altında olmalı; 18'e yakınsa erken başlayın.<br>• Değerleme raporu 12 ay geçerlidir."],
  stay:"Gayrimenkulle vatandaşlık için Türkiye'de yaşamanız gerekmez.",
  work:"Türk vatandaşının çalışma izni almasına gerek yoktur. Vatandaş olana kadar izin gerekir.",
  sell:"<b>3 yıl</b> sonra satabilirsiniz ve vatandaşlığınız kalır. Daha erken satarsanız şart bozulur ve vatandaşlık iptal edilebilir."},
 ik:{main:["Değeri <b>en az 200.000 dolar</b> olan bir ev alın ve içinde yaşayın. İzin her seferinde en fazla 2 yıl, çoğu zaman 1 yıl verilir; ev sizin olduğu ve orada yaşadığınız sürece uzatılabilir.","Bazı mahalleler yeni yabancı kaydına kapalıdır; almadan önce kontrol edin. Bu bir ikamet iznidir, pasaport değildir."],
  cost:["Maliyet iki bölümdür. <b>1) Evi almak, en az 200.000 dolar:</b>","Komisyon ve avukat ayrıdır. <b>2) İznin kendisi, kişi başı (2026 ücretleri):</b> kart 964 lira, uyruğa ve süreye göre ikamet harcı (İranlılar için 12 ay yaklaşık 80 dolar), sağlık sigortası ve tercüme. Vizesiz girip ilk kez başvuranlar 9.376 lira vize harcı da öder."],
  time:"Alım ve tapu genellikle birkaç hafta sürer. Randevu ve tam belgelerden sonra göç idaresinin karar için 90 güne kadar süresi vardır.",
  docs:"Adınıza tapu, pasaport ve giriş damgası fotokopisi, 4 biyometrik fotoğraf, sağlık sigortası, harç makbuzları ve imzalı başvuru formu. Aile için tercümeli ve onaylı evlilik ve doğum belgeleri eklenir.",
  family:["Eşiniz ve çocuklarınız sizin evinizle <b>otomatik olarak</b> ikamet almaz. Her biri tapuda pay sahibi olmalı ya da ayrı şartları olan aile ikameti almalıdır: yeterli gelir, sigorta, uygun konut ve genellikle sizin önce 1 yıl ikametiniz.","Ailenize hangisinin uyduğunu ekibimiz kontrol edebilir."],
  deadline:"Uzatma başvurusunu izin bitmeden önceki son 60 gün içinde yapın. İzni aldıktan sonra 20 iş günü içinde adresinizi kaydettirin. Bir yılda 120 günden fazla Türkiye dışında kalmak iptale yol açabilir.",
  stay:"Evde gerçekten yaşamanız gerekir. Bir yılda 120 günden fazla Türkiye dışında kalırsanız izin iptal edilebilir veya uzatılmayabilir.",
  work:"Hayır. Bu izin çalışma hakkı vermez. İş için ayrı çalışma izni gerekir.",
  sell:"İstediğiniz zaman satabilirsiniz, ama satışla birlikte izninizin dayanağı biter. Başka bir ev ya da başka bir izin türü gerekir."},
 buy:{main:"Adımlar: gayrimenkulü seçin, tapu ve borçları kontrol edin, vergi numarası alın, resmî değerleme raporu alın, bankadan ödeyin ve tapu müdürlüğünde devri imzalayın. Pasaport için en az 400.000, ikamet için en az 200.000 dolar gerekir.",
  cost:["Fiyat dışında bunları da hesaplayın. 400.000 dolarlık bir gayrimenkul için örnek:","Alıcı komisyonu yasal olarak en fazla %2 + KDV'dir; avukat ayrıdır. Toplamda fiyatın üzerine yaklaşık %6-8 ayırın. İnşaat firmasından yeni evde KDV de olabilir."],
  time:"Belgeler hazırsa kontrol, değerleme ve tapu genellikle birkaç gün ile birkaç hafta sürer.",
  docs:"Onaylı tercümeli pasaport, vergi numarası, fotoğraf, resmî değerleme raporu, deprem sigortası (DASK) ve banka ödeme belgesi. Gelemiyorsanız onaylı vekâletname.",
  family:"Tek kişi adına alabilir ya da tapuyu aile üyeleri arasında paylaşabilirsiniz. Vatandaşlıkta eş ve 18 yaş altı çocuklar dahildir. İkamette otomatik değildir; her biri için tapuda pay ya da aile ikameti gerekir.",
  deadline:"Satın almanın son tarihi yok. Değerleme raporu 12 ay geçerlidir; devri bu sürede bitirin.",
  stay:"Gerekmez. Yabancılar Türkiye'de yaşamadan, hatta vekâletle hiç gelmeden satın alabilir.",
  sell:"İstediğiniz zaman satabilirsiniz. İki sınır var: vatandaşlık için kullandıysanız 3 yıl; 5 yıl içinde satarsanız kâr üzerinden gelir vergisi çıkabilir."},
 inv:{main:["Kasım 2026'dan beri Türkiye'de yatırımcı ikameti var: yaklaşık <b>3 yıl için 150.000 dolar</b> veya <b>5 yıl için 200.000 dolar</b>. Para finansal yatırıma gider, <b>gayrimenkule değil</b>, ve vatandaşlık için sayılmaz.","Ayrıntılar yeni ve değişebilir; durumunuzu ekibimize kontrol ettirin."]},
 cmp:["<b>Vatandaşlık:</b> 400.000 dolardan başlayan gayrimenkul, 3 yıl satmama, size, eşinize ve 18 yaş altı çocuklarınıza pasaport. Türkiye'de yaşamanız gerekmez.","<b>Mülkle ikamet:</b> 200.000 dolardan başlayan ev, içinde yaşamak gerekir, 1-2 yılda bir uzatılır. Pasaport vermez ve aile otomatik dahil değildir."]},
ar:{
 cz:{main:"اشترِ عقارًا قيمته الرسمية <b>400,000 دولار على الأقل</b>، وادفع عبر البنك، ولا تبعه لمدة <b>3 سنوات</b>. الزوج أو الزوجة والأبناء دون 18 عامًا في الملف نفسه. تركيا تقبل ازدواج الجنسية ولا يوجد اختبار لغة.",
  cost:["التكلفة الأساسية هي العقار نفسه: <b>400,000 دولار</b> على الأقل. في أقل حالة:","عمولة الوسيط والمحامي ورسوم الإقامة وجواز السفر لكل شخص منفصلة. احسب نحو 6 إلى 8% فوق السعر."],
  time:"من الطابو إلى جواز السفر تستغرق العملية عادة من بضعة أشهر إلى نحو سنة. القانون لا يحدد مدة ثابتة، واكتمال وثائق العائلة هو الأهم.",
  docs:"جواز السفر، شهادات الميلاد والزواج مصدّقة ومترجمة، الطابو مع تعهد 3 سنوات، تقرير التقييم الرسمي، إيصالات البنك وشهادة شراء العملة، شهادة المطابقة، صور بيومترية ووثائق الأبناء.",
  family:["<b>الزوج أو الزوجة والأبناء دون 18 عامًا</b> يحصلون على الجنسية معك بالعقار نفسه. يجب أن يكون عمر الابن أقل من 18 عند تقديم الطلب.","الأبناء فوق 18 عامًا والوالدان غير مشمولين، ويحتاجون إلى طريق خاص بهم."],
  deadline:["لا يوجد تاريخ انتهاء معلن للبرنامج. هذه المواعيد الثلاثة مهمة:","• لا تبع العقار لمدة 3 سنوات بعد تسجيل الطابو.<br>• يجب أن يكون عمر الابن أقل من 18 يوم تقديم الطلب، فابدأ مبكرًا إن كان قريبًا من 18.<br>• تقرير التقييم صالح لمدة 12 شهرًا."],
  stay:"الجنسية عن طريق العقار لا تشترط أن تعيش في تركيا.",
  work:"المواطن التركي لا يحتاج إلى تصريح عمل. قبل الحصول على الجنسية تحتاج إلى تصريح.",
  sell:"يمكنك البيع بعد <b>3 سنوات</b> وتبقى الجنسية. إذا بعت قبل ذلك فقد خالفت الشرط ويمكن إلغاء الجنسية."},
 ik:{main:["اشترِ منزلًا قيمته <b>200,000 دولار على الأقل</b> وعِش فيه. تُمنح الإقامة لمدة تصل إلى سنتين كل مرة، وغالبًا سنة واحدة، وتتجدد ما دمت تملك المنزل وتعيش فيه.","بعض الأحياء مغلقة أمام تسجيل الأجانب الجدد، فتحقق قبل الشراء. هذه إقامة وليست جواز سفر."],
  cost:["التكلفة قسمان. <b>1) شراء المنزل، 200,000 دولار على الأقل:</b>","العمولة والمحامي منفصلان. <b>2) الإقامة نفسها لكل شخص (رسوم 2026):</b> البطاقة 964 ليرة، ورسم إقامة حسب الجنسية والمدة (للإيرانيين نحو 80 دولارًا لـ 12 شهرًا)، والتأمين الصحي والترجمة. من دخل بلا تأشيرة ويقدّم أول مرة يدفع أيضًا رسم تأشيرة 9,376 ليرة."],
  time:"الشراء والطابو يستغرقان عادة بضعة أسابيع. بعد الموعد واكتمال الوثائق، لدى إدارة الهجرة حتى 90 يومًا لاتخاذ القرار.",
  docs:"الطابو باسمك، جواز السفر مع نسخة ختم الدخول، 4 صور بيومترية، تأمين صحي، إيصالات الرسوم واستمارة الطلب موقعة. ولأفراد العائلة تُضاف شهادات الزواج والميلاد مترجمة ومصدّقة.",
  family:["الزوج أو الزوجة والأبناء <b>لا يحصلون تلقائيًا</b> على الإقامة بعقارك. يحتاج كل منهم إلى حصة في الطابو أو إلى إقامة عائلية لها شروطها: دخل كافٍ، وتأمين، وسكن مناسب، وعادة سنة إقامة لك أولًا.","يمكن لفريقنا أن يتحقق من الطريق المناسب لعائلتك."],
  deadline:"قدّم طلب التجديد خلال آخر 60 يومًا قبل انتهاء الإقامة. سجّل عنوانك خلال 20 يوم عمل بعد الحصول عليها. البقاء أكثر من 120 يومًا خارج تركيا في سنة واحدة قد يؤدي إلى الإلغاء.",
  stay:"يجب أن تعيش فعلًا في المنزل. إذا بقيت أكثر من 120 يومًا خارج تركيا في سنة واحدة فقد تُلغى الإقامة أو لا تُجدَّد.",
  work:"لا. هذه الإقامة لا تعطي حق العمل. تحتاج إلى تصريح عمل منفصل.",
  sell:"يمكنك البيع متى شئت، لكن سبب الإقامة ينتهي مع البيع. ستحتاج إلى عقار آخر أو نوع آخر من الإقامة."},
 buy:{main:"الخطوات: اختيار العقار، فحص الطابو والديون، الحصول على رقم ضريبي، تقرير التقييم الرسمي، الدفع عبر البنك، ثم توقيع نقل الملكية في دائرة الطابو. جواز السفر يحتاج إلى 400,000 دولار على الأقل، والإقامة إلى 200,000 دولار على الأقل.",
  cost:["إلى جانب السعر، احسب هذه أيضًا. مثال لعقار بقيمة 400,000 دولار:","عمولة المشتري لا تتجاوز قانونًا 2% مع الضريبة، والمحامي منفصل. إجمالًا احسب نحو 6 إلى 8% فوق السعر. وقد تُضاف ضريبة القيمة المضافة على منزل جديد من المطوّر."],
  time:"إذا كانت الوثائق جاهزة، فالفحص والتقييم والطابو تستغرق عادة من بضعة أيام إلى بضعة أسابيع.",
  docs:"جواز السفر مع ترجمة مصدّقة، الرقم الضريبي، صورة، تقرير التقييم الرسمي، تأمين الزلازل (DASK) وإثبات الدفع البنكي. وإذا لم تستطع الحضور فوكالة مصدّقة.",
  family:"يمكنك الشراء باسم واحد أو تقسيم الطابو بين أفراد العائلة. في الجنسية يُشمل الزوج أو الزوجة والأبناء دون 18 عامًا. أما الإقامة فليست تلقائية؛ يحتاج كل منهم إلى حصة في الطابو أو إقامة عائلية.",
  deadline:"لا يوجد موعد نهائي للشراء. تقرير التقييم صالح 12 شهرًا، فأكمل نقل الملكية خلالها.",
  stay:"غير مطلوب. يمكن للأجانب الشراء دون العيش في تركيا، وحتى دون السفر عن طريق وكالة.",
  sell:"يمكنك البيع متى شئت. هناك حدّان: 3 سنوات إذا استخدمته للجنسية، واحتمال ضريبة دخل على الربح إذا بعت خلال 5 سنوات."},
 inv:{main:["منذ نوفمبر 2026 توجد في تركيا إقامة للمستثمر: نحو <b>150,000 دولار لـ 3 سنوات</b> أو <b>200,000 دولار لـ 5 سنوات</b>. يذهب المال إلى استثمار مالي <b>وليس إلى عقار</b>، ولا يُحسب للجنسية.","التفاصيل جديدة وقد تتغير، فتحقق من حالتك مع فريقنا."]},
 cmp:["<b>الجنسية:</b> عقار من 400,000 دولار، دون بيع 3 سنوات، وجواز سفر لك ولزوجك وأبنائك دون 18 عامًا. لا يلزم أن تعيش في تركيا.","<b>الإقامة العقارية:</b> منزل من 200,000 دولار، يجب أن تعيش فيه، وتُجدَّد كل سنة إلى سنتين. لا تعطي جواز سفر، والعائلة ليست مشمولة تلقائيًا."]},
zh:{
 cz:{main:"购买官方评估价<b>至少 400,000 美元</b>的房产，通过银行付款，并且<b>3 年</b>内不出售。配偶和 18 岁以下子女在同一份申请中。土耳其承认双重国籍，也没有语言考试。",
  cost:["主要费用是房产本身：至少 <b>400,000 美元</b>。最低情况：","中介佣金、律师费以及每个人的居留和护照政府费用另计。请在房价之外准备约 6% 至 8%。"],
  time:"从拿到房产证到拿到护照，通常需要几个月到一年左右。法律没有规定固定时间，家庭文件是否齐全影响最大。",
  docs:"护照、经认证并翻译的出生证和结婚证、带 3 年不出售承诺的房产证、官方评估报告、银行付款凭证和外汇兑换证明、合格证明、生物识别照片以及子女的文件。",
  family:["<b>配偶和 18 岁以下子女</b>凭同一房产与您一起入籍。递交申请时子女必须未满 18 岁。","18 岁以上的子女和父母不包括在内，需要另走途径。"],
  deadline:["该项目没有公布截止日期。请注意以下三点：","• 房产登记后 3 年内不要出售。<br>• 递交申请当天子女必须未满 18 岁，快满 18 岁请尽早开始。<br>• 评估报告有效期为 12 个月。"],
  stay:"通过购房入籍不要求您住在土耳其。",
  work:"土耳其公民不需要工作许可。入籍之前则需要。",
  sell:"<b>3 年</b>后可以出售，国籍保留。如果提前出售，就违反了条件，国籍可能被取消。"},
 ik:{main:["购买价值<b>至少 200,000 美元</b>的住房并实际居住。每次最长批 2 年，常见为 1 年；只要您拥有并住在该房，就可以续签。","部分街区不再接受新的外国人登记，购买前请先核实。这是居留许可，不是护照。"],
  cost:["费用分两部分。<b>1）购买住房，至少 200,000 美元：</b>","佣金和律师费另计。<b>2）居留本身，每人（2026 年标准）：</b>居留卡 964 里拉；居留费按国籍和时长计算（伊朗人 12 个月约 80 美元）；另有医疗保险和翻译费。免签入境且首次申请的人还要付 9,376 里拉签证费。"],
  time:"购房和过户通常需要几周。预约面谈并交齐文件后，移民局最长有 90 天作出决定。",
  docs:"您名下的房产证、护照及入境章复印件、4 张生物识别照片、医疗保险、缴费凭证和签名的申请表。家人还需经翻译和认证的结婚证与出生证。",
  family:["配偶和子女<b>不会自动</b>凭您的房产获得居留。每个人需要在房产证上有份额，或者申请家庭居留，并满足其条件：足够收入、保险、合适住房，通常您还要先居留满 1 年。","我们的团队可以帮您确认哪种方式适合您的家庭。"],
  deadline:"请在居留到期前最后 60 天内申请续签。拿到居留后 20 个工作日内登记地址。一年内在土耳其境外超过 120 天，居留可能被取消。",
  stay:"您必须真正住在该房。如果一年内在土耳其境外超过 120 天，居留可能被取消或不予续签。",
  work:"不可以。这种居留不包含工作权利，工作需要另外申请工作许可。",
  sell:"您可以随时出售，但出售后居留的依据就没有了，需要另一处房产或其他类型的居留。"},
 buy:{main:"步骤：选房、核查房产证和欠款、办理土耳其税号、取得官方评估报告、通过银行付款，然后在地契局签字过户。入籍需要至少 400,000 美元，居留需要至少 200,000 美元。",
  cost:["除了房价，还要计算以下费用。以 400,000 美元的房产为例：","买方佣金依法最高为 2% 加增值税，律师费另计。总共请在房价之外准备约 6% 至 8%。从开发商购买新房可能还有增值税。"],
  time:"如果文件齐全，核查、评估和过户通常需要几天到几周。",
  docs:"经认证翻译的护照、土耳其税号、照片、官方评估报告、地震保险（DASK）和银行付款证明。如果您不能到场，需要经认证的委托书。",
  family:"可以用一个人的名字购买，也可以由家人共有。入籍时包括配偶和 18 岁以下子女。居留则不是自动的，每个人需要房产证上的份额或家庭居留。",
  deadline:"购房没有截止日期。评估报告有效期为 12 个月，请在此期间完成过户。",
  stay:"不需要。外国人不住在土耳其也可以购买，甚至可以通过委托书而无需前来。",
  sell:"您可以随时出售。有两点限制：若用于入籍，3 年内不能卖；5 年内出售，利润可能要缴所得税。"},
 inv:{main:["自 2026 年 11 月起，土耳其有投资者居留：约 <b>150,000 美元对应 3 年</b>，或 <b>200,000 美元对应 5 年</b>。资金用于金融投资，<b>不是房产</b>，也不能用于入籍。","细则刚出台，可能变化，请向我们的团队确认您的情况。"]},
 cmp:["<b>入籍：</b>房产 400,000 美元起，3 年内不出售，您、配偶和 18 岁以下子女获得护照。不要求住在土耳其。","<b>购房居留：</b>住房 200,000 美元起，必须实际居住，每 1 至 2 年续签。没有护照，家人也不自动包括。"]}};
/* one spelling for matching: lower case, no accents, plain Turkish and Arabic letters */
/* (the Arabic letter ئ arrives here as ي, so the lists below write it that way) */
const nz=s=>String(s).toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f\u064b-\u065f\u0670\u0640]/g,"").replace(/ı/g,"i").replace(/[أإآٱ]/g,"ا").replace(/ى/g,"ي").replace(/[ةۀ]/g,"ه").replace(/ک/g,"ك").replace(/ی/g,"ي").replace(/[\u0660-\u0669]/g,d=>d.charCodeAt(0)-0x660).replace(/(\d)[,.٬](?=\d{3})/g,"$1").replace(/['’`]/g,"").replace(/[^\p{L}\p{N}%$]+/gu," ").trim();
const SUB=[
 ["inv",/invest\w* (residen|permit)|residen\w* (by|through|for|via) invest|yatirim\w* (ikamet|oturum)|اقامه (ال)?(استثمار|مستثمر)|الاقامه الاستثمار|投资(者)?居留/],
 ["cz",/citizen|passport|nationalit|vatandas|pasaport|جنسي|جواز|تجنيس|مواطن|入籍|护照|国籍|公民|\b400 ?(k|000|bin|الف)|40万/],
 ["ik",/residen|(?<!work )permit|ikamet|oturum|اقام|居留|居住证|\b200 ?(k|000|bin|الف)|20万/],
 ["buy",/\b(buy|buying|purchas\w*|propert\w*|house|home|flat|apartment|tapu|title deed|deed)\b|satin al|\balim\b|\bev (al|icin)|gayrimenkul|konut|daire|\bmulk|شراء|اشتري|عقار|منزل|بيت|شقه|طابو|买房|购房|购买|房产|房子|地契/]];
const FAC=[
 ["sell",/\b(keep|hold) (it|the)|elde tut|اي مدي|يجب الاحتفاظ|持有/],
 ["deadline",/deadline|until when|last date|by when|\bexpir|\bvalid|\bend date|son (tarih|gun|basvuru)|ne zamana kadar|suresi (dol|bit)|gecerli|مهله|موعد|مواعيد|تنتهي|ينتهي|حتي متي|صلاحي|截止|期限|到期|有效期/],
 ["docs",/document|paperwork|\bpapers?\b|belge|evrak|وثايق|وثيق|مستند|اوراق|文件|材料|证件|资料/],
 ["time",/how (long|quick|fast|soon)|how many (month|day|week|year)|duration|timeline|\btime\b|when (will|do|can|would)|processing|ne kadar (sur|zaman|vakit)|kac (ay|gun|hafta|yil)|\bsure(si|c)\b|ne zaman|كم من الوقت|كم (شهر|يوم|سن|مده|يستغرق|ياخذ)|يستغرق|مده|متي|كم الوقت|多久|多长|时间|几个月|几年|什么时候|周期/],
 ["cost",/\bcosts?\b|\bfees?\b|\bprices?\b|how much|\btotal\b|expens|\btax(es)?\b|charges?\b|\bbudget|cheap|ne kadar(?! (sur|zaman|vakit))|kac (para|tl|dolar|lira|bin)|\bkaca\b|ucret|maliyet|masraf|harc|vergi|fiyat|butce|toplam|المجموع|تكل|تكاليف|رسوم|رسم|سعر|ضريب|مصاريف|بكم|ثمن|^(و )?كم( |$)(?!(من الوقت|شهر|يوم|سن|مده))|总共|多少|费|成本|税|价格|花/],
 ["sell",/\b(re)?(sell|sale|selling|sold)\b|\bsat(mak|abil|is|ar|sam|may)|بيع|ابيع|卖|出售|转售/],
 ["work",/\bwork(ing)?\b|\bjob|calis|\bis (bul|izni)|العمل|اعمل|عمل|工作|上班/],
 ["stay",/(live|living|stay|staying|move|reside|be) (there|in turk\w*|in the)|without (travel|visit|com)\w*|gelmeden|yasamam|(leave|outside|abroad|away)|yasamak|yasamam|kalmak|kalmam|yurt disi|disinda|العيش|اعيش|البقاء|ابقي|خارج|السفر|دون السفر|不去|居住吗|必须住|住在|住满|离开|境外|居住要求/],
 ["family",/famil|\bwife|husband|spouse|child|\bkids?\b|\bson\b|daughter|parent|mother|father|\baile|\bes(im|imi|ime|i)\b|cocu|\bcocug|\bkiz(im|i)|oglu|\banne|\bbaba|عايل|اسرت|زوج|طفل|اطفال|اولاد|ابن|بنت|والد|امي|ابي|家人|家庭|家属|妻|老婆|老公|丈夫|配偶|孩子|子女|父母|儿子|女儿/],
 ["main",/requirement|condition|\bhow (do|can|to)|minimum|eligib|qualify|\bsart|kosul|nasil|شروط|شرط|كيف|الحد الادني|条件|要求|怎么|如何|最低/]];
/* other subjects: the short list in kb.js answers the first group, the team answers the second */
const LIST=/\b(rent\w*|lease|yield|instal\w*|down payment|payment plan|district\w*|neighbou?rhood\w*|area|exchange|rate|toman|bank\w*|transfer|visit\w*|video|viewing|scam|safe|trust|fraud|school\w*|office|address|hello|hi|hey|projects?)\b|\bkira|getiri|taksit|pesinat|odeme plani|semt|\bbolge|\bkur\b|doviz|banka|havale|ziyaret|goruntulu|guven|dolandir|okul|\bofis|adres|merhaba|selam|proje|ايجار|عايد|قسط|اقساط|دفعه|منطقه|الاحياء|صرف|بنك|تحويل|زياره|معاينه|احتيال|امن|مدرس|مكتب|عنوان|مرحبا|السلام|اهلا|مشروع|مشاريع|租|分期|首付|区域|街区|汇率|银行|汇款|看房|视频|诈骗|安全|学校|办公室|地址|你好|您好|项目/;
const OUT=/cost of living|living costs?|universit|tuition|student|hospital|doctor|health|driv(e|ing)|licen[cs]e|flight|ticket|taxi|metro|hotel|weather|food|restaurant|visa\b|military|army|marri|divorce|compan(y|ies)|business|tax number|phone|internet|yasam (maliyet|masraf)|gecim|universite|ogrenci|hastane|doktor|saglik|ehliyet|ucak|bilet|otel|hava durumu|yemek|vize|asker|evlen|bosan|sirket|vergi numarasi|telefon|تكاليف المعيشه|المعيشه|جامع|طالب|مستشفي|طبيب|صحي|رخصه|طيران|تذكر|فندق|الطقس|طعام|مطعم|تاشير|فيزا|عسكر|خدمه العلم|زواج|طلاق|شركه|رقم ضريبي|هاتف|生活费|生活成本|大学|学生|医院|医生|驾照|机票|出租车|酒店|天气|餐|签证|兵役|结婚|离婚|公司|税号|手机/;
/* "the property" inside a passport talk stays on the passport; "buying a house" is its own subject */
const BUYING=/\balim\b|\b(buying|purchas\w*|when (i|you|we) buy)\b|satin al|شراء|买房|购房|购买房/;
const CMP=/differen|compare|\bvs\b|versus|better|which (one|is)|\bfark|hangisi|karsilastir|الفرق|مقارن|افضل|ايهما|区别|哪个|比较|不同/;
const OK=/^(the|and|what|whats|about|for|for me|this|that|these|those|does|did|will|would|should|could|have|need|needed|want|with|from|again|also|then|total|altogether|everything|all|they|them|their|there|take|takes|tell|please|okay|many|much|more|turkey|turkish|apply|application|include|included|including|get|gets|pay|years?|months?|days?|weeks?|when|long|which|where|after|before|under|over|same|must|still|whole|process|government|main|exactly|roughly|approximately|extra|other|side|toplam|hepsi|bunun|bunu|icin|peki|nedir|neler|hangi|gerekli|gerekiyor|lazim|gerekir|olur|alir|alabilir|miyim|misin|bana|benim|bizim|turkiye|turkiyede|zorunda|later|sonradan|surer|surecek|aliyor|تستغرق|var|yok|yil|yilda|sonra|once|basvuru|basvurusu|tarihi|basvurular|basvurmak|tarihi|هل|ماذا|هي|هو|عن|في|من|الي|علي|لي|معي|هذا|هذه|ذلك|كله|كلها|المطلوبه|المطلوب|اللازمه|يجب|يمكن|يمكنني|ان|تركيا|كامل|الكامل|الكليه|اجمالي|سنوات|يحصل|يحصلون|احتاج|ايضا|وماذا|يكلف)$/;
const THX=/^(thanks?|thank you|thx|ok(ay)?|great|perfect|bye|goodbye|tesekkur\w*|sagol|tamam|شكرا|حسنا|مع السلامه|谢谢|好的|再见)( |$)/,SURE=/\b(sure|certain|correct|true)\b|emin mi|dogru mu|متاكد|صحيح|确定|真的/;
const strange=n=>{const on=new Array(n.length).fill(false);FAC.forEach(x=>{for(const m of n.matchAll(new RegExp(x[1].source,"g")))on.fill(true,m.index,m.index+m[0].length)});let i=0;return n.split(" ").some(w=>{const a=i;i+=w.length+1;return w.length>3&&!OK.test(w)&&!on.slice(a,a+w.length).includes(true)})};
window.FIML_MAKE=function(C){const L=SN[C.L]?C.L:"en",U=UI[L],T=TX[L],M={s:null,p:null};
 const usd=v=>L==="tr"?Math.round(v).toLocaleString("de-DE")+" dolar":L==="ar"?Math.round(v).toLocaleString("en-US")+" دولار":L==="zh"?Math.round(v).toLocaleString("en-US")+" 美元":"$"+Math.round(v).toLocaleString("en-US");
 const P=x=>[].concat(x).map(t=>`<p>${t}</p>`).join(""),name=(s,f)=>SN[L][s]+": "+FN[L][f];
 const btn=(q,calc)=>`<div class="ai-act">${calc?`<a class="b2" href="#calc">${U.calc}</a>`:""}<a class="b1" href="${C.wa(q||"")}" target="_blank" rel="noopener">${U.wa}</a></div>`;
 /* the same sum as the site's calculator */
 const table=p=>{const c=C.SET.costs||{},tl=v=>C.R.try?v/C.R.try:0,o=(+c.val||1500)+(+c.notary||700)+(tl(+c.fund||0)||650)+(tl(+c.dask||0)||50);
  return`<ul class="ai-l"><li>${U.rows[0]}: ${usd(p)}</li><li>${U.rows[1]}: ${usd(p*.04)}</li><li>${U.rows[2]} ${usd(o)}</li><li><b>${U.rows[3]}: ${usd(p*1.04+o)}</b></li></ul>`};
 const text=(s,f)=>f==="cost"&&T[s].cost?P(T[s].cost[0])+table(s==="ik"?2e5:4e5)+P(T[s].cost.slice(1)):P(T[s][f]);
 const NEXT={main:["cost","docs","time","family"],cost:["docs","time","family","main"],time:["docs","cost","family","deadline"],docs:["cost","time","family","deadline"],family:["cost","docs","deadline","time"],deadline:["time","docs","cost","family"],stay:["cost","family","work","deadline"],work:["stay","cost","family","docs"],sell:["cost","deadline","stay","family"]};
 const src=s=>s==="cz"?"https://www.invest.gov.tr/en/investmentguide/pages/acquiring-property-and-citizenship.aspx":s==="ik"?"https://en.goc.gov.tr/":"";
 const say=(s,fs,q)=>{M.s=s;M.p=null;fs=fs.filter(f=>T[s][f]);if(!fs.length)fs=["main"];const f=fs[0],u=src(s);
  return{ml:1,topic:s,facet:f,h:`<p class="ai-tp">${U.ab}${SN[L][s]}</p>`+fs.map(x=>text(s,x)).join("")+(fs.includes("cost")||fs.includes("deadline")||s==="inv"?P(U.chg):"")+(u?`<small class="ai-src">${U.src}: <a href="${u}" target="_blank" rel="noopener">${u.split("/")[2].replace("www.","")}</a></small>`:"")+btn(SN[L][s]+": "+q,fs.includes("cost")),
   chips:s==="inv"?[name("cz","main"),name("ik","main"),name("buy","main")]:NEXT[f].filter(x=>T[s][x]&&!fs.includes(x)).map(x=>name(s,x))}};
 const which=f=>{M.p=f;return{ml:1,facet:f,ask:1,h:P(U.which),chips:["cz","ik","buy"].map(s=>name(s,f))}};
 return{M,reply(q){const n=nz(q);if(!n)return null;
  if(/consult|danisma|استشار|咨询/.test(n)&&n.length<60)return{ml:1,talk:1,h:P(U.con)+btn(""),chips:["cz","ik","buy"].map(s=>name(s,"main"))};
  if(n.split(" ").length<4&&THX.test(n))return{ml:1,talk:1,h:P(U.thx),chips:(M.s&&M.s!=="inv"?["cost","docs","time"].map(f=>name(M.s,f)):["cz","ik","buy"].map(s=>name(s,"main")))};
  if(n.split(" ").length<6&&SURE.test(n)&&!SUB.some(x=>x[1].test(n)))return{ml:1,talk:1,h:P(U.chg)+btn(q),chips:(M.s&&M.s!=="inv"?["cost","docs","deadline"].map(f=>name(M.s,f)):[])};
  let subs=SUB.filter(x=>x[1].test(n)).map(x=>x[0]);if(subs.includes("inv"))subs=subs.filter(s=>s!=="ik"&&s!=="buy");
  const strong=subs.filter(s=>s!=="buy"),fs=FAC.filter(x=>x[1].test(n)).map(x=>x[0]).filter((f,i,a)=>a.indexOf(f)===i&&!(f==="time"&&a[0]==="sell")&&!(f==="main"&&a.length>1)&&!(f==="time"&&a[0]==="deadline"));
  if(CMP.test(n)&&(strong.length>1||!subs.length&&M.s&&n.split(" ").length<6)||strong.includes("cz")&&strong.includes("ik")&&!fs.length){M.p=null;return{ml:1,topic:"cmp",h:P(T.cmp)+btn(q),chips:[name("cz","cost"),name("ik","cost"),name("cz","family"),name("ik","family")]}}
  if(!strong.length&&OUT.test(n)&&!(M.s&&fs.includes("family")&&/زواج/.test(n))){M.s=M.p=null;return{ml:1,miss:1,h:P(U.miss)+btn(q),chips:[name("cz","main"),name("ik","main"),name("buy","main")]}}
  if(!strong.length&&(LIST.test(n)||fs[0]==="work"&&!M.s)){if(subs.length)M.s="buy";else M.s=M.p=null;return null}
  if(subs.length){const s=strong[0]||(M.s&&M.s!=="inv"&&fs.length&&!BUYING.test(n)?M.s:"buy");return say(s,fs.length?fs:M.p?[M.p]:["main"],q)}
  if(!fs.length)return null;
  if(!M.s||M.s==="inv")return fs[0]==="main"&&!M.s?null:which(fs[0]);
  /* a follow-up with words this file does not know may be about something else: ask */
  if(L!=="zh"&&strange(n))return{ml:1,ask:1,facet:fs[0],h:P(U.uns)+btn(q),chips:[name(M.s,fs[0]),...["cz","ik","buy"].filter(s=>s!==M.s).map(s=>name(s,fs[0]))]};
  return say(M.s,fs,q)}}};
})();
