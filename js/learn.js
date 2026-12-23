/* Site guide, entry points: a small tab on the edge of every page, a line on the home page, an item in the phone menu and in the footer.
   Everything opens the guide chooser in js/learn-tour.js, which is loaded only when somebody asks for it.
   Links from outside: /?learn=1 (chooser), /?learn=site, /?learn=calc, /?learn=work, /?learn=video (start that part at once).
   Texts are written here in all five languages (translate="no" keeps js/i18n.js away). The guide page is learn/ (tools/build-learn.js). */
(function(){
"use strict";
const L=window.FI_LANG||"fa",D=document,V=window.FI_V||{};
const X={
 fa:["راهنمای سایت","بار اول است اینجا آمده‌اید؟","در دو دقیقه، روی خود سایت ببینید هر بخش چه کار می‌کند.","شروع راهنما","دیدن ویدیو","راهنمای سایت","در دو دقیقه ببینید هر بخش چه کار می‌کند","حساب شما آماده است","دو دقیقه وقت دارید؟ بخش‌های سایت را با هم ببینیم.","شروع تور","بعداً"],
 en:["How it works","First time here?","In two minutes, see on the site itself what each part does.","Start the guide","Watch the video","Site guide","See in two minutes what each part does","Your account is ready","Do you have two minutes? Let us show you around the site.","Start the tour","Later"],
 tr:["Nasıl çalışır?","İlk kez mi geldiniz?","İki dakikada, sitenin üzerinde her bölümün ne işe yaradığını görün.","Rehberi başlat","Videoyu izle","Site rehberi","Her bölümün ne işe yaradığını iki dakikada görün","Hesabınız hazır","İki dakikanız var mı? Siteyi birlikte gezelim.","Turu başlat","Daha sonra"],
 ar:["دليل الموقع","هل هذه زيارتك الأولى؟","في دقيقتين ترى على الموقع نفسه وظيفة كل قسم.","ابدأ الدليل","شاهد الفيديو","دليل الموقع","شاهد في دقيقتين وظيفة كل قسم","حسابك جاهز","هل لديك دقيقتان؟ لنتجوّل معًا في الموقع.","ابدأ الجولة","لاحقًا"],
 zh:["网站导览","第一次来这里？","两分钟，直接在网站上了解每个部分的用途。","开始导览","观看视频","网站导览","两分钟了解每个部分的用途","您的账户已就绪","有两分钟吗？我们带您看看网站。","开始导览","以后再说"]}[L];
const PAGE="learn/"+(L==="fa"?"":L+"/");
const CAP='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.2"/><path d="m15.9 8.1-2.2 5.6-5.6 2.2 2.2-5.6z"/></svg>';
let job=null;
function load(){return job||(job=new Promise((ok,no)=>{const s=D.createElement("script"),f="js/learn-tour.js";s.src=f+(V[f]?"?v="+V[f]:"");s.onload=ok;s.onerror=()=>{job=null;no()};D.head.appendChild(s)}))}
function start(k){load().then(()=>window.FI_TOUR(k||"")).catch(()=>{location.href=PAGE})}
window.FI_LEARN_PAGE=PAGE;window.FI_LEARN_VIDEO=L==="fa"?"vid/learn-"+L+".mp4":"";window.FI_LEARN_START=start;
const el=(tag,cls,html)=>{const e=D.createElement(tag);e.className=cls;e.setAttribute("translate","no");e.innerHTML=html;return e};
/* edge tab */
const tab=el("button","lrn-tab",CAP+"<span>"+X[0]+"</span>");tab.type="button";tab.id="lrnTab";tab.onclick=()=>start();
try{if(!localStorage.getItem("fi_learn"))tab.classList.add("new")}catch(e){}
D.body.appendChild(tab);
/* home page, above the section cards */
const hub=D.getElementById("hubG");
if(hub){const b=el("div","lrn-band",`<i>${CAP}</i><div><b>${X[1]}</b><p>${X[2]}</p></div><button type="button" class="btn b-gold b-sm">${X[3]}</button><a href="${PAGE}#video">${X[4]}</a>`);b.querySelector("button").onclick=()=>start("site");b.querySelector("a").onclick=e=>{e.preventDefault();start("video")};hub.parentNode.insertBefore(b,hub)}
/* phone menu (the laptop menu is full, the edge tab does the job there) */
const menu=D.getElementById("menu");
if(menu){const a=el("a","lrn-mi",CAP+"<span>"+X[0]+"</span>");a.href=PAGE;a.onclick=e=>{e.preventDefault();menu.classList.remove("open");start()};menu.appendChild(a)}
/* footer, first link of the help column */
const st=D.querySelector('footer a[href="#steps"]');
if(st){const a=el("a","",X[0]);a.href=PAGE;st.parentNode.insertBefore(a,st)}
/* out of the way while reading down, back when scrolling up (like the round buttons) */
let y0=scrollY,t=0;addEventListener("scroll",()=>{if(t)return;t=requestAnimationFrame(()=>{t=0;const y=scrollY;if(Math.abs(y-y0)<24)return;tab.classList.toggle("off",y>y0&&y>200);y0=y})},{passive:true});
const PIC='<span class="mn mn-s" aria-hidden="true"><span class="mn-ph"><span class="mn-roll"><img src="img/w4/TR-001_0.webp" alt=""><img src="img/w4/TR-003_0.webp" alt=""><img src="img/w4/TR-004_0.webp" alt=""><img src="img/w4/TR-001_0.webp" alt=""></span></span><b class="mn-tap"></b></span>';
/* line in the notification bell (js/app.js, bell) */
window.FI_GUIDE_BELL=`<button type="button" class="bell-g" translate="no">${PIC}<span><b class="t">${X[5]}</b><small>${X[6]}</small></span></button>`;
/* A visitor who has just signed up is offered the tour once. js/app.js sets fi_goffer to "wait" and sends "fi-new";
   the card comes only when nothing else is open (welcome screen, windows, assistant), also after a reload. */
const flag=v=>{try{if(v===undefined)return localStorage.getItem("fi_goffer");localStorage.setItem("fi_goffer",v)}catch(e){return null}};
let ot=0;
function offer(){clearInterval(ot);if(flag()!=="wait")return;ot=setInterval(()=>{
 if(D.querySelector("#welc,#intro,#pwa.on,.lrn-ov,.lrn-t,#ai.on")||D.body.classList.contains("lock")||/^(INPUT|TEXTAREA|SELECT)$/.test((D.activeElement||{}).nodeName))return;
 clearInterval(ot);flag("done");const o=el("div","lrn-offer",`${PIC}<div><b class="t">${X[7]}</b><p>${X[8]}</p><div class="r"><button type="button" class="y">${X[9]}</button><button type="button" class="n">${X[10]}</button></div></div>`);
 o.setAttribute("role","dialog");o.setAttribute("aria-label",X[5]);D.body.appendChild(o);requestAnimationFrame(()=>requestAnimationFrame(()=>o.classList.add("on")));
 const bye=()=>{o.classList.remove("on");setTimeout(()=>o.remove(),700)};
 o.onclick=e=>{if(e.target.closest(".y")){bye();start("site")}else if(e.target.closest(".n"))bye()}},900)}
addEventListener("fi-new",offer);offer();
/* links that start a part of the guide */
const m=/[?&]learn=([a-z0-9]+)/.exec(location.search);
if(m){const u=new URL(location.href);u.searchParams.delete("learn");history.replaceState(history.state,"",u.pathname+u.search+u.hash);
 const go=()=>D.getElementById("intro")?setTimeout(go,250):start(/^(site|calc|work|video)$/.test(m[1])?m[1]:"");setTimeout(go,400)}
})();
