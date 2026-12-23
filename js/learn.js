/* Site guide, entry points: a small tab on the edge of every page, a line on the home page, an item in the phone menu and in the footer.
   All of them open the guide page #learn, inside the site with its menu, language and day/night buttons: video and every part on one page.
   Its text comes from tools/build-learn.js, which also makes the ordinary pages learn/ for search engines.
   Its buttons come back with /?learn=site, /?learn=calc or /?learn=work, which start that part on the site itself (js/learn-tour.js, loaded only then).
   Texts are written here in all five languages (translate="no" keeps js/i18n.js away). */
(function(){
"use strict";
const L=window.FI_LANG||"fa",D=document,V=window.FI_V||{};
const X={
 fa:["راهنمای سایت","بار اول است اینجا آمده‌اید؟","در دو دقیقه، روی خود سایت ببینید هر بخش چه کار می‌کند.","شروع راهنما","دیدن ویدیو","راهنمای سایت","در دو دقیقه ببینید هر بخش چه کار می‌کند","حساب شما آماده است","دو دقیقه وقت دارید؟ بخش‌های سایت را با هم ببینیم.","شروع تور","بعداً","{n} قدم","دیدید"],
 en:["How it works","First time here?","In two minutes, see on the site itself what each part does.","Start the guide","Watch the video","Site guide","See in two minutes what each part does","Your account is ready","Do you have two minutes? Let us show you around the site.","Start the tour","Later","{n} steps","Seen"],
 tr:["Nasıl çalışır?","İlk kez mi geldiniz?","İki dakikada, sitenin üzerinde her bölümün ne işe yaradığını görün.","Rehberi başlat","Videoyu izle","Site rehberi","Her bölümün ne işe yaradığını iki dakikada görün","Hesabınız hazır","İki dakikanız var mı? Siteyi birlikte gezelim.","Turu başlat","Daha sonra","{n} adım","Görüldü"],
 ar:["دليل الموقع","هل هذه زيارتك الأولى؟","في دقيقتين ترى على الموقع نفسه وظيفة كل قسم.","ابدأ الدليل","شاهد الفيديو","دليل الموقع","شاهد في دقيقتين وظيفة كل قسم","حسابك جاهز","هل لديك دقيقتان؟ لنتجوّل معًا في الموقع.","ابدأ الجولة","لاحقًا","عدد الخطوات: {n}","شاهدته"],
 zh:["网站导览","第一次来这里？","两分钟，直接在网站上了解每个部分的用途。","开始导览","观看视频","网站导览","两分钟了解每个部分的用途","您的账户已就绪","有两分钟吗？我们带您看看网站。","开始导览","以后再说","{n} 步","已看"]}[L];
const PAGE="learn/"+(L==="fa"?"":L+"/");
const CAP='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.2"/><path d="m15.9 8.1-2.2 5.6-5.6 2.2 2.2-5.6z"/></svg>';
let job=null;
function load(){return job||(job=new Promise((ok,no)=>{const s=D.createElement("script"),f="js/learn-tour.js";s.src=f+(V[f]?"?v="+V[f]:"");s.onload=ok;s.onerror=()=>{job=null;no()};D.head.appendChild(s)}))}
function start(k){if(!/^(site|calc|work)$/.test(k||"")){if(location.hash==="#learn")scrollTo({top:0,behavior:"smooth"});else location.hash="learn";return}
 load().then(()=>window.FI_TOUR(k)).catch(()=>{location.hash="learn"})}
/* the guide page (#learn): its text and style are fetched the first time it is opened */
const url=f=>f+(V[f]?"?v="+V[f]:""),CNT={site:13,calc:7,work:6};let page=null;
function marks(){let d={};try{d=JSON.parse(localStorage.getItem("fi_learn"))||{}}catch(e){}D.querySelectorAll("#learnBox [data-st]").forEach(e=>{const on=!!d[e.dataset.st];e.classList.toggle("ok",on);e.textContent=on?"✓ "+X[12]:X[11].replace("{n}",L==="fa"?String(CNT[e.dataset.st]).replace(/\d/g,c=>"۰۱۲۳۴۵۶۷۸۹"[c]):CNT[e.dataset.st])})}
window.FI_LEARN_PAGE=()=>{const box=D.getElementById("learnBox");if(!box)return;
 if(!page){const c=D.createElement("link");c.rel="stylesheet";c.href=url("css/learn-page.css");const css=new Promise(r=>{c.onload=c.onerror=r});D.head.appendChild(c);
  page=Promise.all([fetch(url("data/learn-"+L+".html")).then(r=>{if(!r.ok)throw 0;return r.text()}),css]).then(([t])=>{box.innerHTML=t;const v=box.querySelector("video");v.addEventListener("error",()=>v.parentNode.classList.add("bad"));
   const id=location.hash.slice(1);if(id.startsWith("learn-"))setTimeout(()=>{const e=D.getElementById(id);if(e)e.scrollIntoView()},60)}).catch(()=>{page=null;location.href=PAGE})}
 page.then(marks)};
D.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("#learnBox [data-lk]");if(!b)return;e.preventDefault();const v=D.querySelector("#learnBox video");if(v)v.pause();start(b.dataset.lk)});
addEventListener("hashchange",()=>{const v=D.querySelector("#learnBox video");if(v&&!/^#learn/.test(location.hash))v.pause()});
window.FI_LEARN_START=start;
const el=(tag,cls,html)=>{const e=D.createElement(tag);e.className=cls;e.setAttribute("translate","no");e.innerHTML=html;return e};
/* edge tab */
const tab=el("button","lrn-tab",CAP+"<span>"+X[0]+"</span>");tab.type="button";tab.id="lrnTab";tab.onclick=()=>start();
try{if(!localStorage.getItem("fi_learn"))tab.classList.add("new")}catch(e){}
D.body.appendChild(tab);
/* home page, above the section cards */
const hub=D.getElementById("hubG");
if(hub){const b=el("div","lrn-band",`<i>${CAP}</i><div><b>${X[1]}</b><p>${X[2]}</p></div><button type="button" class="btn b-gold b-sm">${X[3]}</button><a href="#learn">${X[4]}</a>`);b.querySelector("button").onclick=()=>start();hub.parentNode.insertBefore(b,hub)}
/* phone menu (the laptop menu is full, the edge tab does the job there) */
const menu=D.getElementById("menu");
if(menu){const a=el("a","lrn-mi",CAP+"<span>"+X[0]+"</span>");a.href="#learn";menu.appendChild(a)}
/* footer, first link of the help column */
const st=D.querySelector('footer a[href="#steps"]');
if(st){const a=el("a","",X[0]);a.href="#learn";st.parentNode.insertBefore(a,st)}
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
 if(D.querySelector("#welc,#intro,#pwa.on,.lrn-t,#ai.on")||D.body.classList.contains("lock")||/^(INPUT|TEXTAREA|SELECT)$/.test((D.activeElement||{}).nodeName))return;
 clearInterval(ot);flag("done");const o=el("div","lrn-offer",`${PIC}<div><b class="t">${X[7]}</b><p>${X[8]}</p><div class="r"><button type="button" class="y">${X[9]}</button><button type="button" class="n">${X[10]}</button></div></div>`);
 o.setAttribute("role","dialog");o.setAttribute("aria-label",X[5]);D.body.appendChild(o);requestAnimationFrame(()=>requestAnimationFrame(()=>o.classList.add("on")));
 const bye=()=>{o.classList.remove("on");setTimeout(()=>o.remove(),700)};
 o.onclick=e=>{if(e.target.closest(".y")){bye();start("site")}else if(e.target.closest(".n"))bye()}},900)}
addEventListener("fi-new",offer);offer();
/* links that start a part of the guide */
const m=/[?&]learn=([a-z0-9]+)/.exec(location.search);
if(m){const u=new URL(location.href);u.searchParams.delete("learn");history.replaceState(history.state,"",u.pathname+u.search+u.hash);
 const go=()=>D.getElementById("intro")?setTimeout(go,250):start(m[1]);setTimeout(go,400)}
if(D.body.dataset.page==="learn")window.FI_LEARN_PAGE();
})();
