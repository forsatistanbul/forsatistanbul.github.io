/* Site guide, entry points: a small tab on the edge of every page, a line on the home page, an item in the phone menu and in the footer.
   Everything opens the guide chooser in js/learn-tour.js, which is loaded only when somebody asks for it.
   Links from outside: /?learn=1 (chooser), /?learn=site, /?learn=calc, /?learn=work (start that part at once).
   Texts are written here in all five languages (translate="no" keeps js/i18n.js away). The guide page is learn/ (tools/build-learn.js). */
(function(){
"use strict";
const L=window.FI_LANG||"fa",D=document,V=window.FI_V||{};
const X={
 fa:["راهنمای سایت","بار اول است اینجا آمده‌اید؟","در دو دقیقه، روی خود سایت ببینید هر بخش چه کار می‌کند.","شروع راهنما","همهٔ بخش‌ها"],
 en:["How it works","First time here?","In two minutes, see on the site itself what each part does.","Start the guide","All parts"],
 tr:["Nasıl çalışır?","İlk kez mi geldiniz?","İki dakikada, sitenin üzerinde her bölümün ne işe yaradığını görün.","Rehberi başlat","Tüm bölümler"],
 ar:["دليل الموقع","هل هذه زيارتك الأولى؟","في دقيقتين ترى على الموقع نفسه وظيفة كل قسم.","ابدأ الدليل","كل الأقسام"],
 zh:["网站导览","第一次来这里？","两分钟，直接在网站上了解每个部分的用途。","开始导览","全部内容"]}[L];
const PAGE="learn/"+(L==="fa"?"":L+"/");
const CAP='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.2"/><path d="m15.9 8.1-2.2 5.6-5.6 2.2 2.2-5.6z"/></svg>';
let job=null;
function load(){return job||(job=new Promise((ok,no)=>{const s=D.createElement("script"),f="js/learn-tour.js";s.src=f+(V[f]?"?v="+V[f]:"");s.onload=ok;s.onerror=()=>{job=null;no()};D.head.appendChild(s)}))}
function start(k){load().then(()=>window.FI_TOUR(k||"")).catch(()=>{location.href=PAGE})}
window.FI_LEARN_PAGE=PAGE;window.FI_LEARN_START=start;
const el=(tag,cls,html)=>{const e=D.createElement(tag);e.className=cls;e.setAttribute("translate","no");e.innerHTML=html;return e};
/* edge tab */
const tab=el("button","lrn-tab",CAP+"<span>"+X[0]+"</span>");tab.type="button";tab.id="lrnTab";tab.onclick=()=>start();
try{if(!localStorage.getItem("fi_learn"))tab.classList.add("new")}catch(e){}
D.body.appendChild(tab);
/* home page, above the section cards */
const hub=D.getElementById("hubG");
if(hub){const b=el("div","lrn-band",`<i>${CAP}</i><div><b>${X[1]}</b><p>${X[2]}</p></div><button type="button" class="btn b-gold b-sm">${X[3]}</button><a href="${PAGE}">${X[4]}</a>`);b.querySelector("button").onclick=()=>start("site");hub.parentNode.insertBefore(b,hub)}
/* phone menu (the laptop menu is full, the edge tab does the job there) */
const menu=D.getElementById("menu");
if(menu){const a=el("a","lrn-mi",CAP+"<span>"+X[0]+"</span>");a.href=PAGE;a.onclick=e=>{e.preventDefault();menu.classList.remove("open");start()};menu.appendChild(a)}
/* footer, first link of the help column */
const st=D.querySelector('footer a[href="#steps"]');
if(st){const a=el("a","",X[0]);a.href=PAGE;st.parentNode.insertBefore(a,st)}
/* out of the way while reading down, back when scrolling up (like the round buttons) */
let y0=scrollY,t=0;addEventListener("scroll",()=>{if(t)return;t=requestAnimationFrame(()=>{t=0;const y=scrollY;if(Math.abs(y-y0)<24)return;tab.classList.toggle("off",y>y0&&y>200);y0=y})},{passive:true});
/* links that start a part of the guide */
const m=/[?&]learn=([a-z0-9]+)/.exec(location.search);
if(m){const u=new URL(location.href);u.searchParams.delete("learn");history.replaceState(history.state,"",u.pathname+u.search+u.hash);
 const go=()=>D.getElementById("intro")?setTimeout(go,250):start(/^(site|calc|work)$/.test(m[1])?m[1]:"");setTimeout(go,400)}
})();
