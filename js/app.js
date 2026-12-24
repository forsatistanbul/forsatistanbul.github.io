/* Forsat Istanbul — site script. Vanilla JS, no libraries. */
(function(){
"use strict";
document.body.classList.remove("boot"); /* the whole page is laid out from here on, see index.html */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const FD="۰۱۲۳۴۵۶۷۸۹";
const fa=x=>String(x).replace(/\d/g,d=>FD[d]);
const en=x=>String(x||"").replace(/[۰-۹]/g,d=>FD.indexOf(d)).replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d));
const grp=n=>fa(Math.round(n).toLocaleString("en-US")).replace(/,/g,"٬");
const LS={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const DB=window.FIDB,SEC=window.FISEC;
const reduce=matchMedia("(prefers-reduced-motion:reduce)").matches;
const lite=()=>document.documentElement.classList.contains("lite"); /* weak device, see <head> of index.html */

/* ---------- settings (admin can change them in the panel) ---------- */
const SIDE_OF={sisli:"eu",maslak:"eu",besiktas:"eu",sariyer:"eu",beyoglu:"eu",fatih:"eu",bakirkoy:"eu",zeytinburnu:"eu",basaksehir:"eu",esenyurt:"eu",beylikduzu:"eu",kagithane:"eu",eyupsultan:"eu",europe:"eu",uskudar:"as",kadikoy:"as",atasehir:"as",umraniye:"as",maltepe:"as",kartal:"as",pendik:"as",beykoz:"as",cekmekoy:"as",sancaktepe:"as",asia:"as"};
/* project fields: city (default Istanbul), side of Istanbul (eu/as, only for Istanbul), amenities (keys of AMEN) */
const AMEN={pool:"استخر",ipool:"استخر بی‌نهایت",gym:"باشگاه ورزشی",sport:"مجموعهٔ ورزشی و سلامت",spa:"اسپا",sauna:"سونا",hammam:"حمام ترکی",sec:"امنیت ۲۴ ساعته",park:"پارکینگ",garden:"فضای سبز",kids:"فضای بازی کودکان",concierge:"کانسیرج",social:"فضای اجتماعی",cafe:"رستوران و کافه",cinema:"سینما",cowork:"فضای کار اشتراکی",smart:"ساختمان هوشمند",shops:"فروشگاه‌ها",metro:"نزدیک مترو",view_bos:"چشم‌انداز بسفر",view_sea:"چشم‌انداز دریا"};window.FI_AMEN=AMEN;
const cityOf=p=>(p.city||"استانبول").trim(),isIst=p=>/استانبول|istanbul/i.test(cityOf(p));
const sideOf=p=>isIst(p)?(p.side==="as"||p.side==="eu"?p.side:SIDE_OF[p.reg]||""):"";
const sideL=p=>({eu:"بخش اروپایی",as:"بخش آسیایی"})[sideOf(p)]||"";
const amenOf=p=>(Array.isArray(p.amen)?p.amen:[]).filter(k=>AMEN[k]);
const amenHTML=p=>{const a=amenOf(p);return a.length?`<div class="amen">${a.map(k=>`<span>${AMEN[k]}</span>`).join("")}</div>`:""};
const DEF={wa:"905555256752",phone:"",email:"",ig:"",tg:"",office:"استانبول، ترکیه",hours:"شنبه تا پنجشنبه، ۹ تا ۱۹ به وقت استانبول",ann:"",
 rates:{irt:0,try:0,eur:0},costs:{val:1500,notary:700,fund:27549,dask:2000,lawyer:0},hero:null};
const KV=DB.kvCache();
const SET={...DEF,...(KV.settings||{})};SET.rates={...DEF.rates,...(SET.rates||{})};SET.costs={...DEF.costs,...(SET.costs||{})};
/* announcement and bell news written in the panel (site_kv "news"); other languages show the English text */
const NEWS={items:[],...(KV.news||{})},isFa=(window.FI_LANG||"fa")==="fa";if(KV.news&&KV.news.ann!=null)SET.ann=isFa?KV.news.ann:KV.news.annEn||KV.news.ann;
/* the panel opens the page inside itself to edit it (edit) or to list its texts (read) */
const EMB=(()=>{try{const m=new URLSearchParams(location.search).get("embed");return m==="edit"||m==="read"?m:""}catch(e){return ""}})();
/* inside the panel only the page itself is shown, without the floating buttons */
if(EMB){const x=document.createElement("style");x.textContent="#fab,#mbar,#pwa{display:none!important}";document.head.appendChild(x)}
let P=(Array.isArray(KV.projects)&&KV.projects.length?KV.projects:window.TRD||[]).filter(p=>!p.hide);
/* projects added in the panel carry their own English; it fills what the language file does not have */
if(!isFa){const D=window.FI_DICT||(window.FI_DICT={}),put=(k,v)=>{if(k&&v&&D[k]==null)D[k]=v};P.forEach(p=>{for(const k in p.tx||{})put(k,p.tx[k]);put(p.fa,p.en);put(p.area,p.areaEn);put(p.del,p.delEn)})}
const KB=(Array.isArray(KV.kb)&&KV.kb.length?KV.kb:window.FIKB).map((e,i)=>window.FI_KB_KW&&window.FI_KB_KW[i]&&e===window.FIKB[i]?{...e,k:[...(e.k||[]),...window.FI_KB_KW[i]]}:e);
/* ---------- live edit: admins change any fixed text of the page in place; changes are kept in site_kv "texts" ---------- */
const EK_SEL="main h1,main h2,main h3,main h4,main p,main li,main summary,main .eyebrow,main a.btn,footer h5,footer p,footer .legal";
const cleanHTML=h=>{const d=document.createElement("div");d.innerHTML=h;d.querySelectorAll("*").forEach(n=>{if(!/^(B|EM|BR|STRONG)$/.test(n.nodeName))n.replaceWith(...n.childNodes)});return d.innerHTML.replace(/\u2068|\u2069/g,"").trim()};
(function(){const cnt={};$$(EK_SEL).forEach(el=>{if(el.closest("[id=grid],[id=cform],[id=quiz],[id=calcBox],[id=chs],[id=pathCards],[id=revs],[id=faqL],[id=stats],[id=svcs],[id=cmpT],[id=distG],[id=steps2],[id=fcontact]")&&!el.closest("[data-static]"))return;
  if(!el.textContent.trim())return;const sec=(el.closest("section[id],footer")||{}).id||"foot";const k=sec+"/"+el.nodeName.toLowerCase();cnt[k]=(cnt[k]||0)+1;el.dataset.ek=k+cnt[k];el.dataset.orig=el.innerHTML});
 const T0=KV.texts||{},pre=isFa?"":window.FI_LANG+"|";for(const k in T0){if(typeof T0[k]!=="string"||(pre?!k.startsWith(pre):k.includes("|")))continue;const el=document.querySelector(`[data-ek="${CSS.escape(k.slice(pre.length))}"]`);if(el){el.innerHTML=cleanHTML(T0[k]);if(pre)el.setAttribute("translate","no")}}})();
const ekKey=k=>isFa?k:window.FI_LANG+"|"+k;
let LE=null;
function liveEdit(on){const bar=$("#lebar"),btn=$("#editB");
 if(on===false||LE){if(LE&&Object.keys(LE.ch).length&&!confirm("تغییرهای ذخیره‌نشده از بین برود؟"))return;document.body.classList.remove("ledit");$$("[data-ek]").forEach(e=>e.removeAttribute("contenteditable"));if(bar)bar.remove();if(btn)btn.classList.remove("on");if(LE)document.removeEventListener("click",LE.block,true);LE=null;return}
 LE={ch:{},block:e=>{if(e.target.closest("body.ledit [data-ek]")&&e.target.closest("a")){e.preventDefault()}}};document.addEventListener("click",LE.block,true);
 document.body.classList.add("ledit");if(btn)btn.classList.add("on");
 $$("[data-ek]").forEach(e=>{e.setAttribute("contenteditable","true");e.oninput=()=>{LE.ch[e.dataset.ek]=1;upd()}});
 const b=document.createElement("div");b.id="lebar";b.innerHTML=`<span>✎ ویرایش زنده: روی هر متن بزنید و تغییرش دهید.</span><span class="n" id="leN"></span><button class="btn b-gold b-sm" type="button" id="leS">ذخیره و انتشار</button><button class="btn b-ghost b-sm" type="button" id="leR">برگرداندن متن‌های اصلی</button><button class="btn b-ghost b-sm" type="button" id="leX">بستن</button>`;document.body.appendChild(b);
 const upd=()=>{const n=Object.keys(LE.ch).length;$("#leN").textContent=n?fa(n)+" تغییر":""};
 $("#leX").onclick=()=>liveEdit(false);
 $("#leS").onclick=async()=>{const n=Object.keys(LE.ch);if(!n.length){toast("تغییری نداده‌اید.");return}const o={...(KV.texts||{})};
  n.forEach(k=>{const el=$(`[data-ek="${k}"]`);if(!el)return;const v=cleanHTML(el.innerHTML),orig=cleanHTML(el.dataset.orig||"");if(v===orig||!v)delete o[ekKey(k)];else o[ekKey(k)]=v});
  try{await DB.kvSet("texts",o);KV.texts=o;LE.ch={};upd();toast("ذخیره شد و روی سایت منتشر شد ✓")}catch(e){toast("ذخیره نشد: "+(e.message||e)+" (دوباره به‌عنوان مدیر وارد شوید)")}};
 $("#leR").onclick=async()=>{if(!confirm("همهٔ متن‌های ویرایش‌شده به متن اصلی سایت برگردد؟"))return;try{const o={};for(const k in KV.texts||{})if(isFa?k.includes("|"):!k.startsWith(window.FI_LANG+"|"))o[k]=KV.texts[k];await DB.kvSet("texts",o);KV.texts=o;LE.ch={};toast("متن‌های اصلی برگشت.");setTimeout(()=>location.reload(),800)}catch(e){toast("انجام نشد: "+(e.message||e))}};
 toast("حالت ویرایش زنده روشن شد.")}
/* language switcher */
const LANGS=[["fa","فارسی"],["en","English"],["tr","Türkçe"],["ar","العربية"],["zh","中文"]],LANG=window.FI_LANG||"fa";
const LGX={fa:["سلام","فارسی"],en:["Hello","English"],tr:["Merhaba","Türkçe"],ar:["مرحباً","العربية"],zh:["你好","中文"]};
if(document.querySelector("base"))document.addEventListener("click",e=>{const x=e.target.closest&&e.target.closest('a[href^="#"]');if(!x||e.defaultPrevented||e.button||e.ctrlKey||e.metaKey||e.shiftKey||x.target)return;e.preventDefault();const h=x.getAttribute("href");if(h.length>1&&location.hash!==h)location.hash=h;else if(h.length>1)dispatchEvent(new HashChangeEvent("hashchange"))});
function setLang(l,ev){try{localStorage.setItem("fi_lang",l);sessionStorage.setItem("fi_lgx",l)}catch(e){}const u=new URL(location.href);u.searchParams.delete("lang");u.pathname=l==="fa"?"/":"/"+l+"/";
 const go=()=>{location.href=u.toString()};if(matchMedia("(prefers-reduced-motion: reduce)").matches)return go();
 const o=document.createElement("div");o.id="lgx";o.setAttribute("translate","no");const x=ev&&ev.clientX||innerWidth/2,y=ev&&ev.clientY||60;o.style.setProperty("--x",x+"px");o.style.setProperty("--y",y+"px");
 const g=LGX[l]||["",""];o.innerHTML=`<div class="c"><img src="img/logo192.webp" alt=""><b lang="${l}" dir="${l==="fa"||l==="ar"?"rtl":"ltr"}">${g[0]}</b><small>${g[1]}</small><i></i></div>`;document.body.appendChild(o);
 requestAnimationFrame(()=>o.classList.add("on"));setTimeout(go,820)}
/* arriving after a language change: open the curtain once the page is translated */
if(document.documentElement.classList.contains("lgx-in")){let l="";try{l=sessionStorage.getItem("fi_lgx")||"";sessionStorage.removeItem("fi_lgx")}catch(e){}
 let dn=0;const done=()=>{if(dn++)return;const d=document.documentElement;d.classList.add("lgx-out");setTimeout(()=>d.classList.remove("lgx-in","lgx-out"),1000)};
 if(document.readyState==="complete")setTimeout(done,150);else addEventListener("load",()=>setTimeout(done,150));setTimeout(done,2500)}
(function(){const items=LANGS.map(([c,n])=>`<button type="button" role="menuitemradio" aria-checked="${c===LANG}" data-l="${c}" class="${c===LANG?"on":""}" translate="no" lang="${c}">${n}</button>`).join("");
 const m=document.getElementById("lMenu"),b=document.getElementById("bLang");if(m&&b){m.innerHTML=items;document.getElementById("lCur").textContent=LANG.toUpperCase();
  b.onclick=e=>{e.stopPropagation();const o=m.hidden;m.hidden=!o;b.setAttribute("aria-expanded",o)};document.addEventListener("click",()=>{m.hidden=true;b.setAttribute("aria-expanded","false")})}
 const f=document.getElementById("flang");if(f)f.innerHTML=items;
 document.querySelectorAll("[data-l]").forEach(x=>x.onclick=e=>setLang(x.dataset.l,e))})();
const R={irt:SET.rates.irt||0,try:SET.rates.try||0,eur:SET.rates.eur||0,live:false};
const waLink=(t)=>"https://wa.me/"+String(SET.wa).replace(/\D/g,"")+(t?"?text="+encodeURIComponent(t):"");

/* ---------- money ---------- */
let CUR=LS.get("fi_cur","usd");
function money(usd,cur=CUR,short=true){
 if(!usd)return "استعلام قیمت";
 if(cur==="irt"&&R.irt){const t=usd*R.irt;return t>=1e9?fa((t/1e9).toFixed(t>=1e10?1:2)).replace(".","٫")+" میلیارد تومان":grp(t/1e6)+" میلیون تومان"}
 if(cur==="try"&&R.try){const t=usd*R.try;return t>=1e6?fa((t/1e6).toFixed(1)).replace(".","٫")+" میلیون لیر":grp(t)+" لیر"}
 if(cur==="eur"&&R.eur)return "€"+grp(usd*R.eur);
 if(short&&usd>=1e6)return fa((usd/1e6).toFixed(usd%1e6?2:0)).replace(".","٫").replace(/٫?0+$/,"")+" میلیون دلار";
 if(short&&usd>=1e3)return grp(usd/1e3)+" هزار دلار";
 return grp(usd)+" دلار"}
const usd=n=>"$"+Math.round(n).toLocaleString("en-US");

/* ---------- user (local + online) ---------- */
let U=LS.get("fi_user",null);           /* {un,name,g,phone,bud,goal,alerts} */
let FAV=LS.get("fi_fav",[]),CMP=[];
/* one person's details never stay for the next person on the same browser:
   personal data kept on this device belongs to the account named in fi_owner ("" = nobody signed in) */
const PERSONAL=["fi_fav","fi_mine","fi_tk","fi_ss","fi_seen","fi_cp2"];
function wipePersonal(keepFav){PERSONAL.forEach(k=>{if(keepFav&&k==="fi_fav")return;try{localStorage.removeItem(k)}catch(e){}});
 try{Object.keys(localStorage).filter(k=>k.startsWith("fi_pdone_")).forEach(k=>localStorage.removeItem(k))}catch(e){}if(!keepFav)FAV=[]}
(function(){const o=LS.get("fi_owner",null);
 if(U&&DB.cloud&&!DB.hasUserSess()){U=null;try{localStorage.removeItem("fi_user")}catch(e){}}   /* online session ended (expired or signed out elsewhere) */
 if(U&&!DB.cloud&&LS.get("fi_local_sess",null)!==U.un){U=null;try{localStorage.removeItem("fi_user")}catch(e){}}
 const now=U&&U.un||"";if(o===null){LS.set("fi_owner",now);return}if(o!==now){wipePersonal();LS.set("fi_owner",now)}})();
/* signed in or out in another tab: start again from the stored state */
addEventListener("storage",e=>{if(e.key==="fi_user"||e.key==="fi_owner")location.reload()});
function saveUser(){setTimeout(profCheck,0);LS.set("fi_user",U);LS.set("fi_fav",FAV);if(U&&DB.cloud)DB.userSave({user:{name:U.name,g:U.g,phone:U.phone,bud:U.bud,goal:U.goal,pref:U.pref||null},fav:FAV,alerts:U.alerts||{}});
 if(U&&!DB.cloud){const a=LS.get("fi_accts",{});if(a[U.un]){a[U.un]={...a[U.un],user:{name:U.name,g:U.g,phone:U.phone,bud:U.bud,goal:U.goal,pref:U.pref||null},fav:FAV,alerts:U.alerts||{},at:Date.now()};LS.set("fi_accts",a)}}}

/* ---------- small UI helpers ---------- */
let tT=0;function toast(m){const t=$("#toast");t.textContent=m;t.classList.add("on");clearTimeout(tT);tT=setTimeout(()=>t.classList.remove("on"),3200)}
const ovl=$("#ovl"),box=$("#box");let onClose=null;
/* phone back button closes the window; the close button steps back over the history it added */
let PD=0,MO=0;try{history.scrollRestoration="manual"}catch(e){}
function open(html,cls=""){if(!ovl.classList.contains("on")&&!location.hash.startsWith("#p/")){try{history.pushState({m:1},"")}catch(e){}MO=1}box.className="box "+cls;box.innerHTML='<button class="x" type="button" aria-label="بستن">✕</button>'+html;ovl.classList.add("on");document.body.classList.add("lock");box.querySelector(".x").onclick=close;ovl.scrollTop=0;return box}
function close(pop){const was=ovl.classList.contains("on");ovl.classList.remove("on");document.body.classList.remove("lock");if(onClose){const f=onClose;onClose=null;f()}
 if(pop===true){PD=0;MO=0;return}if(!was)return;
 if(PD>0){const n=PD;PD=0;MO=0;history.go(-n);return}
 if(MO){MO=0;if(history.state&&history.state.m){history.back();return}}
 if(location.hash.startsWith("#p/"))history.replaceState(null,"",location.pathname+location.search)}
addEventListener("popstate",()=>{if(ovl.classList.contains("on")&&!(history.state&&(history.state.m||history.state.pd))&&!location.hash.startsWith("#p/"))close(true)});
ovl.addEventListener("click",e=>{if(e.target===ovl)close()});
addEventListener("keydown",e=>{if(e.key==="Escape"){if($("#ai").classList.contains("top"))aiToggle(false);else if(ovl.classList.contains("on"))close();else if($("#ai").classList.contains("on"))aiToggle(false)}});

/* ---------- visitor id + visit log ---------- */
const VID=LS.get("fi_vid",null)||(()=>{const v=Math.random().toString(36).slice(2,10);LS.set("fi_vid",v);return v})();
const UA=navigator.userAgent,DEV=/iPad|Tablet/i.test(UA)||(/Android/i.test(UA)&&!/Mobile/i.test(UA))||(/Macintosh/.test(UA)&&navigator.maxTouchPoints>1&&Math.min(screen.width,screen.height)>=700)?"tablet":/Mobi|Android|iPhone/i.test(UA)?"mobile":"desktop";
const BR=[[/Instagram/,"Instagram"],[/FBAN|FBAV/,"Facebook"],[/SamsungBrowser/,"Samsung Internet"],[/YaBrowser/,"Yandex"],[/OPR|Opera/,"Opera"],[/Edg/,"Edge"],[/Firefox|FxiOS/,"Firefox"],[/Chrome|CriOS/,"Chrome"],[/Safari/,"Safari"]].filter(x=>x[0].test(UA)).map(x=>x[1])[0]||"";
const OS=/iPhone|iPad/.test(UA)||(/Macintosh/.test(UA)&&navigator.maxTouchPoints>1)?"iOS":[[/Android/,"Android"],[/Windows/,"Windows"],[/Macintosh/,"macOS"],[/CrOS/,"ChromeOS"],[/Linux/,"Linux"]].filter(x=>x[0].test(UA)).map(x=>x[1])[0]||"";
try{if(!EMB&&!sessionStorage.getItem("fi_v")&&!(SEC&&SEC.adminOn())){sessionStorage.setItem("fi_v","1");
 const ref=(()=>{try{const u=new URLSearchParams(location.search).get("utm_source");if(u)return u.slice(0,40)}catch(e){}const h=document.referrer?document.referrer.split("/")[2]||"":"";return h!==location.host?h:""})();
 DB.logVisit({vid:VID,dev:DEV,br:BR,os:OS,ref,page:location.pathname+location.hash,w:innerWidth,lang:navigator.language||""})}}catch(e){}
function lead(src,obj){const o={...obj};if(U){o.un=U.un;o.name=o.name||U.name;o.phone=o.phone||U.phone}return DB.addLead({src,vid:VID,dev:DEV,text:JSON.stringify(o)})}
document.addEventListener("click",e=>{const a=e.target.closest('a[href*="wa.me"]');if(!a)return;let t="";try{t=decodeURIComponent(a.href.split("text=")[1]||"")}catch(x){}lead("wa",{msg:t.slice(0,500)}).catch(()=>{})},true);

/* ---------- intro ---------- */
/* drawn and timed in index.html (FI_PRE), so that it does not wait for this file */
if(window.FI_PRE)FI_PRE.ready(()=>setTimeout(heroGo,0));else setTimeout(heroGo,50);

/* ---------- announcement ---------- */
if(SET.ann){const b=document.createElement("div");b.id="ann";b.textContent=SET.ann;document.body.prepend(b);$("#tick").style.top=b.offsetHeight+"px";$("#nav").style.top=(b.offsetHeight+34)+"px"}

/* ---------- ticker: Istanbul clock + live rates ---------- */
/* when the dollar price was read; the day is added when it is not from today */
const rateAt=()=>{if(!R.at)return "";const d=new Date(R.at),o={hour:"2-digit",minute:"2-digit",hour12:false};if(Date.now()-R.at>72e6||d.getDate()!==new Date().getDate())Object.assign(o,{day:"numeric",month:"long"});return new Intl.DateTimeFormat(window.FI_LOC||"fa-IR",o).format(d)};
function ist(){return new Intl.DateTimeFormat((window.FI_LOC||"fa-IR"),{timeZone:"Europe/Istanbul",hour:"2-digit",minute:"2-digit",hour12:false}).format(new Date())}
function openNow(){const p=new Intl.DateTimeFormat("en-US",{timeZone:"Europe/Istanbul",weekday:"short",hour:"numeric",hour12:false}).formatToParts(new Date());const d=p.find(x=>x.type==="weekday").value,h=+p.find(x=>x.type==="hour").value;return d!=="Fri"&&h>=9&&h<19}
let TK="",TA=null;
function tick(){const on=openNow();
 const items=[`<span>🕐 ساعت استانبول <b class="clk">${ist()}</b></span>`,`<span><i class="live" style="${on?"":"background:#888;animation:none"}"></i>${on?"مشاوران آنلاین هستند":"خارج از ساعت کاری؛ پیام بگذارید"}</span>`];
 if(R.irt)items.push(`<span>دلار آمریکا <b>${grp(R.irt)}</b> ${R.live?"تومان":"تومان (آخرین نرخ)"}</span>`);
 if(R.try)items.push(`<span>هر دلار <b>${fa(R.try.toFixed(2)).replace(".","٫")}</b> لیر ترکیه</span>`);
 if(R.irt&&R.try)items.push(`<span>هر لیر <b>${grp(R.irt/R.try)}</b> تومان</span>`);
 if(R.irt&&R.at)items.push(`<span>آخرین به‌روزرسانی نرخ <b translate="no">${rateAt()}</b></span>`);
 items.push(`<span>حد شهروندی ترکیه <b>۴۰۰ هزار دلار</b></span>`);
 const key=items.slice(1).join("")+on;
 if(key===TK){$$("#tickIn .clk").forEach(c=>c.textContent=ist());return}
 const first=!TK;TK=key;TH=`<span class="grp">${items.join("")}</span>`;
 if(first){tickFill();return}
 /* new rates change the text: swap it behind a short fade instead of a visible jump */
 const box=$("#tickIn");box.style.opacity="0";setTimeout(()=>{tickFill();box.style.opacity=""},260)}
/* The strip always holds enough copies to cover the whole screen plus one, and moves by exactly one copy, so no gap or jump can appear. */
let TH="",TN=0,TW=0;const TRO=window.ResizeObserver?new ResizeObserver(()=>tickRun()):null;
function tickFill(){const box=$("#tickIn");box.innerHTML=TH+TH;TN=2;TW=0;if(TRO){TRO.disconnect();TRO.observe(box.firstElementChild)}requestAnimationFrame(tickRun)}
function tickRun(){const box=$("#tickIn"),g=box.children;if(g.length<2)return;
 const w=Math.abs(g[1].getBoundingClientRect().left-g[0].getBoundingClientRect().left);if(w<50)return;
 const need=Math.ceil((innerWidth+40)/w)+1;if(need>TN){const c=[...Array(need-TN)].map(()=>g[0].cloneNode(true));box.append(...c);TN=need}
 if(Math.abs(w-TW)<.5&&TA)return;
 const dir=document.documentElement.dir==="rtl"?1:-1,px=TA&&TA.currentTime?TA.currentTime/28:0;TW=w;if(TA)TA.cancel();TA=null;
 if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
 TA=box.animate([{transform:"translate3d(0,0,0)"},{transform:`translate3d(${dir*w}px,0,0)`}],{duration:w*28,iterations:Infinity});TA.currentTime=(px%w)*28}
tick();setInterval(tick,15000);addEventListener("resize",tickRun);
window.FIRATES&&FIRATES.start(R,()=>{tick();if(CUR!=="usd")renderGrid();calcRun()},SET.rates);

/* ---------- nav ---------- */
let lastY=scrollY,acc=0,hTick=0;const hdr=()=>{hTick=0;const y=Math.max(0,scrollY),n=$("#nav");if(!n)return;const d=y-lastY;lastY=y;n.classList.toggle("solid",y>40||document.body.dataset.page!=="home");
 const lock=$("#menu").classList.contains("open")||($("#nav nav")&&$("#nav nav").classList.contains("open"));
 if(y<160||lock){acc=0;n.classList.remove("hide");return}
 if(Math.abs(d)>300){acc=0;return}
 acc=(d>0)===(acc>0)?acc+d:d;
 if(acc>90)n.classList.add("hide");else if(acc<-70)n.classList.remove("hide")};
addEventListener("scroll",()=>{if(!hTick)hTick=requestAnimationFrame(hdr)},{passive:true});
$("#burger").onclick=()=>$("#menu").classList.toggle("open");
/* header: when the links do not fit (long language, admin buttons), fold them into the menu button */
function fitNav(){const h=$("#nav"),w=h&&h.querySelector(".wrap");if(!w)return;h.classList.remove("tight","tight1");if(innerWidth<=1050)return;const over=()=>w.scrollWidth>w.clientWidth+2;if(over()){h.classList.add("tight1");if(over())h.classList.add("tight")}}
window.FI_FITNAV=fitNav;let fnW=innerWidth;addEventListener("resize",()=>{if(innerWidth!==fnW){fnW=innerWidth;fitNav()}});if(document.fonts)document.fonts.ready.then(fitNav);addEventListener("load",fitNav);[300,1500,4000].forEach(t=>setTimeout(fitNav,t));
$$("#menu a").forEach(a=>a.addEventListener("click",()=>$("#menu").classList.remove("open")));
$("#yr").textContent=fa(new Date().getFullYear());

/* ---------- hero ---------- */
/* automatic slides (panel, slides): every few days another group of the projects that have photos */
const heroAuto=()=>{const a=SET.heroAuto,L=P.filter(p=>(p.img||[]).length);if(!a||!a.on||!L.length)return null;const n=Math.min(4,L.length),k=Math.floor(Date.now()/864e5/Math.max(1,+a.days||3))*n;return [...Array(n)].map((_,i)=>L[(k+i)%L.length]).map(p=>{const b=(window.TRD_HERO||[]).find(h=>h[0]===p.code),f=p.img[0];return b||[p.code,/^(https?:|data:)/.test(f)||f.includes("/")?f:"img/p/"+f]})};
const H=heroAuto()||(SET.hero&&SET.hero.length?SET.hero:window.TRD_HERO||[]).filter(h=>P.some(p=>p.code===h[0]));
const HM=window.TRD_HERO_M||[];
const im=(f,dir)=>{if(/^(https?:|data:)/.test(f))return {j:f,w:null};if(f.includes("/"))return {j:f,w:/^img\/.*\.jpe?g$/i.test(f)?f.replace(/\.jpe?g$/i,".webp"):null};return {j:"img/"+dir+"/"+f,w:"img/"+dir+"/"+f.replace(/\.jpe?g$/i,".webp")}};
/* w = about how many CSS px wide a project photo is drawn; it then also offers the small copies img/w4 (400 px) and img/w7 (720 px) */
const small=(f,w)=>{const n=f.replace(/\.jpe?g$/i,".webp");return `img/w4/${n} 400w, img/w7/${n} 720w, img/p/${n} 1600w`};
function pic(f,dir,alt,cls="",lazy=true,mob,w=0){const a=im(f,dir);let s="";if(mob){const m=im(mob,"hm");if(m.w)s+=`<source media="(max-width:680px)" srcset="${m.w}" type="image/webp">`;s+=`<source media="(max-width:680px)" srcset="${m.j}">`}if(a.w)s+=dir==="p"&&w&&/^[\w.-]+$/.test(f)?`<source srcset="${small(f)}" sizes="${w}px" type="image/webp">`:`<source srcset="${a.w}" type="image/webp">`;
 return `<picture>${s}<img class="${cls}" src="${a.j}" alt="${esc(alt)}" ${lazy?'loading="lazy"':""} decoding="async"></picture>`}
let HI=0,hT=0,HP=[];/* HP: each slide's picture; it is put on the page only when the slide before it is showing */
function heroPic(i){const s=$$("#slides .sl")[i];if(s&&HP[i]){s.innerHTML=HP[i];HP[i]=""}return s&&s.querySelector("img")}
(function(){const w=$("#slides");HP=H.map(h=>{const p=P.find(x=>x.code===h[0]);const m=/^[\w.-]+$/.test(h[1])&&HM.find(x=>x[0]===h[0]);return pic(h[1],"h",p?p.fa:"","",false,m&&m[1])});
 /* the first slide is already in index.html: keep it when it is the right photo, so it does not blink */
 const g=w.querySelector(".sl img");if(g&&H.length&&g.getAttribute("src")===im(H[0][1],"h").j){g.closest(".sl").insertAdjacentHTML("afterend",H.slice(1).map(()=>'<div class="sl"></div>').join(""));HP[0]=""}
 else{w.innerHTML=H.map((h,i)=>`<div class="sl${i?"":" on"}"></div>`).join("");heroPic(0)}
 $("#dots").innerHTML=H.map((_,i)=>`<button type="button" aria-label="اسلاید ${fa(i+1)}"${i?"":' class="on"'}></button>`).join("");
 $$("#dots button").forEach((b,i)=>b.onclick=()=>heroShow(i));
 const h1=$("#h1");const parts=h1.innerHTML.replace(/<\/em>\s*([،,.:!؟?]+)/,(m,c)=>"\u200d"+c+"</em>").split(/(<em>.*?<\/em>)/);let k=0;
 h1.innerHTML=parts.map(seg=>{if(seg.startsWith("<em>")){return seg.replace(/<em>(.*?)<\/em>/,(m,t)=>t.split(" ").map(w=>{const m=w.match(/^(.*?)\u200d(.+)$/);return `<span class="w"><span style="transition-delay:${(k++)*.07}s"><em>${m?m[1]:w}</em>${m?m[2]:""}</span></span>`}).join(" "))}
  return seg.split(" ").filter(Boolean).map(w=>`<span class="w"><span style="transition-delay:${(k++)*.07}s">${w}</span></span>`).join(" ")}).join(" ")})();
function heroShow(i){if(!H.length)return;HI=(i+H.length)%H.length;heroPic(HI);setTimeout(()=>heroPic((HI+1)%H.length),2000);$$("#slides .sl").forEach((s,j)=>s.classList.toggle("on",j===HI));$$("#dots button").forEach((b,j)=>b.classList.toggle("on",j===HI));
 const p=P.find(x=>x.code===H[HI][0]),c=$("#heroCard");if(p){c.href="#p/"+p.code;c.querySelector(".code").textContent=p.code+" · "+p.area;c.querySelector("h4").textContent=p.fa;c.querySelector(".pr").innerHTML=p.min?`از <b>${money(p.min)}</b>`:"قیمت: استعلام";
  const b=c.querySelector(".bar i");if(lite())b.style.transform="scaleX(1)";else{b.style.transition="none";b.style.transform="scaleX(0)";void b.offsetWidth;b.style.transition="transform 7s linear";b.style.transform="scaleX(1)"}}
 clearTimeout(hT);hT=setTimeout(heroNext,7000)}
/* next slide only while the slideshow can be seen and the photo has arrived (waits up to 3 more seconds on a slow line) */
let hW=0;function heroNext(){const wait=()=>{hT=setTimeout(heroNext,1000)};if(document.hidden||$("#hero").classList.contains("paused"))return wait();
 const g=heroPic((HI+1)%H.length);if(g&&!g.complete&&hW++<3)return wait();hW=0;heroShow(HI+1)}
function heroGo(){$("#hero").classList.add("go");heroShow(0)}
/* gentle parallax on the hero content */
{const c=$("#hero .cnt");addEventListener("scroll",()=>{const y=scrollY;if(y<innerHeight&&!reduce&&!lite()){c.style.transform=`translateY(${y*.25}px)`;c.style.opacity=1-y/innerHeight*1.1}else if(c.style.opacity!==""&&y<innerHeight){c.style.transform="";c.style.opacity=""}},{passive:true})}

/* ---------- stats (count up) ---------- */
const minP=Math.min(...P.filter(p=>p.min).map(p=>p.min));
$("#stats").innerHTML=[[P.length,"پروژهٔ منتخب در استانبول",""],[Math.round(minP/1000)||0,"شروع قیمت (هزار دلار)",""],[400,"هزار دلار، حد شهروندی",""],[3,"مسیر قانونی اقامت و پاسپورت",""]].map(s=>`<div class="stat rv"><b data-n="${s[0]}">۰</b><span>${s[1]}</span></div>`).join("");

/* ---------- reveal on scroll ---------- */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const t=e.target;t.classList.add("in");io.unobserve(t);
 $$("[data-n]",t).forEach(n=>{const to=+n.dataset.n,t0=performance.now(),d=1400;const f=now=>{const k=Math.min(1,(now-t0)/d),v=Math.round(to*(1-Math.pow(1-k,3)));n.textContent=grp(v);if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)})}),{threshold:.18});
const watch=()=>$$(".rv:not(.in),.steps:not(.in)").forEach(el=>io.observe(el));

/* ---------- story (pinned scroll) ---------- */
const CH=[["همه‌چیز از یک پیام شروع می‌شود","بودجه و هدفتان را بگویید: پاسپورت، اقامت یا سرمایه‌گذاری. از میان پروژه‌های بررسی‌شده، چند گزینهٔ دقیق با کد پروژه برایتان می‌فرستیم؛ نه ده‌ها آگهی بی‌ربط."],
 ["بازدید؛ حضوری یا تصویری","اگر به استانبول می‌آیید، بازدید چند پروژه را در یک روز برنامه‌ریزی می‌کنیم. اگر نه، با تماس تصویری زنده واحد را از نزدیک می‌بینید و سؤال‌هایتان را همان‌جا می‌پرسید."],
 ["خرید امن، بدون غافلگیری","پیش از هر پرداخت، وکیل همکار سند، بدهی و مجوزهای ملک را بررسی می‌کند. همهٔ هزینه‌ها را از قبل می‌دانید و قرارداد برایتان به فارسی توضیح داده می‌شود."],
 ["سند به نام شما","شمارهٔ مالیاتی، حساب بانکی، گزارش ارزیابی رسمی و انتقال سند در ادارهٔ ثبت را پیگیری می‌کنیم. حالا یک خانه در استانبول دارید."],
 ["و پاسپورت ترکیه","اگر ارزش ملک ۴۰۰ هزار دلار یا بیشتر باشد، پروندهٔ شهروندی برای شما، همسر و فرزندان زیر ۱۸ سال تشکیل می‌شود. با ۲۰۰ هزار دلار هم می‌شود اقامت گرفت."]];
$("#chs").innerHTML=CH.map((c,i)=>`<div class="ch${i?"":" on"}"><div class="num">${fa("0"+(i+1))}</div><h3>${c[0]}</h3><p>${c[1]}</p></div>`).join("");
$("#prog").innerHTML=CH.map(()=>"<i><b></b></i>").join("");
const rR=$("#rR"),rG=$("#rG"),rL=rR.getTotalLength();rR.style.strokeDasharray=rL;rR.style.strokeDashoffset=rL;rG.style.strokeDasharray=rL;rG.style.strokeDashoffset=rL;
let chI=-1,scV="";const S_=$("#story"),SV=$("#story .vis"),SP=$$("#prog b"),SPl=$("#plane"),SD=$$("#deed .dchk li");
/* runs on every scroll step while the story is on screen: sizes are read first, and only what changed is written */
function story(){const r=S_.getBoundingClientRect(),tot=r.height-innerHeight;if(r.top>innerHeight||r.bottom<0)return;let p=Math.min(1,Math.max(0,-r.top/tot));const sv=SV?Math.min(1.15,Math.max(.5,SV.clientHeight/400)).toFixed(3):"";
 const n=CH.length,i=Math.min(n-1,Math.floor(p*n));
 if(i!==chI){chI=i;$$("#chs .ch").forEach((c,j)=>c.classList.toggle("on",j===i))}
 SP.forEach((b,j)=>{const v=`scaleX(${Math.min(1,Math.max(0,p*n-j))})`;if(b._v!==v)b.style.transform=b._v=v});
 const fp=Math.min(1,p/0.4);if(fp!==story.fp){story.fp=fp;rR.style.strokeDashoffset=rL*(1-fp);rG.style.strokeDashoffset=rL*(1-fp);
 const pt=rR.getPointAtLength(rL*fp),pt2=rR.getPointAtLength(Math.min(rL,rL*fp+1));const ang=Math.atan2(pt2.y-pt.y,pt2.x-pt.x)*180/Math.PI+90;
 SPl.setAttribute("transform",`translate(${pt.x} ${pt.y}) rotate(${ang})`);SPl.style.opacity=fp>=1?0:1}
 const lp=Math.min(1,Math.max(0,p*n-i)),sc=$("#scene");if(sc){if(sv!==scV)sc.style.setProperty("--sc",scV=sv);
  $("#storySvg").classList.toggle("dim",i>=2);
  const d=$("#deed");d.classList.toggle("on",i===2||i===3);d.classList.toggle("own",i===3);SD.forEach((li,k)=>li.classList.toggle("ok",i>2||(i===2&&lp>.15+k*.22)));
  const pb=$("#pbook");pb.classList.toggle("on",i===4);pb.classList.toggle("open",i===4&&lp>.18);pb.classList.toggle("stamped",i===4&&lp>.45)}}
let stT=0;addEventListener("scroll",()=>{if(!stT)stT=requestAnimationFrame(()=>{stT=0;story()})},{passive:true});addEventListener("resize",story);

/* ---------- paths + quiz ---------- */
/* line icons (24px grid, currentColor) */
const IC={"passport": "<rect x=\"5\" y=\"2.5\" width=\"14\" height=\"19\" rx=\"2\"/><circle cx=\"12\" cy=\"10\" r=\"3.3\"/><path d=\"M8.7 10h6.6M12 6.7c1.2 1 1.2 5.6 0 6.6M12 6.7c-1.2 1-1.2 5.6 0 6.6M9 16.5h6\"/>", "kimlik": "<rect x=\"2.5\" y=\"5\" width=\"19\" height=\"14\" rx=\"2.2\"/><rect x=\"5\" y=\"8.2\" width=\"5\" height=\"6.3\" rx=\"1\"/><path d=\"M12.5 9h6M12.5 12h6M12.5 15h3.5\"/>", "bank": "<path d=\"M3 9.5 12 4l9 5.5M4.5 9.5h15M6 12v5M10 12v5M14 12v5M18 12v5M4 17.5h16M3 20.5h18\"/>", "building": "<path d=\"M4 21V5a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v16M15 9h4a1 1 0 0 1 1 1v11M7.5 8h1.5M11 8h1M7.5 12h1.5M11 12h1M7.5 16h1.5M11 16h1M3 21h18\"/>", "search": "<circle cx=\"11\" cy=\"11\" r=\"6.5\"/><path d=\"m16 16 4.5 4.5\"/>", "receipt": "<path d=\"M6 2.5h12v19l-3-2-3 2-3-2-3 2z\"/><path d=\"M9 7h6M9 10.5h6M9 14h4\"/>", "pen": "<path d=\"M12 20h9\"/><path d=\"M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z\"/>", "chart": "<path d=\"M3 3v18h18\"/><path d=\"m7 15 4-4 3 3 5-6\"/>", "deed": "<path d=\"M6 2.5h9l4 4v15H6z\"/><path d=\"M15 2.5v4h4M9 11h7M9 14h5\"/><circle cx=\"15\" cy=\"18\" r=\"1.6\"/>", "video": "<rect x=\"2.5\" y=\"6\" width=\"13\" height=\"12\" rx=\"2\"/><path d=\"m15.5 10 6-3.5v11l-6-3.5z\"/>", "key": "<circle cx=\"7.5\" cy=\"15.5\" r=\"4\"/><path d=\"m10.5 12.5 9-9M15.5 7.5l2.5 2.5M18 5l2 2\"/>", "bulb": "<path d=\"M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z\"/>", "brief": "<rect x=\"3\" y=\"7\" width=\"18\" height=\"13\" rx=\"2\"/><path d=\"M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18\"/>", "resale": "<path d=\"M20 11a8 8 0 0 0-14.9-4M5 3v4h4M4 13a8 8 0 0 0 14.9 4M19 21v-4h-4\"/>", "tag": "<path d=\"M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z\"/><circle cx=\"7.5\" cy=\"7.5\" r=\"1.5\"/>", "scale": "<path d=\"M12 3v18M7 21h10M5 7h14M5 7l-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0z\"/>", "chat": "<path d=\"M21 12a8.5 8.5 0 0 1-12.4 7.5L3.5 21l1.5-4.6A8.5 8.5 0 1 1 21 12z\"/><path d=\"M8.5 11h7M8.5 14h4\"/>"},ic=n=>IC[n]?`<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`:n;
IC.star='<path d="M12 3.2l2.7 5.5 6 .9-4.4 4.2 1 6-5.3-2.8-5.3 2.8 1-6L2.3 9.6l6-.9z"/>';
const PATHS=[
 {id:"cz",ico:ic3("passport",1),t:"شهروندی با خرید ملک",amt:"۴۰۰ هزار دلار",sub:"حداقل ارزش ملک",tag:"پاسپورت",li:["پاسپورت ترکیه برای شما، همسر و فرزندان زیر ۱۸ سال","تابعیت دوگانه پذیرفته است؛ لازم نیست در ترکیه زندگی کنید","ملک ۳ سال نباید فروخته شود","ارزش باید در گزارش ارزیابی رسمی هم تأیید شود"]},
 {id:"rp",ico:ic3("kimlik",1),t:"اقامت با خرید ملک",amt:"۲۰۰ هزار دلار",sub:"حداقل ارزش ملک",tag:"اقامت",li:["کارت اقامت کوتاه‌مدت، قابل تمدید تا وقتی مالک هستید","همسر و فرزندان با سهم در سند یا اقامت خانوادگی، با شرایط جدا","باید در ترکیه زندگی کنید؛ بیش از ۱۲۰ روز در سال بیرون بودن اقامت را به خطر می‌اندازد","ثبت‌نام فرزندان در مدرسه، افتتاح حساب و بیمه","در برخی محله‌ها ثبت اقامت برای خارجی‌ها بسته است"]},
 {id:"iv",ico:ic3("bank",1),t:"اقامت سرمایه‌گذاری (جدید)",amt:"۱۵۰ هزار دلار",sub:"۳ سال · یا ۲۰۰ هزار برای ۵ سال",tag:"جدید، آذر ۱۴۰۵",cls:"new",li:["از راه سرمایه‌گذاری مالی، نه خرید ملک","مدت اقامت طولانی‌تر از اقامت ملکی","برای شهروندی حساب نمی‌شود","جزئیات اجرایی هنوز در حال اعلام است"]}];
$("#pathCards").innerHTML=PATHS.map((p,i)=>`<div class="path rv d${i+1} ${p.cls||""}"><span class="tag">${p.tag}</span><div class="ico">${p.ico}</div><h3>${p.t}</h3><div class="amt">${p.amt} <small>${p.sub}</small></div><ul>${p.li.map(l=>`<li>${l}</li>`).join("")}</ul><a class="btn ${i?"b-ghost":"b-gold"} b-sm" href="${waLink("سلام، دربارهٔ «"+p.t+"» سؤال دارم.")}" target="_blank" rel="noopener">سؤال دارم</a></div>`).join("");
const QZ=[["بودجهٔ شما چقدر است؟",[["lo","کمتر از ۲۰۰ هزار دلار"],["mid","۲۰۰ تا ۴۰۰ هزار دلار"],["hi","۴۰۰ هزار دلار یا بیشتر"]]],["مهم‌ترین هدفتان؟",[["pp","پاسپورت دوم"],["live","زندگی در ترکیه"],["inv","سرمایه‌گذاری و اجاره"]]],["چه کسانی همراه شما هستند؟",[["one","فقط خودم"],["fam","همسر و فرزندان"]]]];
let QA=[];
function quiz(){const q=$("#quiz");
 if(QA.length<QZ.length){const [t,o]=QZ[QA.length];q.innerHTML=`<div><span class="eyebrow">مسیریاب</span><h3>در ۳ سؤال، مسیر مناسب خودتان را پیدا کنید</h3><p class="mut sm">سؤال ${fa(QA.length+1)} از ${fa(QZ.length)}</p></div><div class="qq on"><b>${t}</b><div class="qo">${o.map(x=>`<button type="button" data-v="${x[0]}">${x[1]}</button>`).join("")}</div></div>`;
  $$(".qo button",q).forEach(b=>b.onclick=()=>{QA.push(b.dataset.v);quiz()});return}
 const [b,g,f]=QA;let h,t,ids=[];
 if(b==="hi"){h="شهروندی با خرید ملک";t="بودجهٔ شما به حد ۴۰۰ هزار دلاری شهروندی می‌رسد. با یک خرید، "+(f==="fam"?"شما، همسر و فرزندان زیر ۱۸ سال ":"")+"پاسپورت ترکیه می‌گیرید و ملک هم سرمایهٔ شماست.";ids=P.filter(p=>p.gv&&p.gv.t!=="verify"&&p.min&&p.min>=400000).slice(0,3)}
 else if(b==="mid"){h=g==="pp"?"اقامت ملکی، با نگاه به شهروندی":"اقامت با خرید ملک";t=g==="pp"?"با این بودجه اقامت ملکی می‌گیرید. اگر بتوانید تا ۴۰۰ هزار دلار برسانید، مستقیم به پاسپورت می‌رسید؛ در مشاوره راه‌های ترکیبی را بررسی می‌کنیم.":"با ملکی از ۲۰۰ هزار دلار اقامت ترکیه "+(f==="fam"?"برای کل خانواده ":"")+"می‌گیرید و تا وقتی مالک هستید تمدید می‌شود."}
 else{h=g==="inv"?"سرمایه‌گذاری ملکی بدون اقامت":"شروع با اقامت‌های دیگر";t=g==="inv"?"با این بودجه می‌شود واحدهای کوچک‌تر برای اجاره خرید، ولی برای اقامت ملکی دست‌کم ۲۰۰ هزار دلار لازم است.":"برای اقامت ملکی دست‌کم ۲۰۰ هزار دلار لازم است. راه‌های دیگر مثل اقامت تحصیلی یا کاری را در مشاوره بررسی می‌کنیم."}
 q.innerHTML=`<div><span class="eyebrow">نتیجهٔ مسیریاب</span><h3>${h}</h3><p class="mut sm" style="margin-top:6px"><button class="chip" type="button" id="qR">از اول</button></p></div><div class="qr"><h4>پیشنهاد ما</h4><p>${t}</p>${ids.length?`<p class="sm" style="margin-top:10px">پروژه‌های مناسب: ${ids.map(p=>`<a class="gold" href="#p/${p.code}">${p.code}</a>`).join("، ")}</p>`:""}<p style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap"><a class="btn b-gold b-sm" href="#contact" id="qC" data-consult="">مشاورهٔ رایگان</a><a class="btn b-ghost b-sm" href="#calc">محاسبهٔ هزینه</a></p></div>`;
 $("#qR").onclick=()=>{QA=[];quiz()};$("#qC").onclick=()=>{const s=$("#fPath");if(s)s.value=b==="hi"?"cz":b==="mid"?"rp":"inv"}}
quiz();

/* ---------- projects ---------- */
const REG={sisli:"شیشلی",maslak:"ماسلاک",besiktas:"بشیکتاش و اتیلر",europe:"سایر محله‌های اروپایی",asia:"بخش آسیایی",other:"سایر"};
const ST={build:"در حال ساخت",ready:"آمادهٔ تحویل"};
let FLT="all",RG="",SORT="rec",MAP=false,ONLYFAV=false;
function czOk(p){return p.gv&&(p.gv.t==="ok"||p.gv.t==="claim")}
function ptools(){$("#ptools").innerHTML=`${[["all","همه"],["cz","مناسب شهروندی"],["inst","اقساطی"],["u800","زیر ۸۰۰ هزار دلار"],["d27","تحویل تا ۲۰۲۷"]].map(c=>`<button class="chip${FLT===c[0]?" on":""}" data-f="${c[0]}" type="button">${c[1]}</button>`).join("")}
 ${U&&(U.bud||U.pref)?`<button class="chip${FLT==="you"?" on":""}" data-f="you" type="button">✦ پیشنهاد برای شما</button>`:""}
 <select class="sel" id="fReg" aria-label="محله"><option value="">همهٔ محله‌ها</option>${Object.entries(REG).filter(([k])=>P.some(p=>p.reg===k)).map(([k,v])=>`<option value="${k}"${RG===k?" selected":""}>${v}</option>`).join("")}</select>
 <select class="sel" id="fSort" aria-label="ترتیب"><option value="rec">پیشنهادی</option><option value="lo"${SORT==="lo"?" selected":""}>ارزان‌ترین</option><option value="hi"${SORT==="hi"?" selected":""}>گران‌ترین</option></select>
 <span class="sp"></span>
 <button class="chip" id="fTour" type="button">🎬 تور سریع</button>${FLT!=="all"||RG?`<button class="chip" id="fAlert" type="button">🔔 هشدار این جستجو</button>`:""}
 <button class="chip${MAP?" on":""}" id="fMap" type="button">🗺 نقشه</button>
 <div class="cur" role="group" aria-label="ارز">${[["usd","دلار"],["irt","تومان"],["try","لیر"],["eur","یورو"]].map(c=>`<button type="button" data-c="${c[0]}" class="${CUR===c[0]?"on":""}">${c[1]}</button>`).join("")}</div>`;
 $$("#ptools [data-f]").forEach(b=>b.onclick=()=>{FLT=b.dataset.f;ONLYFAV=false;ptools();renderGrid()});
 $("#fReg").onchange=e=>{RG=e.target.value;ptools();renderGrid()};$("#fSort").onchange=e=>{SORT=e.target.value;renderGrid()};
 $("#fTour").onclick=tour;const fal=$("#fAlert");if(fal)fal.onclick=ssAdd;
 $("#fMap").onclick=()=>{MAP=!MAP;ptools();$("#map").classList.toggle("on",MAP);if(MAP)drawMap()};
 $$("#ptools [data-c]").forEach(b=>b.onclick=()=>{const c=b.dataset.c;if(c!=="usd"&&!R[c]){toast("نرخ این ارز هنوز دریافت نشده؛ چند لحظه بعد دوباره امتحان کنید.");return}CUR=c;LS.set("fi_cur",c);ptools();renderGrid()})}
function list(){let a=P.slice();
 if(ONLYFAV)a=a.filter(p=>FAV.includes(p.code));
 if(FLT==="cz")a=a.filter(czOk);if(FLT==="inst")a=a.filter(p=>p.plan);if(FLT==="u800")a=a.filter(p=>p.min&&p.min<800000);
 if(FLT==="d27")a=a.filter(p=>p.stage==="ready"||/۲۰۲۶|۲۰۲۷|2026|2027/.test(p.del||""));
 if(FLT==="you"&&U)a=a.filter(p=>match(p).s>=50).sort((x,y)=>match(y).s-match(x).s);
 if(RG)a=a.filter(p=>p.reg===RG);
 if(SORT==="lo")a.sort((x,y)=>(x.min||9e9)-(y.min||9e9));if(SORT==="hi")a.sort((x,y)=>(y.max||y.min||0)-(x.max||x.min||0));
 return a}
const heart='<svg viewBox="0 0 24 24"><path d="M12 21s-7-4.4-9.5-9A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 9.5 6c-2.5 4.6-9.5 9-9.5 9z"/></svg>';
function card(p){const img=(p.img||[])[0]||"";return `<article class="card rv" data-c="${p.code}" tabindex="0" aria-label="${esc(p.fa)}">
 <div class="ph">${img?pic(img,"p",p.fa,"",true,null,340):""}<div class="bdg">${czOk(p)?'<span class="cz">مناسب شهروندی</span>':""}${p.plan?'<span class="cl">اقساطی</span>':""}${p.stage?`<span>${ST[p.stage]||""}</span>`:""}</div>
 <button class="fav${FAV.includes(p.code)?" on":""}" type="button" aria-label="علاقه‌مندی">${heart}</button>
 <div class="ov"><span class="code">${p.code}</span><span class="imgs">📷 ${fa((p.img||[]).length)}</span></div></div>
 <div class="bd"><h3>${esc(p.fa)}</h3><div class="loc">📍 ${esc(p.area)}${sideL(p)?` <i class="sd">${sideL(p)}</i>`:""}</div>
 <div class="facts">${(p.facts||[]).slice(0,2).map(f=>`<span>${esc(f[0])}: ${esc(f[1])}</span>`).join("")}</div>
 <div class="row"><div class="price"><small>${p.min?"شروع قیمت":"قیمت"}</small><b>${money(p.min)}</b></div><button class="cmp${CMP.includes(p.code)?" on":""}" type="button">${CMP.includes(p.code)?"✓ در مقایسه":"+ مقایسه"}</button></div><button class="aib" type="button"><i aria-hidden="true">✦</i> <span>نظر دستیار</span></button></div></article>`}
function renderGrid(){const a=list(),g=$("#grid");
 g.innerHTML=a.length?a.map(card).join(""):`<div class="empty">پروژه‌ای با این فیلترها پیدا نشد. <button class="chip" type="button" id="fAll">نمایش همه</button></div>`;if(typeof REVS!=="undefined"&&REVS.length)setTimeout(cardStars,0);
 const fa_=$("#fAll");if(fa_)fa_.onclick=()=>{FLT="all";RG="";ONLYFAV=false;ptools();renderGrid()};
 $$(".card",g).forEach(c=>{const code=c.dataset.c;
  c.addEventListener("click",e=>{if(e.target.closest(".fav")){favToggle(code,e.target.closest(".fav"));return}if(e.target.closest(".cmp")){cmpToggle(code);return}if(e.target.closest(".aib")){aiProject(code);return}location.hash="p/"+code});
  c.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target===c)location.hash="p/"+code});
  if(!reduce&&!lite()&&matchMedia("(hover:hover)").matches){c.addEventListener("mousemove",e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.transform=`perspective(900px) rotateY(${x*6}deg) rotateX(${-y*6}deg) translateY(-4px)`});c.addEventListener("mouseleave",()=>c.style.transform="")}
  /* show the other photos while hovering */
  let hv=0;const p=P.find(x=>x.code===code);c.addEventListener("mouseenter",()=>{if(!p||(p.img||[]).length<2)return;let k=0;hv=setInterval(()=>{k=(k+1)%p.img.length;const i=c.querySelector(".ph img"),s=c.querySelector(".ph source[type='image/webp']");const a=im(p.img[k],"p");if(s&&a.w)s.srcset=/^[\w.-]+$/.test(p.img[k])?small(p.img[k]):a.w;i.src=a.j},1300)});
  c.addEventListener("mouseleave",()=>clearInterval(hv))});
 watch();if(MAP)drawMap()}
function favToggle(code,btn){const i=FAV.indexOf(code);if(i>=0)FAV.splice(i,1);else{FAV.push(code);toast("به علاقه‌مندی‌ها اضافه شد ♥"+(U?"":" (برای نگه‌داشتن در همهٔ دستگاه‌ها وارد حساب شوید)"))}
 saveUser();$("#nFav").textContent=FAV.length?fa(FAV.length):"";$$(`.card[data-c="${code}"] .fav, .pm .fav`).forEach(b=>b.classList.toggle("on",FAV.includes(code)))}
$("#nFav").textContent=FAV.length?fa(FAV.length):"";
$("#bFav").onclick=()=>{if(!FAV.length){toast("هنوز پروژه‌ای را نشان نکرده‌اید. روی ♥ کارت‌ها بزنید.");return}ONLYFAV=true;FLT="all";ptools();renderGrid();location.hash="projects";document.getElementById("projects").scrollIntoView()};

/* map: drawn Istanbul with both shores, the Bosphorus, Golden Horn and bridges; project pins are approximate */
function mapSVG(pins){const W=900,H=640,lo=[28.895,29.205],la=[41.205,40.955];
 const X=g=>(g-lo[0])/(lo[1]-lo[0])*W,Y=l=>(l-la[0])/(la[1]-la[0])*H,pt=a=>X(a[1]).toFixed(1)+" "+Y(a[0]).toFixed(1);
 const poly=a=>"M"+a.map(pt).join("L")+"Z",line=a=>"M"+a.map(pt).join("L");
 const wb=[[41.215,29.085],[41.19,29.06],[41.17,29.05],[41.15,29.058],[41.13,29.056],[41.112,29.05],[41.097,29.05],[41.085,29.046],[41.07,29.034],[41.056,29.024],[41.045,29.012],[41.036,29.0],[41.026,28.99],[41.016,28.985]];
 const eb=[[41.215,29.118],[41.19,29.085],[41.17,29.077],[41.15,29.082],[41.13,29.078],[41.112,29.071],[41.097,29.068],[41.085,29.064],[41.07,29.056],[41.055,29.047],[41.04,29.034],[41.026,29.02],[41.01,29.013],[40.995,29.018]];
 const eu=[[41.3,28.8],[41.3,29.06],[41.215,29.085],...wb.slice(1),[41.008,28.975],[41.003,28.955],[40.998,28.93],[40.99,28.905],[40.984,28.88],[40.9,28.8]];
 const as=[[41.3,29.14],[41.215,29.118],...eb.slice(1),[40.985,29.03],[40.976,29.05],[40.97,29.075],[40.962,29.095],[40.953,29.12],[40.94,29.15],[40.925,29.19],[40.9,29.3],[41.3,29.3]];
 const gh=[[41.011,28.983],[41.017,28.977],[41.024,28.968],[41.033,28.957],[41.042,28.948],[41.05,28.94],[41.058,28.934],[41.066,28.932]];
 const bos=wb.map((p,i)=>[(p[0]+eb[i][0])/2,(p[1]+eb[i][1])/2]);
 const br=[[[41.045,29.01],[41.045,29.038]],[[41.091,29.047],[41.091,29.068]]];
 const D=[["شیشلی",41.06,28.987],["بشیکتاش",41.043,29.006],["ماسلاک",41.112,29.02],["اتیلر",41.082,29.03],["ساری‌یر",41.168,29.045],["بیوک‌دره",41.157,29.03],["کاغذخانه",41.085,28.975],["اسکودار",41.025,29.035],["کادیکوی",40.99,29.04],["آتاشهیر",40.99,29.12],["عمرانیه",41.03,29.11],["بیکوز",41.135,29.1],["فاتح",41.012,28.95]];
 const PP=(pins||[]).filter(p=>p.ll).map(p=>({p,x:X(p.ll[1]),y:Y(p.ll[0])})).sort((a,b)=>a.y-b.y),placed=[];
 PP.forEach(q=>{let cy=q.y-31;for(const s of [0,1,2,3]){const ty=[q.y-31,q.y+31,q.y-62,q.y+62][s],tx=q.x;if(!placed.some(r=>Math.abs(r.x-tx)<84&&Math.abs(r.y-ty)<30)){cy=ty;break}}q.cy=cy;placed.push({x:q.x,y:cy})});
 const pinsH=PP.map(({p,x,y,cy})=>`<g class="pin" data-c="${p.code}" tabindex="0" role="link" aria-label="${p.code}">${Math.abs(cy-y)>31?`<path class="lk" d="M${x} ${y}L${x} ${cy}"/>`:""}<circle class="p2" cx="${x}" cy="${y}" r="9"/><circle class="p1" cx="${x}" cy="${y}" r="7"/><circle class="p0" cx="${x}" cy="${y}" r="2.6"/><g class="chip"><rect x="${x-38}" y="${cy-13.5}" width="76" height="27" rx="13.5"/><text x="${x}" y="${cy+5}" text-anchor="middle">${p.code}</text></g></g>`).join("");
 const near=(x,y)=>PP.some(q=>Math.hypot(q.x-x,q.y-y)<26||Math.abs(q.cy-y-17)<18&&Math.abs(q.x-x)<60);
 return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="نقشهٔ استانبول"><defs>
 <linearGradient id="mw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="w1"/><stop offset="1" class="w2"/></linearGradient>
 <linearGradient id="ml" x1="0" y1="0" x2="1" y2="1"><stop offset="0" class="l1"/><stop offset="1" class="l2"/></linearGradient>
</defs>
 <rect x="-600" y="-400" width="${W+1200}" height="${H+800}" fill="url(#mw)"/>
 <path class="land" d="${poly(eu)}"/><path class="land" d="${poly(as)}"/>
 <path class="coast" d="${poly(eu)}"/><path class="coast" d="${poly(as)}"/>
 <path class="gh" d="${line(gh)}"/>
 <path class="cur" d="${line(bos)}"/>
 ${br.map(b=>`<path class="br" d="${line(b)}"/>`).join("")}
 <text class="sea" x="${X(29.02)}" y="${Y(40.968)}" text-anchor="middle">دریای مرمره</text>
 <text class="sea" x="${X(29.1)}" y="28" text-anchor="middle">به سوی دریای سیاه</text>
 <text class="strait" transform="translate(${X(29.07)+8} ${Y(41.125)}) rotate(68)">تنگهٔ بسفر</text>
 <text class="strait" x="${X(28.95)}" y="${Y(41.05)}" text-anchor="middle">شاخ طلایی</text>
 <text class="side" x="${X(28.935)}" y="${Y(41.15)}" text-anchor="middle">بخش اروپایی</text>
 <text class="side" x="${X(29.15)}" y="${Y(41.07)}" text-anchor="middle">بخش آسیایی</text>
 ${D.filter(d=>!near(X(d[2]),Y(d[1]))).map(d=>`<g class="dst"><circle cx="${X(d[2])}" cy="${Y(d[1])}" r="3"/><text x="${X(d[2])}" y="${Y(d[1])+17}" text-anchor="middle">${d[0]}</text></g>`).join("")}
 <g class="nrt" transform="translate(${W-46} ${H-58})"><circle r="22"/><path d="M0 -15L6 4L0 0L-6 4Z"/><text y="15" text-anchor="middle">N</text></g>
 ${pinsH}</svg>`}
/* the drawn Istanbul map lives in js/map.js + data/map-ist.js, loaded only when a map is shown; the simple map is the fallback */
let mapLib=null;const mapLoad=()=>mapLib||(mapLib=(window.FI_MAP?Promise.resolve():aiJs("data/map-ist.js")).then(()=>window.FI_MAPDRAW?0:aiJs("js/map.js")).catch(e=>{mapLib=null;throw e}));
const mapGo=c=>location.hash="p/"+c;
function mapOld(m,pins,note){m.innerHTML=mapSVG(pins)+`<p class="mnote">${note}</p>`;
 $$(".pin",m).forEach(g=>{g.onclick=()=>mapGo(g.dataset.c);g.onkeydown=e=>{if(e.key==="Enter")mapGo(g.dataset.c)}})}
function mapDraw(m,pins,note){window.FI_ROOT=aiRoot;mapLoad().then(()=>FI_MAPDRAW(m,pins,note,mapGo)).catch(()=>mapOld(m,pins,note))}
function drawMap(){const m=$("#map");if(!m)return;mapDraw(m,list(),"نقشه تقریبی است؛ نشانی دقیق در مشاوره اعلام می‌شود.")}
function drawDMap(){const m=$("#dmap");if(!m||m.dataset.ok)return;m.dataset.ok=1;mapDraw(m,P.filter(p=>!p.hide),"نقطه‌ها تقریبی است؛ روی کد هر پروژه بزنید تا باز شود.")}

/* compare */
function cmpToggle(code){const i=CMP.indexOf(code);if(i>=0)CMP.splice(i,1);else{if(CMP.length>=4){toast("حداکثر ۴ پروژه را می‌شود مقایسه کرد.");return}CMP.push(code)}
 $$(`.card[data-c="${code}"] .cmp`).forEach(b=>{b.classList.toggle("on",CMP.includes(code));b.textContent=CMP.includes(code)?"✓ در مقایسه":"+ مقایسه"});
 $("#cmpBar").classList.toggle("on",CMP.length>0);$("#cmpTxt").textContent=fa(CMP.length)+" پروژه برای مقایسه"}
$("#cmpClr").onclick=()=>{[...CMP].forEach(cmpToggle)};
$("#cmpGo").onclick=()=>{if(CMP.length<2){toast("دست‌کم ۲ پروژه انتخاب کنید.");return}goPage("compare")};
function cmpHTML(a){const row=(t,f)=>`<tr><th>${t}</th>${a.map(p=>`<td>${f(p)}</td>`).join("")}</tr>`;
 return `<div style="overflow-x:auto"><table class="ctab"><tr><th></th>${a.map(p=>`<td>${(p.img||[])[0]?pic(p.img[0],"p",p.fa,"",true,null,200):""}<b class="gold">${p.code}</b></td>`).join("")}</tr>
 ${row("نام",p=>esc(p.fa))}${row("شهر",p=>esc(cityOf(p)))}${row("بخش استانبول",p=>sideL(p)||"—")}${row("محله",p=>esc(p.area))}${row("شروع قیمت",p=>money(p.min))}${row("بیشترین قیمت",p=>p.max&&p.max>p.min?money(p.max):"—")}${row("شهروندی",p=>czOk(p)?"✓ "+esc(p.gv.l):"نیاز به بررسی")}${row("وضعیت",p=>ST[p.stage]||"—")}${row("تحویل",p=>esc(p.del||"—"))}${row("پرداخت",p=>p.plan?`${fa(p.plan.dp)}٪ پیش‌پرداخت، ${fa(p.plan.n)} قسط`:"نقدی / استعلام")}
 ${row("امکانات",p=>amenOf(p).length?amenOf(p).map(k=>AMEN[k]).join("، "):"—")}${row("ویژگی‌ها",p=>(p.facts||[]).map(f=>esc(f[0])+": "+esc(f[1])).join("<br>"))}${row("",p=>`<a class="btn b-gold b-sm" href="#p/${p.code}">جزئیات</a>`)}</table></div>`}
function cmpPage(){const box=$("#cmpPick");if(!box)return;
 box.innerHTML=P.filter(p=>!p.hide).map(p=>`<button type="button" class="cpk${CMP.includes(p.code)?" on":""}" data-c="${p.code}">${(p.img||[])[0]?pic(p.img[0],"p",p.fa,"",true,null,200):""}<span><b>${p.code}</b><small>${esc(p.fa)}</small><small>${p.min?"از "+money(p.min):"قیمت با استعلام"}</small></span><i aria-hidden="true">✓</i></button>`).join("");
 $$(".cpk",box).forEach(x=>x.onclick=()=>{cmpToggle(x.dataset.c);cmpPage()});
 const a=CMP.map(c=>P.find(p=>p.code===c)).filter(Boolean),t=$("#cmpTbl");
 t.innerHTML=a.length>=2?cmpHTML(a):`<p class="mut cmpE">${a.length?"یک پروژهٔ دیگر هم انتخاب کنید تا مقایسه نمایش داده شود.":"دو تا چهار پروژه را از بالا انتخاب کنید تا کنار هم مقایسه شوند."}</p>`}

/* ---------- project detail ---------- */
function proj(code){const p=P.find(x=>x.code===code);if(!p){toast("این پروژه پیدا نشد.");return}
 const imgs=p.img||[];let gi=0;
 const units=(p.u||[]).length?`<h3 style="margin-top:8px">واحدهای موجود</h3><div style="overflow-x:auto"><table class="units"><tr><th>نوع</th><th>خواب</th><th>متراژ</th><th>طبقه</th><th>قیمت</th><th>وضعیت</th></tr>${p.u.map(u=>`<tr><td>${esc(u[0])}</td><td>${u[1]!=null?fa(u[1]):"—"}</td><td>${u[2]?fa(String(u[2]).replace(".","٫"))+" متر":"—"}</td><td>${esc(u[5]||"—")}</td><td><b>${money(u[3],CUR,false)}</b></td><td class="st-${u[4]}">${{av:"موجود",rs:"رزرو",ng:"فروخته شد"}[u[4]]||""}</td></tr>`).join("")}</table></div>`:"";
 const wt=`سلام، دربارهٔ پروژهٔ ${p.code} (${p.fa}) اطلاعات بیشتری می‌خواهم.`;
 const b=open(`<div class="pm"><div class="gal">${imgs.map((f,i)=>{const a=im(f,"p"),s=a.w||a.j;/* photos after the first are fetched only when their turn is near (show) */return `<img ${i?"data-s":"src"}="${s}"${a.w?` data-j="${a.j}"`:""} alt="${esc(p.fa)} ${fa(i+1)}" class="${i?"":"on"}" decoding="async">`}).join("")}
 ${imgs.length>1?'<button class="nv pv" type="button" aria-label="قبلی">›</button><button class="nv nx" type="button" aria-label="بعدی">‹</button>':""}<span class="cnt">${fa(1)} / ${fa(imgs.length)}</span></div>
 ${imgs.length>1?`<div class="thumbs">${imgs.map((f,i)=>`<img src="${/^[\w.-]+$/.test(f)?"img/w4/"+f.replace(/\.jpe?g$/i,".webp"):im(f,"p").j}" data-j="${im(f,"p").j}" alt="" class="${i?"":"on"}" data-i="${i}" loading="lazy" decoding="async">`).join("")}</div>`:""}
 <div class="in"><button class="pmBack" type="button">بازگشت به پروژه‌ها</button><div class="grid2"><div>
 <div class="hd"><div><span class="eyebrow">${p.code} · ${esc(p.area)}</span><h2>${esc(p.fa)}</h2></div><button class="ib fav${FAV.includes(p.code)?" on":""}" type="button" aria-label="علاقه‌مندی">${heart}</button></div>
 ${(p.pano||[]).length||p.tour?`<button class="btn b-ghost b-sm" type="button" id="pm360" style="margin-inline-end:8px">نمای ۳۶۰ درجه</button>`:""}<button class="aib big" type="button" id="pmAi"><i aria-hidden="true">✦</i> <span>توضیح کامل و نظر دستیار</span></button>
 <div class="kv">${(p.facts||[]).map(f=>`<div><small>${esc(f[0])}</small><b>${esc(f[1])}</b></div>`).join("")}<div><small>شهر</small><b><span>${esc(cityOf(p))}</span>${sideL(p)?`، <span>${sideL(p)}</span>`:""}</b></div><div><small>وضعیت</small><b>${ST[p.stage]||"—"}</b></div><div><small>تحویل</small><b>${esc(p.del||"—")}</b></div></div>
 ${amenOf(p).length?`<h3 style="margin-top:14px">امکانات پروژه</h3>${amenHTML(p)}`:""}
 ${units}
 <div class="ds">${(p.desc||[]).slice(1).map(d=>`<div><b>${esc(d[0])}</b><p>${esc(d[1])}</p></div>`).join("")}</div>${similar(p)}<div class="pmrev" id="pmRev"></div>
 </div><div><div class="side">
 <div class="panel" style="padding:22px"><small class="mut">${p.min?"شروع قیمت":"قیمت"}</small><div class="big" style="font-size:30px">${money(p.min)}</div>${p.min&&CUR!=="irt"&&R.irt?`<small class="mut">حدود ${money(p.min,"irt")}</small>`:""}${p.offer?`<p class="sm" style="margin-top:8px">🔥 ${esc(p.offer)}</p>`:""}
 ${p.plan?`<p class="sm" style="margin-top:8px">💳 ${fa(p.plan.dp)}٪ پیش‌پرداخت، باقی در ${fa(p.plan.n)} قسط ماهانه</p>`:""}
 ${p.gv?`<div class="gv"><b>${p.gv.t==="verify"?"⏳ ":"🛂 "}${esc(p.gv.l)}</b><p class="sm" style="margin-top:4px">${esc(p.gv.x)}</p><p class="sm mut" style="margin-top:4px">${esc(p.gv.s)}</p></div>`:""}
 <div class="act"><a class="btn b-wa" href="${waLink(wt)}" target="_blank" rel="noopener">واتساپ دربارهٔ ${p.code}</a><a class="btn b-gold" href="#contact" data-consult="${p.code}">درخواست مشاوره</a>
 ${p.min?`<button class="btn b-ghost b-sm" type="button" id="pmCalc">محاسبهٔ هزینهٔ کامل</button>`:""}<button class="btn b-ghost b-sm" type="button" id="pmCmp">${CMP.includes(p.code)?"✓ در مقایسه":"+ مقایسه"}</button><button class="btn b-ghost b-sm" type="button" id="pmShare">اشتراک‌گذاری</button></div></div>
 </div></div></div></div></div>`,"wide");
 pmRevs(p,b);
 const G=$$(".gal img",b),load=i=>{const x=G[(i+imgs.length)%imgs.length];if(x&&x.dataset.s){x.src=x.dataset.s;x.dataset.s=""}};if(imgs.length>1)setTimeout(()=>load(1),800);
 const show=i=>{gi=(i+imgs.length)%imgs.length;load(gi);load(gi+1);$$(".gal img",b).forEach((x,j)=>x.classList.toggle("on",j===gi));$$(".thumbs img",b).forEach((x,j)=>x.classList.toggle("on",j===gi));const c=$(".gal .cnt",b);if(c)c.textContent=fa(gi+1)+" / "+fa(imgs.length)};
 const pv=$(".pv",b),nx=$(".nx",b);if(pv){pv.onclick=()=>show(gi-1);nx.onclick=()=>show(gi+1)}
 $$(".thumbs img",b).forEach(t=>t.onclick=()=>show(+t.dataset.i));
 let sx=0;const g=$(".gal",b);g.addEventListener("touchstart",e=>sx=e.touches[0].clientX,{passive:true});g.addEventListener("touchend",e=>{const d=e.changedTouches[0].clientX-sx;if(Math.abs(d)>40)show(gi+(d>0?1:-1))});
 $(".pmBack",b).onclick=()=>{close();goPage("projects")};
 $(".fav",b).onclick=e=>favToggle(p.code,e.currentTarget);
 $("#pmAi").onclick=()=>aiProject(p.code);
 
 const pc=$("#pmCalc");if(pc)pc.onclick=()=>{close();CV.price=p.min;calcTab("cost");goPage("calc")};
 $("#pmCmp").onclick=e=>{cmpToggle(p.code);e.target.textContent=CMP.includes(p.code)?"✓ در مقایسه":"+ مقایسه"};
 const v3=$("#pm360");if(v3)v3.onclick=async()=>{try{if(!window.FI360)await aiJs("js/tour360.js");const F=(a,z)=>{const t=isFa||!window.T?a:window.T(a);return isFa||t!==a?t:z};window.FI360.open({code:p.code,title:p.fa,sub:p.code+" · "+p.area,panos:p.pano||[],tour:/^https:/.test(p.tour||"")?p.tour:"",F,name:x=>isFa?x.n||x.e:x.e||x.n,wa:waLink(wt)})}catch(e){toast("نمای ۳۶۰ باز نشد؛ اینترنت را بررسی کنید.")}};
 $("#pmShare").onclick=async()=>{const url=pUrl(p.code);try{if(navigator.share){await navigator.share({title:p.fa,text:p.fa+" · فرصت استانبول",url});return}await navigator.clipboard.writeText(url);toast("لینک کپی شد.")}catch(e){}};
 $$(".sim button",b).forEach(x=>x.onclick=()=>{location.hash="p/"+x.dataset.c});
 seen(p.code)}
/* ---------- pages: each part of the site has its own page and address (#services, #projects ...) ---------- */
const PG={home:["hero","story","hub","guide","reviews"],services:["services"],projects:["projects","districts"],compare:["compare"],paths:["paths","steps"],calc:["calc"],about:["about","why"],faq:["faq"],support:["support"],learn:["learn"],contact:["contact"],reviews:["reviews"]};
const PGN={services:"خدمات ما",projects:"پروژه‌ها",compare:"مقایسهٔ پروژه‌ها",paths:"اقامت و پاسپورت",calc:"ماشین‌حساب هزینه",about:"درباره ما",faq:"سؤال‌های پرتکرار",support:"پشتیبانی",learn:"راهنمای سایت",contact:"تماس با ما",reviews:"نظرات مشتریان"};
const SECS=$$("main>section[id]");let CURPG=null;const T0=document.title;
function pageOf(id){if(!id||id==="top"||id==="hero")return"home";if(PG[id])return id;if(id.startsWith("learn-"))return"learn";for(const k in PG)if(PG[k].includes(id))return k;
 const el=document.getElementById(id),s=el&&el.closest("main>section[id]");if(s&&s.id!==id)return pageOf(s.id);return null}
function goPage(id){setTimeout(()=>{if(location.hash==="#"+id)pgRoute();else location.hash=id},PD||MO?260:0)}
function pgRoute(first){let id=decodeURIComponent(location.hash.slice(1));if(id.startsWith("p/"))id=first?"projects":"";
 if(id==="assistant"){history.replaceState(null,"",location.pathname+location.search);setTimeout(()=>aiToggle(true),first?900:0);id="";if(!first)return}
 const pg=id?pageOf(id):"home";if(!pg)return;const changed=pg!==CURPG;
 if(changed){CURPG=pg;document.body.dataset.page=pg;SECS.forEach(s=>{const on=PG[pg].includes(s.id);s.classList.toggle("pgoff",!on);s.classList.toggle("pg1",pg!=="home"&&s.id===PG[pg][0]);if(on&&!first){s.classList.remove("pgin");void s.offsetWidth;s.classList.add("pgin")}});
  $$(".pghead").forEach(x=>x.parentNode.removeChild(x));
  if(pg!=="home"){const s=document.getElementById(PG[pg][0]),w=s&&s.querySelector(".wrap");if(w){const d=document.createElement("nav");d.className="pghead";d.setAttribute("aria-label","مسیر");d.innerHTML=`<a href="#top">خانه</a><span aria-hidden="true">‹</span><b>${PGN[pg]}</b>`;w.prepend(d)}}
  {const t=pg==="home"?T0:PGN[pg]+" | فرصت استانبول";document.title=window.T?window.T(t):t}
  $$("#mbar a[href^='#']").forEach(x=>x.classList.toggle("on",pageOf(x.getAttribute("href").slice(1))===pg));
  if(window.FI_MENU)FI_MENU();if(pg==="learn"&&window.FI_LEARN_PAGE)FI_LEARN_PAGE();if(pg==="compare")cmpPage();if(pg==="projects")drawDMap();const nv=$("#nav");if(nv)nv.classList.toggle("solid",scrollY>40||pg!=="home")}
 const tgt=id&&PG[pg][0]!==id&&id!=="top"?document.getElementById(id):null;
 document.documentElement.style.scrollBehavior="auto";
 if(tgt)setTimeout(()=>tgt.scrollIntoView({behavior:changed?"auto":"smooth"}),30);else if(changed)scrollTo(0,0);else scrollTo({top:0,behavior:"smooth"});
 setTimeout(()=>document.documentElement.style.scrollBehavior="",100)}
document.addEventListener("click",e=>{const a=e.target.closest&&e.target.closest('a[href^="#"]');if(!a||e.defaultPrevented)return;const h=a.getAttribute("href");if(h.length>1&&h===location.hash&&!h.startsWith("#p/")){e.preventDefault();pgRoute()}});
function route(e){const h=decodeURIComponent(location.hash);
 if(!h.startsWith("#p/")&&e)pgRoute();
 if(h.startsWith("#p/")){if(e){const st=history.state;if(st&&st.pd)PD=st.pd;else{PD=ovl.classList.contains("on")&&PD?PD+1:1;try{history.replaceState({pd:PD},"")}catch(x){}}}proj(h.slice(3))}
 else if(e&&ovl.classList.contains("on")&&!(history.state&&history.state.m))close(true)}
addEventListener("hashchange",route);

/* ---------- calculator ---------- */
const CV={tab:"cost",price:LS.get("fi_cp2",400000),buyer:4,goal:"cz",spouse:true,kids:2,dp:50,n:18,rent:2500,exp:1.5};
function calcTab(t){CV.tab=t;$$("#ctabs button").forEach(b=>b.classList.toggle("on",b.dataset.t===t));calcForm()}
$$("#ctabs button").forEach(b=>b.onclick=()=>calcTab(b.dataset.t));
const tl=v=>R.try?v/R.try:0;
function priceFld(){return `<label class="fld"><span>قیمت ملک (دلار)</span><input type="text" inputmode="numeric" id="cP" class="ltr" value="${CV.price.toLocaleString("en-US")}"></label><input type="range" id="cR" min="100000" max="3000000" step="5000" value="${CV.price}" aria-label="قیمت">
 <p class="sm mut" style="margin:6px 0 16px">پروژه‌ها: ${P.filter(p=>p.min).map(p=>`<button class="chip" type="button" data-pp="${p.min}" style="padding:3px 10px;font-size:12px">${p.code}</button>`).join(" ")}</p>`}
function calcForm(){const c=$("#calcBox");let L="";
 if(CV.tab==="cost")L=priceFld()+`<div class="fld"><span>هدف از خرید</span><div class="seg" id="cG">${[["cz","پاسپورت"],["rp","اقامت"],["no","فقط خرید"]].map(x=>`<button type="button" data-v="${x[0]}" class="${CV.goal===x[0]?"on":""}">${x[1]}</button>`).join("")}</div></div>
  <div class="fld"><span>هزینهٔ انتقال سند (تاپو) را چه کسی می‌دهد؟</span><div class="seg" id="cB"><button type="button" data-v="4" class="${CV.buyer===4?"on":""}">کامل با خریدار (۴٪، رایج)</button><button type="button" data-v="2" class="${CV.buyer===2?"on":""}">نصف‌نصف (۲٪)</button></div></div>
  <div class="frow"><div class="fld"><span>همسر همراه</span><div class="seg" id="cS"><button type="button" data-v="1" class="${CV.spouse?"on":""}">بله</button><button type="button" data-v="0" class="${CV.spouse?"":"on"}">خیر</button></div></div>
  <label class="fld"><span>فرزندان زیر ۱۸ سال</span><select id="cK">${[0,1,2,3,4,5].map(n=>`<option value="${n}"${CV.kids===n?" selected":""}>${fa(n)}</option>`).join("")}</select></label></div>`;
 if(CV.tab==="inst")L=priceFld()+`<label class="fld"><span>پیش‌پرداخت: <b id="cDv">${fa(CV.dp)}٪</b></span><input type="range" id="cD" min="10" max="90" step="5" value="${CV.dp}"></label>
  <div class="fld"><span>تعداد قسط ماهانه</span><div class="seg" id="cN">${[6,12,18,24,36,48].map(n=>`<button type="button" data-v="${n}" class="${CV.n===n?"on":""}">${fa(n)}</button>`).join("")}</div></div>`;
 if(CV.tab==="rent")L=priceFld()+`<label class="fld"><span>اجارهٔ ماهانهٔ تخمینی (دلار)</span><input type="text" inputmode="numeric" id="cRe" class="ltr" value="${CV.rent}"></label>
  <label class="fld"><span>هزینه‌های سالانه (مالیات، نگهداری، مدیریت): <b id="cEv">${fa(CV.exp)}٪</b></span><input type="range" id="cE" min="0" max="5" step="0.5" value="${CV.exp}"></label>`;
 c.innerHTML=`<div class="panel rv in">${L}</div><div class="panel rv in" id="cOut"></div>`;
 const num=v=>+en(v).replace(/[^\d.]/g,"")||0;
 const cp=$("#cP"),cr=$("#cR");cp.oninput=()=>{CV.price=num(cp.value);cr.value=CV.price;calcRun()};cp.onblur=()=>cp.value=CV.price.toLocaleString("en-US");
 cr.oninput=()=>{CV.price=+cr.value;cp.value=CV.price.toLocaleString("en-US");calcRun()};
 $$("[data-pp]",c).forEach(b=>b.onclick=()=>{CV.price=+b.dataset.pp;cp.value=CV.price.toLocaleString("en-US");cr.value=CV.price;calcRun()});
 const seg=(id,k,cv)=>{const el=$(id);if(el)$$("button",el).forEach(b=>b.onclick=()=>{CV[k]=cv(b.dataset.v);$$("button",el).forEach(x=>x.classList.toggle("on",x===b));calcRun()})};
 seg("#cG","goal",v=>v);seg("#cB","buyer",v=>+v);seg("#cS","spouse",v=>v==="1");seg("#cN","n",v=>+v);
 const k=$("#cK");if(k)k.onchange=()=>{CV.kids=+k.value;calcRun()};
 const d=$("#cD");if(d)d.oninput=()=>{CV.dp=+d.value;$("#cDv").textContent=fa(CV.dp)+"٪";calcRun()};
 const re=$("#cRe");if(re)re.oninput=()=>{CV.rent=num(re.value);calcRun()};
 const ex=$("#cE");if(ex)ex.oninput=()=>{CV.exp=+ex.value;$("#cEv").textContent=fa(String(CV.exp).replace(".","٫"))+"٪";calcRun()};
 calcRun()}
function calcRun(){const o=$("#cOut");if(!o)return;const p=CV.price||0;LS.set("fi_cp2",p);const C=SET.costs;let h="";
 if(CV.tab==="cost"){const tapu=p*CV.buyer/100,val=CV.goal==="no"?0:C.val,fund=tl(C.fund)||650,dask=tl(C.dask)||50,law=C.lawyer||0,not=C.notary;
  const rows=[["قیمت ملک",p],["انتقال سند (تاپو) "+fa(CV.buyer)+"٪",tapu],...(val?[["گزارش ارزیابی رسمی (تقریبی)",val]]:[]),["ترجمه، محضر و وکالت",not],["هزینهٔ اداری ثبت",fund],["بیمهٔ زلزله (DASK)",dask],...(law?[["حق‌الوکالهٔ وکیل",law]]:[])];
  const tot=rows.reduce((s,r)=>s+r[1],0),extra=tot-p,mx=Math.max(...rows.slice(1).map(r=>r[1]));const ppl=1+(CV.spouse?1:0)+CV.kids;
  let v;if(CV.goal==="cz")v=p>=400000?`<div class="verdict ok"><i>✅</i><div><b>این مبلغ به حد شهروندی می‌رسد.</b> ${fa(ppl)} نفر پاسپورت ترکیه می‌گیرید. ارزش ملک باید در گزارش ارزیابی رسمی هم دست‌کم ۴۰۰ هزار دلار باشد و ملک ۳ سال فروخته نشود.</div></div>`:`<div class="verdict no"><i>⚠️</i><div><b>${money(400000-p)} تا حد شهروندی فاصله دارید.</b> ${p>=200000?"با همین مبلغ می‌توانید اقامت ملکی بگیرید.":""}</div></div>`;
  else if(CV.goal==="rp")v=p>=200000?`<div class="verdict ok"><i>✅</i><div><b>برای اقامت ملکی کافی است.</b> ملک حداقلِ اقامت را دارد؛ هر عضو خانواده سهم در سند یا اقامت خانوادگی جدا لازم دارد. محله باید برای ثبت اقامت خارجی‌ها باز باشد.</div></div>`:`<div class="verdict no"><i>⚠️</i><div><b>برای اقامت ملکی دست‌کم ۲۰۰ هزار دلار لازم است.</b></div></div>`;
  else v=`<div class="verdict mid"><i>ℹ️</i><div>${p>=400000?"این ملک برای شهروندی هم کافی است، اگر بخواهید.":p>=200000?"این ملک برای اقامت ملکی هم کافی است، اگر بخواهید.":"خرید بدون اقامت؛ فقط سرمایه‌گذاری."}</div></div>`;
  h=`<small class="mut">جمع کل تقریبی</small><div class="big">${usd(tot)}</div><small class="mut">${R.irt?"حدود "+money(tot,"irt")+" · ":""}هزینه‌های جانبی ${usd(extra)} (${fa((p>0?extra/p*100:0).toFixed(1)).replace(".","٫")}٪)</small>
  <div class="bars">${rows.slice(1).map(r=>`<div class="brow"><span>${r[0]}</span><span class="tr"><i style="width:${(r[1]/mx*100).toFixed(1)}%"></i></span><b class="ltr">${usd(r[1])}</b></div>`).join("")}</div>${v}
  <p class="sm mut" style="margin-top:12px">برآورد است، نه فاکتور. خرید از سازنده ممکن است مالیات بر ارزش افزوده داشته باشد که معمولاً در قیمت اعلام می‌شود. هزینه‌های دولتی کارت اقامت و پاسپورت جداست. ${law?"":"حق‌الوکاله در مشاوره اعلام می‌شود."}</p>
  <p style="margin-top:12px"><a class="btn b-gold b-sm" href="${waLink(`سلام، ماشین‌حساب سایت را زدم: ملک ${usd(p)} برای ${{cz:"پاسپورت",rp:"اقامت",no:"خرید"}[CV.goal]}، جمع تقریبی ${usd(tot)}. لطفاً راهنمایی کنید.`)}" target="_blank" rel="noopener">بررسی دقیق با مشاور</a></p>`}
 if(CV.tab==="inst"){const dp=p*CV.dp/100,rest=p-dp,m=rest/CV.n;const d0=new Date();
  const sch=[...Array(CV.n)].map((_,i)=>{const d=new Date(d0.getFullYear(),d0.getMonth()+i+1,1);return `<tr><td>قسط ${fa(i+1)}</td><td>${new Intl.DateTimeFormat((window.FI_LOC||"fa-IR"),{year:"numeric",month:"long"}).format(d)}</td><td class="ltr">${usd(m)}</td></tr>`}).join("");
  h=`<small class="mut">قسط ماهانه</small><div class="big">${usd(m)}</div><small class="mut">${R.irt?"حدود "+money(m,"irt")+" در ماه":""}</small>
  <div class="bars"><div class="brow"><span>پیش‌پرداخت ${fa(CV.dp)}٪</span><span class="tr"><i style="width:${CV.dp}%"></i></span><b class="ltr">${usd(dp)}</b></div><div class="brow"><span>${fa(CV.n)} قسط</span><span class="tr"><i style="width:${100-CV.dp}%"></i></span><b class="ltr">${usd(rest)}</b></div></div>
  ${p>=400000&&dp<400000?`<div class="verdict mid"><i>ℹ️</i><div>برای <b>شهروندی</b> معمولاً دست‌کم ۴۰۰ هزار دلار باید از اول پرداخت و در سند ثبت شود؛ با این پیش‌پرداخت، پرونده بعد از تکمیل پرداخت‌ها تشکیل می‌شود.</div></div>`:""}
  <div class="sched"><table>${sch}</table></div><p class="sm mut" style="margin-top:10px">شرایط اقساط هر پروژه را سازنده تعیین می‌کند؛ پروژه‌های اقساطی را با فیلتر «اقساطی» ببینید.</p>`}
 if(CV.tab==="rent"){const yr=CV.rent*12,net=yr-p*CV.exp/100,gy=yr/p*100,ny=net/p*100,pb=net>0?p/net:0;
  h=`<small class="mut">بازده خالص سالانه</small><div class="big">${fa(ny.toFixed(1)).replace(".","٫")}٪</div><small class="mut">بازده ناخالص ${fa(gy.toFixed(1)).replace(".","٫")}٪</small>
  <div class="bars"><div class="brow"><span>اجارهٔ سالانه</span><span class="tr"><i style="width:100%"></i></span><b class="ltr">${usd(yr)}</b></div><div class="brow"><span>هزینه‌های سالانه</span><span class="tr"><i style="width:${Math.min(100,(p*CV.exp/100)/yr*100)}%"></i></span><b class="ltr">${usd(p*CV.exp/100)}</b></div><div class="brow"><span>درآمد خالص</span><span class="tr"><i style="width:${Math.max(0,net/yr*100)}%"></i></span><b class="ltr">${usd(net)}</b></div></div>
  <div class="verdict mid"><i>⏱</i><div>${pb?`برگشت سرمایه از اجاره حدود <b>${fa(pb.toFixed(1)).replace(".","٫")} سال</b>، بدون حساب افزایش قیمت ملک.`:"با این اعداد درآمد خالصی نمی‌ماند."}</div></div>
  <p class="sm mut" style="margin-top:10px">اجارهٔ واقعی به محله، طبقه و مبلمان بستگی دارد. درآمد اجاره در ترکیه مشمول مالیات است. تخمین اجارهٔ هر پروژه را از مشاور بپرسید.</p>`}
 if(R.irt)h+=`<p class="sm mut" id="cRt" style="margin-top:10px"><span>هر دلار</span> <b>${grp(R.irt)}</b> <span>تومان</span>${R.at?` · <span>آخرین به‌روزرسانی نرخ</span> <bdi translate="no">${rateAt()}</bdi>`:""}</p>`;
 o.innerHTML=h}
calcForm();

/* ---------- steps ---------- */
const STEPS=[["@search","انتخاب و رزرو","انتخاب واحد و رزرو با بیعانه"],["@receipt","شمارهٔ مالیاتی","در یک روز، با پاسپورت"],["@bank","حساب بانکی","برای انتقال قابل‌ردیابی پول"],["@pen","قرارداد","توضیح فارسی همهٔ بندها"],["@chart","ارزیابی رسمی","گزارش کارشناس دارای مجوز"],["@deed","انتقال سند","تاپو در ادارهٔ ثبت به نام شما"],["@passport","اقامت یا پاسپورت","تشکیل پرونده برای کل خانواده"]];
$("#stepsBox").innerHTML+=STEPS.map((s,i)=>`<div class="step"><div class="c" style="transition-delay:${i*.3}s">${ic3(s[0].slice(1))}</div><h4>${fa(i+1)}. ${s[1]}</h4><p>${s[2]}</p></div>`).join("");

/* ---------- districts ---------- */
const DIST=[["اروپایی","شیشلی","قلب تجاری استانبول با مترو و متروبوس، مراکز خرید بزرگ و دفترهای اداری. تقاضای اجاره بالاست.",["مترو","اجاره","مرکز شهر"],"Şişli"],
 ["اروپایی","ماسلاک","مرکز مالی جدید با برج‌های نوساز، نزدیک جنگل‌های شمال و بسفر. مناسب زندگی مدرن و سرمایه‌گذاری.",["برج نوساز","مترو","مرکز مالی"],"Maslak"],
 ["اروپایی","بشیکتاش و اتیلر","از محله‌های اعیانی و آرام، نزدیک ساحل بسفر، دانشگاه‌ها و کافه‌های معروف.",["لوکس","بسفر","دانشگاه"],"Beşiktaş"],
 ["آسیایی","کادیکوی","محلهٔ فرهنگی و پرجنب‌وجوش کنار دریا، با بازار، کافه و دسترسی کشتی به بخش اروپایی.",["فرهنگی","کنار دریا","کشتی"],"Kadıköy"],
 ["آسیایی","آتاشهیر و اسکودار","آتاشهیر مرکز مالی نوساز بخش آسیایی است و اسکودار محله‌ای سنتی رو به بسفر.",["نوساز","خانوادگی","بسفر"],"Ataşehir"],
 ["اروپایی، غرب","باشاک‌شهیر و بیلیک‌دوزو","پروژه‌های نوساز با قیمت پایین‌تر و فضای سبز بیشتر؛ فاصله تا مرکز شهر بیشتر است.",["قیمت مناسب","نوساز","خانوادگی"],"West"]];
$("#distBox").innerHTML=DIST.map((d,i)=>`<div class="dist rv d${i%3+1}"><span class="sd">بخش ${d[0]}</span><h3>${d[1]}</h3><p>${d[2]}</p><div class="tg">${d[3].map(t=>`<span>${t}</span>`).join("")}</div><span class="big2 ltr">${d[4]}</span></div>`).join("");

/* ---------- why + services ---------- */
const WHY=[["قیمت مستقیم سازنده","✓","گاهی"],["بررسی حقوقی سند پیش از هر پرداخت","✓","معمولاً بعد از قرارداد"],["ماشین‌حساب شفاف همهٔ هزینه‌ها","✓","—"],["قیمت به تومان با نرخ زنده","✓","—"],["بازدید تصویری زنده برای کسانی که سفر نمی‌کنند","✓","محدود"],["پیگیری اقامت، پاسپورت و حساب بانکی","✓","جداگانه"],["همراهی بعد از خرید: اجاره، قبوض، تمدید اقامت","✓","—"]];
$("#cmpT").innerHTML=`<tr><th></th><th class="us">فرصت استانبول</th><th>روال معمول بازار</th></tr>`+WHY.map(w=>`<tr><td>${w[0]}</td><td class="us">${w[1]}</td><td class="th">${w[2]}</td></tr>`).join("");
const SVC=[["@building","خرید ملک","مستقیم از سازنده"],["@passport","شهروندی ترکیه","با خرید ملک"],["@kimlik","اقامت ملکی","و تمدید آن"],["@bank","اقامت سرمایه‌گذاری","مسیر جدید"],["@receipt","شمارهٔ مالیاتی","در یک روز"],["@bank","افتتاح حساب بانکی","همراه شما"],["@deed","ترجمهٔ رسمی و وکالت","محضر"],["@video","بازدید تصویری","زنده"],["@key","مدیریت اجاره","پس از تحویل"],["@bulb","قبوض و بیمه","DASK، آب، برق"],["@brief","ثبت شرکت","در ترکیه"],["@resale","فروش مجدد","ملک شما"]];
if($("#svcs"))$("#svcs").innerHTML=SVC.map(s=>`<a class="svc" href="${waLink("سلام، دربارهٔ «"+s[1]+"» سؤال دارم.")}" target="_blank" rel="noopener"><i>${s[0][0]==="@"?ic(s[0].slice(1)):s[0]}</i><span>${s[1]}<small>${s[2]}</small></span></a>`).join("");

/* ---------- FAQ ---------- */
const FAQ=[["حداقل مبلغ خرید ملک برای پاسپورت ترکیه چقدر است؟","۴۰۰ هزار دلار. این ارزش باید در سند و در گزارش ارزیابی رسمی تأیید شود و ملک تا ۳ سال فروخته نشود. می‌شود این مبلغ را با خرید یک یا چند ملک جمع کرد."],
 ["آیا خانواده‌ام هم پاسپورت می‌گیرند؟","بله. همسر و فرزندان زیر ۱۸ سال همراه متقاضی اصلی پاسپورت می‌گیرند و ملک جداگانه لازم ندارند."],
 ["برای پاسپورت لازم است در ترکیه زندگی کنم؟","خیر. شرط اقامت در ترکیه برای این مسیر وجود ندارد و ترکیه تابعیت دوگانه را می‌پذیرد."],
 ["با ۲۰۰ هزار دلار چه می‌شود گرفت؟","اقامت ملکی ترکیه برای شما و خانواده. اقامت تا وقتی مالک ملک هستید قابل تمدید است، ولی به پاسپورت نمی‌رسد مگر شرایط دیگر را داشته باشید."],
 ["اقامت سرمایه‌گذاری جدید ترکیه چیست؟","مسیری که در آبان/آذر ۱۴۰۵ اعلام شد: حدود ۱۵۰ هزار دلار برای اقامت ۳ ساله یا ۲۰۰ هزار دلار برای ۵ ساله، از راه سرمایه‌گذاری مالی و نه خرید ملک. این اقامت برای شهروندی حساب نمی‌شود."],
 ["هزینه‌های جانبی خرید چقدر است؟","مهم‌ترینش هزینهٔ انتقال سند ۴٪ است. ارزیابی رسمی، ترجمه و محضر، بیمهٔ زلزله و هزینه‌های اداری هم هست. ماشین‌حساب سایت همه را برایتان جمع می‌زند."],
 ["می‌توانم بدون سفر به ترکیه خرید کنم؟","بله. بازدید تصویری زنده برگزار می‌کنیم و خرید و ثبت سند با وکالت‌نامهٔ رسمی انجام می‌شود."],
 ["مشاوره هزینه دارد؟","مشاورهٔ اول رایگان است و در واتساپ انجام می‌شود."]];
$("#faqBox").innerHTML=FAQ.map((f,i)=>`<details class="rv${i<4?" d"+(i+1):""}"><summary>${f[0]}</summary><div class="a">${f[1]}</div></details>`).join("");
const ld={"@context":"https://schema.org","@type":"FAQPage","mainEntity":FAQ.map(f=>({"@type":"Question","name":f[0],"acceptedAnswer":{"@type":"Answer","text":f[1]}}))};
const sc=document.createElement("script");sc.type="application/ld+json";sc.textContent=JSON.stringify(ld);document.head.appendChild(sc);
{const q=$("#fFaq"),l=window.FI_LANG||"fa";if(q&&l!=="fa")q.href="faq/"+l+"/";if(l!=="fa")$$(".faO").forEach(x=>x.remove())} /* static FAQ page in the same language */

/* ---------- reviews: only real ones, published at once (the panel can hide or delete). Stars are chosen by the reviewer; nothing is pre-filled. ---------- */
var REVS=[],RVP="",RVBACK=false;
const STAR1='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5L2.6 9.4l6.5-.9z"/></svg>';
const starN=v=>{v=Number(v);return Number.isInteger(v)&&v>=1&&v<=5?v:0};
const starRow=v=>{const n=starN(v);return n?`<span class="rvst" role="img" aria-label="${fa(n)} از ۵ ستاره">${[1,2,3,4,5].map(i=>`<i class="${i<=n?"on":""}">${STAR1}</i>`).join("")}</span>`:""};
const revAvg=l=>{const s=l.map(r=>starN(r.stars)).filter(Boolean);return s.length?{n:s.length,avg:s.reduce((x,y)=>x+y,0)/s.length,c:[5,4,3,2,1].map(k=>s.filter(v=>v===k).length)}:null};
const avgTxt=v=>fa(v.toFixed(1)).replace(".","٫");

function revCard(r,withP){const nm=String(r.name||"").trim()||"مشتری";
 return `<figure class="rev"><div class="rvh"><span class="rvav" aria-hidden="true">${esc(nm.charAt(0))}</span><span class="rvwho"><b dir="auto">${esc(nm)}</b></span>${starRow(r.stars)}</div>
 <blockquote dir="auto">${esc(r.text)}</blockquote>${withP&&r.project&&P.some(p=>p.code===r.project&&!p.hide)?`<a class="rvp" href="#p/${esc(r.project)}"><span class="ltr">${esc(r.project)}</span></a>`:""}</figure>`}
function revSum(l,big){const v=revAvg(l);if(!v)return "";
 return `<div class="rvsum${big?" big":""}"><div class="rvsa"><b>${avgTxt(v.avg)}</b>${starRow(Math.round(v.avg))}<small>${fa(v.n)} امتیاز</small></div>${big?`<div class="rvbars">${v.c.map((c,k)=>`<div><span>${fa(5-k)}</span><i><em style="width:${Math.round(c/v.n*100)}%"></em></i><small>${fa(c)}</small></div>`).join("")}</div>`:""}</div>`}
async function revLoad(){try{REVS=await DB.reviews()||[]}catch(e){REVS=[]}return REVS}
function revs(){const el=$("#revs");if(!el)return;
 const s=$("#rvSum");if(s)s.innerHTML=revSum(REVS,true);
 el.innerHTML=REVS.length?REVS.map(r=>revCard(r,true)).join(""):`<div class="rev rvnone"><p>هنوز نظری منتشر نشده. اگر با ما خرید کرده‌اید یا مشاوره گرفته‌اید، اولین نفر باشید.</p></div>`;
 cardStars()}
/* average rating on project cards, only for projects that have rated reviews */
function cardStars(){$$("[data-rvc]").forEach(x=>x.parentNode.removeChild(x));const by={};REVS.forEach(r=>{if(r.project)(by[r.project]=by[r.project]||[]).push(r)});
 for(const c in by){const v=revAvg(by[c]);if(!v)continue;$$(`.card[data-c="${c}"] .loc`).forEach(b=>b.insertAdjacentHTML("afterend",`<span class="rvc" data-rvc title="${fa(v.n)} امتیاز">${STAR1}<b>${avgTxt(v.avg)}</b><small>(${fa(v.n)})</small></span>`))}}
function revForm(){const f=$("#rvBox");if(!f)return;
 if(!U){f.innerHTML=`<div class="rvform rvgate"><span class="rvgi" aria-hidden="true">${STAR1}</span><h3>نظر و امتیاز شما</h3><p class="mut">برای ثبت نظر و امتیاز، وارد حساب خود شوید یا در یک دقیقه ثبت‌نام کنید. نام شما از حسابتان کنار نظر می‌آید.</p>
  <div class="rvgo"><button class="btn b-gold" type="button" data-rvacc="up">ثبت‌نام</button><button class="btn b-ghost" type="button" data-rvacc="in">ورود</button></div></div>`;
  $$("[data-rvacc]",f).forEach(b=>b.onclick=()=>{AM=b.dataset.rvacc;RVBACK=true;acct()});return}
 f.innerHTML=`<form id="rvF" class="rvform" novalidate><h3>نظر و امتیاز شما</h3>
 <fieldset class="rvpick" id="rvS"><legend>امتیاز شما</legend><div>${[1,2,3,4,5].map(i=>`<button type="button" data-v="${i}" aria-label="${fa(i)} از ۵ ستاره" aria-pressed="false">${STAR1}</button>`).join("")}</div><small id="rvSL" class="mut">روی ستاره‌ها بزنید</small></fieldset>
 <div class="rvrow"><div class="fld rvme"><span>نام شما کنار نظر</span><b dir="auto">${esc(U.name||U.un)}</b></div>
 <label class="fld"><span>دربارهٔ کدام پروژه؟ (اختیاری)</span><select id="rvP"><option value="">نظر کلی دربارهٔ فرصت استانبول</option>${P.filter(p=>!p.hide).map(p=>`<option value="${p.code}"${p.code===RVP?" selected":""}>${p.code} · ${esc(p.fa)}</option>`).join("")}</select></label></div>
 <label class="fld"><span>متن نظر</span><textarea id="rvT" maxlength="800" rows="4" required placeholder="تجربه یا نظرتان را بنویسید…"></textarea></label>
 <p class="err" id="rvE" role="alert"></p><div class="rvgo"><button class="btn b-gold" type="submit">ارسال نظر</button><small class="mut">نظر شما همان لحظه روی سایت منتشر می‌شود.</small></div></form>`;
 let st=0;const bs=$$("#rvS button",f),L=["","خیلی بد","بد","معمولی","خوب","عالی"];
 const paint=n=>bs.forEach((x,i)=>{x.classList.toggle("on",i<n);x.setAttribute("aria-pressed",String(i+1===st))});
 bs.forEach(x=>{x.onclick=()=>{st=+x.dataset.v;paint(st);$("#rvSL").textContent=L[st]};x.onmouseenter=()=>paint(+x.dataset.v);x.onmouseleave=()=>paint(st)});
 $("#rvF").onsubmit=async e=>{e.preventDefault();const t=$("#rvT").value.trim(),E=$("#rvE");E.textContent="";
  if(!st){E.textContent="لطفاً امتیاز را با ستاره‌ها انتخاب کنید.";return}if(t.length<10){E.textContent="لطفاً دست‌کم چند کلمه بنویسید.";return}
  const btn=$("#rvF button[type=submit]");btn.disabled=true;
  try{await DB.addReview({name:String(U.name||U.un).replace(/[<>]/g,"").slice(0,40),text:t.slice(0,800),stars:st,project:$("#rvP").value});
   $("#rvT").value="";st=0;paint(0);$("#rvSL").textContent="روی ستاره‌ها بزنید";toast("ممنون! نظر شما ثبت شد.")}
  catch(er){const m=String(er&&er.message||"");E.textContent=m.includes("rate")?"امروز بیش از حد مجاز نظر فرستاده‌اید؛ فردا دوباره امتحان کنید.":m.includes("auth")?"نشست شما تمام شده است؛ لطفاً دوباره وارد شوید.":m.includes("stars")?"لطفاً امتیاز را با ستاره‌ها انتخاب کنید.":"ارسال نشد؛ دوباره امتحان کنید."}finally{btn.disabled=false}}}
/* reviews inside a project window */
function pmRevs(p,b){const el=$("#pmRev",b);if(!el)return;const l=REVS.filter(r=>r.project===p.code);
 el.innerHTML=`<h3>نظرها دربارهٔ این پروژه <span class="ltr">${p.code}</span></h3>${revSum(l)}${l.length?`<div class="revs pmr">${l.slice(0,6).map(r=>revCard(r,false)).join("")}</div>`:`<p class="mut sm">هنوز نظری برای این پروژه ثبت نشده.</p>`}<button class="btn b-ghost b-sm" type="button" id="pmRw">نظر و امتیاز شما دربارهٔ این پروژه</button>`;
 $("#pmRw",b).onclick=()=>{RVP=p.code;close();goPage("reviews");setTimeout(()=>{const s=$("#rvP");if(s)s.value=p.code;const f=$("#rvBox");f&&f.scrollIntoView({behavior:"smooth",block:"start"})},560)}}
revLoad().then(()=>{revs();revForm()});
$("#bRev").onclick=()=>{const f=$("#rvBox");if(f){f.scrollIntoView({behavior:"smooth",block:"center"});setTimeout(()=>{const s=$("#rvS button");s&&s.focus({preventScroll:true})},500)}};

/* ---------- contact ---------- */
const OFFICE_DEF="استانبول، ترکیه";
/* offices shown on the site: Tehran (same address as the Greece site); a Turkey office appears when the admin setting "office" holds a real address */
function offices(){const o=[["دفتر تهران","شهرک غرب، بلوار فرحزادی، بلوار دریا، بین فرحزادی و پاکنژاد، پلاک ۲۳۲، واحد ۲"]];const t=(SET.office||"").trim();if(t&&t!==OFFICE_DEF)o.push(["دفتر ترکیه",t]);return o}
const officeHTML=()=>offices().map(([t,a])=>`<p class="ofc"><b>${esc(t)}</b><span dir="rtl" lang="fa">${esc(a)}</span></p>`).join("");
function cinfo(){const L=[];L.push(`<a class="l" href="${waLink("سلام، از سایت فرصت استانبول پیام می‌دهم.")}" target="_blank" rel="noopener"><i>💬</i><span>واتساپ<br><b class="ltr">+${esc(SET.wa)}</b></span></a>`);
 if(SET.phone)L.push(`<a class="l" href="tel:${esc(SET.phone.replace(/[^\d+]/g,""))}"><i>📞</i><span>تلفن<br><b class="ltr">${esc(SET.phone)}</b></span></a>`);
 if(SET.ig)L.push(`<a class="l" href="https://instagram.com/${esc(SET.ig.replace(/^@/,""))}" target="_blank" rel="noopener"><i>📸</i><span>اینستاگرام<br><b class="ltr">@${esc(SET.ig.replace(/^@/,""))}</b></span></a>`);
 if(SET.tg)L.push(`<a class="l" href="https://t.me/${esc(SET.tg.replace(/^@/,""))}" target="_blank" rel="noopener"><i>✈️</i><span>تلگرام<br><b class="ltr">@${esc(SET.tg.replace(/^@/,""))}</b></span></a>`);
 if(SET.email)L.push(`<a class="l" href="mailto:${esc(SET.email)}"><i>✉️</i><span>ایمیل<br><b class="ltr">${esc(SET.email)}</b></span></a>`);
 $("#cinfo").innerHTML=`<h3>راه‌های ارتباط</h3>${L.join("")}<div class="ofcs">${officeHTML()}</div><p style="margin-top:10px">🕘 ${esc(SET.hours)}</p>
 <div class="warnbox">⚠️ فقط با شماره‌های همین صفحه در ارتباط باشید. ما هیچ‌وقت نمی‌خواهیم پول را به حساب شخصی واریز کنید؛ پرداخت‌ها فقط به حساب رسمی سازنده یا فروشنده انجام می‌شود. فرصت استانبول فقط از مسیرهای قانونی کار می‌کند.</div>`;
 $("#fcontact").innerHTML=`<h5>ارتباط</h5><a class="btn b-wa b-sm fwa" href="${waLink("سلام، از سایت فرصت استانبول پیام می‌دهم.")}" target="_blank" rel="noopener">پیام در واتساپ</a><address class="fofc">${officeHTML()}</address>`;
 $("#mWa").href=$("#fWa").href=waLink("سلام، از سایت فرصت استانبول پیام می‌دهم.")}
cinfo();
let CMODE="req",SLOT={d:"",s:"",ch:"call"};
function days(){const out=[];const d=new Date();for(let i=1;out.length<6&&i<12;i++){const x=new Date(d.getTime()+i*864e5);if(x.getDay()===5)continue;out.push(x)}return out}
/* consultation = one tap to WhatsApp with a ready message in the visitor's language (Ayda: no forms, no booking) */
const trTxt=t=>{const d=window.FI_DICT;return d&&d[t]||t};
const consultMsg=code=>code?trTxt("سلام، دربارهٔ این پروژه مشاوره می‌خواهم:")+" "+code:trTxt("سلام، برای خرید ملک در ترکیه مشاوره می‌خواهم.");
function consultGo(code){const m=consultMsg(code||"");Promise.resolve().then(()=>lead("wa",{msg:m.slice(0,200),from:"consult"})).catch(()=>{});window.open(waLink(m),"_blank","noopener")}
document.addEventListener("click",e=>{const a=e.target.closest("[data-consult]");if(!a)return;e.preventDefault();consultGo(a.dataset.consult||"")});
function cform(pre){const c=$("#cform");if(!c)return;
 c.innerHTML=`<div class="cwa"><div class="ic" aria-hidden="true">${ic3("chat",1)}</div><h3>درخواست مشاوره</h3><p class="mut">با یک دکمه واتساپ با پیام آماده باز می‌شود. بفرستید تا مشاور فارسی‌زبان در ساعت کاری جوابتان را بدهد.</p><a class="btn b-wa" href="#contact" data-consult="${esc(pre||"")}">درخواست مشاوره در واتساپ</a></div>`}
function contactPrefill(code){CMODE="req";cform(code)}
cform();

/* ---------- accounts ---------- */
const UNRE=/^[a-z0-9_.]{3,20}$/;
async function localSignup(un,pw,prof){const a=LS.get("fi_accts",{});if(a[un])return {err:"taken"};const s=SEC.salt();a[un]={s,h:await SEC.pbk(pw,s),user:prof,fav:FAV,created:new Date().toISOString().slice(0,10),at:Date.now()};LS.set("fi_accts",a);LS.set("fi_local_sess",un);return {ok:true}}
async function localLogin(un,pw){const a=LS.get("fi_accts",{})[un];const h=a?await SEC.pbk(pw,a.s):await SEC.pbk(pw,"x");if(!a||!SEC.ctEq(h,a.h))return {err:"bad"};LS.set("fi_local_sess",un);return {ok:true,profile:{data:{user:a.user,fav:a.fav,alerts:a.alerts}}}}
/* welcome after signing in: its own layer (not the window system, so closing the sign-in window cannot take it away).
   Clients: closes by itself after a few seconds or with a tap. Admins: stays until they choose the panel or the site. */
function welcome(kind,a){const old=$("#welc");if(old)old.parentNode.removeChild(old);
 const nm=U?(U.name||U.un):"",adm=kind==="admin",isNew=kind==="new";
 const w=document.createElement("div");w.id="welc";w.setAttribute("role","dialog");w.setAttribute("aria-modal","true");w.setAttribute("aria-labelledby","welcT");
 w.innerHTML=`<div class="wc"><button class="wx" type="button" aria-label="بستن">✕</button><div class="wlogo"><img src="img/logo192.webp" alt="" width="84" height="84"><i aria-hidden="true"></i></div>
 <small class="weye">${adm?"پنل مدیریت فرصت استانبول":isNew?"حساب شما ساخته شد":"خوش برگشتید"}</small>
 <h2 id="welcT"><span>خوش آمدید</span><b dir="auto">${esc(nm)}</b></h2>
 <p>${adm?(a&&a.owner?"شما مدیر اصلی فرصت استانبول هستید و به همهٔ بخش‌ها دسترسی دارید.":"حساب شما دسترسی مدیریت دارد.")+" درخواست‌ها، کاربران، نظرها، پروژه‌ها و تنظیمات در پنل مدیریت است.":isNew?"از این به بعد علاقه‌مندی‌ها، درخواست‌ها و نظرهای شما در حسابتان می‌ماند.":"علاقه‌مندی‌ها و درخواست‌های شما آماده است."}</p>
 <div class="wbtn">${adm?`<a class="btn b-gold" href="admin.html">ورود به پنل مدیریت</a><button class="btn b-ghost" type="button" data-wc>فعلاً در سایت می‌مانم</button>`:`<button class="btn b-gold" type="button" data-wgo="projects">دیدن پروژه‌ها</button><button class="btn b-ghost" type="button" data-wacc>حساب من</button>`}</div>
 ${adm?"":`<span class="wbar" aria-hidden="true"></span>`}</div>`;
 document.body.appendChild(w);requestAnimationFrame(()=>w.classList.add("on"));
 let tm=0;const shut=()=>{clearTimeout(tm);w.classList.remove("on");setTimeout(()=>w.parentNode&&w.parentNode.removeChild(w),420);document.removeEventListener("keydown",key)};
 const key=e=>{if(e.key==="Escape")shut()};document.addEventListener("keydown",key);
 w.addEventListener("click",e=>{if(e.target===w||e.target.closest(".wx,[data-wc]"))shut();const g=e.target.closest("[data-wgo]");if(g){shut();goPage(g.dataset.wgo)}if(e.target.closest("[data-wacc]")){shut();setTimeout(acct,200)}});
 if(!adm)tm=setTimeout(shut,5200);const f=w.querySelector(adm?".btn":".wx");f&&f.focus({preventScroll:true});if(adm)admLink()}
function adminHi(a){welcome("admin",a)}
function admLink(){if(EMB||!DB.isAdmin||!DB.isAdmin()||$("#navAdm"))return;const a=document.createElement("a");a.id="navAdm";a.href="admin.html";a.className="admlink";a.textContent="پنل مدیریت";a.title="پنل مدیریت";let dk=$("#admDock");if(!dk){dk=document.createElement("div");dk.id="admDock";dk.setAttribute("aria-label","ابزار مدیر");document.body.appendChild(dk)}a.innerHTML="🔐 <span>پنل مدیریت</span>";dk.appendChild(a);
 if(DB.can("texts")&&!$("#editB")){const e=document.createElement("button");e.type="button";e.id="editB";e.className="editb";e.innerHTML="✎ <span>ویرایش زنده</span>";e.onclick=()=>liveEdit();dk.appendChild(e)}fitNav()}
/* ---------- account: sign in / sign up (2 steps with taste questions) and the customer panel ---------- */
let AM="in",AT="sug",SU=null;
const GOALS=[["pp","🛂","پاسپورت ترکیه"],["res","🏠","اقامت ترکیه"],["live","🌉","زندگی در استانبول"],["inv","📈","سرمایه‌گذاری و اجاره"]];
const BUDS=[[250000,"تا ۲۵۰ هزار دلار"],[400000,"۲۵۰ تا ۴۰۰ هزار دلار"],[700000,"۴۰۰ تا ۷۰۰ هزار دلار"],[1500000,"۷۰۰ هزار تا ۱٫۵ میلیون دلار"],[5000000,"بیشتر از ۱٫۵ میلیون دلار"]];
const ROOMS=[[1,"۱+۱"],[2,"۲+۱"],[3,"۳+۱"],[4,"۴+۱ و بزرگ‌تر"]];
const SIDES=[["eu","بخش اروپایی"],["as","بخش آسیایی"],["any","فرقی ندارد"]];
const WHEN=[["ready","آماده و تحویل فوری"],["build","پیش‌فروش با قیمت بهتر"],["any","فرقی ندارد"]];
const prefOf=u=>({goals:[],rooms:[],side:"any",when:"any",...((u&&u.pref)||{})});
const budLabel=v=>(BUDS.find(b=>b[0]===+v)||[0,v?"تا "+money(+v):"—"])[1];
function match(p,u=U){if(!u)return {s:0,r:[]};const f=prefOf(u),r=[];let s=0,max=0;const bud=+u.bud||0;
 max+=3;if(bud){if(p.min&&p.min<=bud){s+=3;r.push("در بودجهٔ شما")}else if(p.min&&p.min<=bud*1.15){s+=1.5;r.push("کمی بالاتر از بودجه")}else if(!p.min){s+=1}}
 if(f.goals.length){max+=3;const g=f.goals;if(g.includes("pp")&&czOk(p)){s+=3;r.push("مناسب پاسپورت")}else if(g.includes("res")&&(!p.min||p.min>=200000)){s+=2;r.push("مناسب اقامت")}else if(g.includes("inv")||g.includes("live")){s+=1.5}}
 if(f.rooms.length){max+=2;const bs=(p.u||[]).map(x=>+x[1]).filter(Boolean);if(bs.some(b=>f.rooms.includes(Math.min(4,b)))){s+=2;r.push("تعداد خواب دلخواه")}}
 if(f.side!=="any"){max+=1;if(sideOf(p)===f.side){s+=1;r.push(f.side==="eu"?"بخش اروپایی":"بخش آسیایی")}}
 if(f.when!=="any"){max+=1;if((f.when==="ready")===(p.stage==="ready")){s+=1;r.push(f.when==="ready"?"آماده تحویل":"پیش‌فروش")}}
 if(FAV.includes(p.code))r.push("♥ پسندیده‌اید");
 return {s:max?Math.round(s/max*100):0,r}}
function profPct(u=U){if(!u)return 0;const f=prefOf(u);const a=[u.name,u.phone,u.g,u.bud,f.goals.length,f.rooms.length,f.side!=="any"||f.when!=="any"];return Math.round(a.filter(Boolean).length/a.length*100)}
const chips=(id,list,sel,multi)=>`<div class="pchips" id="${id}" data-multi="${multi?1:0}">${list.map(x=>{const v=x[0],on=multi?(sel||[]).includes(v):String(sel)===String(v);return `<button type="button" data-v="${v}" class="${on?"on":""}">${x.length>2?`<span>${x[1]}</span>`:""}${x[x.length-1]}</button>`}).join("")}</div>`;
function bindChips(b){$$(".pchips",b).forEach(g=>$$("button",g).forEach(x=>x.onclick=()=>{if(g.dataset.multi==="1")x.classList.toggle("on");else $$("button",g).forEach(y=>y.classList.toggle("on",y===x))}))}
const readChips=(b,id,num)=>$$("#"+id+" button.on",b).map(x=>num?+x.dataset.v:x.dataset.v);
function prefForm(u){const f=prefOf(u);return `
 <div class="pq"><b>هدف شما از خرید چیست؟ <small>(چند گزینه)</small></b>${chips("qG",GOALS.map(g=>[g[0],g[1],g[2]]),f.goals,true)}</div>
 <div class="pq"><b>بودجهٔ تقریبی شما</b>${chips("qB",BUDS,u&&u.bud||"",false)}</div>
 <div class="pq"><b>چند خوابه؟ <small>(چند گزینه)</small></b>${chips("qR",ROOMS,f.rooms,true)}</div>
 <div class="pq"><b>کدام بخش استانبول؟</b>${chips("qS",SIDES,f.side,false)}</div>
 <div class="pq"><b>زمان تحویل</b>${chips("qW",WHEN,f.when,false)}</div>`}
function readPref(b){return {bud:readChips(b,"qB",true)[0]||0,pref:{goals:readChips(b,"qG"),rooms:readChips(b,"qR",true),side:readChips(b,"qS")[0]||"any",when:readChips(b,"qW")[0]||"any"}}}
function drawer(h){const b=open(`<div class="drw-in">${h}</div>`,"drw");return b}
function acct(){if(U)return accPanel();
 if(AM==="up2"&&SU)return signStep2();
 const up=AM==="up";
 const b=drawer(`<div class="dh"><img src="img/logo192.webp" alt="" width="54" height="54"><div><h3>${up?"ساخت حساب در فرصت استانبول":"ورود به حساب"}</h3><p class="mut sm">${up?"دو قدم کوتاه؛ بعد ملک‌هایی را می‌بینید که با سلیقه و بودجهٔ شما جور است.":"پسندیده‌ها، پیشنهادهای مخصوص شما و پیگیری درخواست‌ها، در همهٔ دستگاه‌ها."}</p></div></div>
 ${up?'<div class="steps2"><i class="on"></i><i></i><span>قدم ۱ از ۲: مشخصات شما</span></div>':""}
 <div class="atabs"><button type="button" data-a="in" class="${!up?"on":""}">ورود</button><button type="button" data-a="up" class="${up?"on":""}">ثبت‌نام</button></div>
 <form id="aF" method="post" action="#" novalidate autocomplete="on">
 ${up?`<label class="fld"><span>نام و نام خانوادگی</span><input id="aN" maxlength="60" autocomplete="name" value="${esc(SU&&SU.name||"")}"></label>`:""}
 <label class="fld"><span>نام کاربری${up?" (انگلیسی، ۳ تا ۲۰ حرف)":" یا ایمیل"}</span><input id="aU" name="username" type="text" class="ltr" autocomplete="username" autocapitalize="off" spellcheck="false" maxlength="${up?20:80}" value="${esc(SU&&SU.un||"")}"></label>
 <label class="fld"><span>رمز عبور${up?" (دست‌کم ۸ حرف، با عدد و حرف)":""}</span><div class="pw"><input id="aP" name="password" type="password" class="ltr" autocomplete="${up?"new-password":"current-password"}"><button type="button" class="eye" aria-label="نمایش رمز" aria-pressed="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path class="e1" d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle class="e1" cx="12" cy="12" r="3"/><path class="e2" d="M3 3l18 18M10.6 5.1A10.8 10.8 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6C3.9 8.4 2 12 2 12s3.6 7 10 7c1.9 0 3.6-.6 5-1.5"/></svg></button></div></label>
 ${up?`<div class="frow"><div class="fld"><span>جنسیت</span><div class="seg" id="aG"><button type="button" data-v="m" class="${SU&&SU.g==="m"?"on":""}">آقا</button><button type="button" data-v="f" class="${SU&&SU.g==="f"?"on":""}">خانم</button></div></div>
 <label class="fld"><span>شمارهٔ واتساپ (الزامی)</span><input id="aW" type="tel" class="ltr" placeholder="+98 912 000 0000" maxlength="20" autocomplete="tel" value="${esc(SU&&SU.phone||"")}"></label></div>`:""}
 <p class="err" id="aE"></p><button class="btn b-gold" type="submit" id="aS" style="width:100%">${up?"ادامه ←":"ورود"}</button></form>
 <ul class="perks"><li>♥ ملک‌های پسندیده همیشه همراه شماست</li><li>✨ پیشنهاد ملک بر اساس بودجه و هدف شما</li><li>🔔 خبر پروژهٔ جدید و تغییر قیمت</li><li>📋 پیگیری درخواست‌ها و پاسخ مشاور</li></ul>`);
 $$(".atabs button",b).forEach(x=>x.onclick=()=>{AM=x.dataset.a;acct()});
 const eye=$(".eye",b);eye.onclick=()=>{const i=$("#aP"),sh=i.type==="password";i.type=sh?"text":"password";eye.classList.toggle("on",sh);eye.setAttribute("aria-pressed",sh);eye.setAttribute("aria-label",sh?"پنهان کردن رمز":"نمایش رمز");i.focus()};
 let g=SU&&SU.g||"";$$("#aG button",b).forEach(x=>x.onclick=()=>{g=x.dataset.v;$$("#aG button",b).forEach(y=>y.classList.toggle("on",y===x))});
 $("#aF",b).onsubmit=async e=>{e.preventDefault();const E=$("#aE"),un=$("#aU").value.trim().toLowerCase(),pw=$("#aP").value,btn=$("#aS");
  if(SEC.locked(un)){E.textContent="تلاش‌های ناموفق زیاد بود؛ "+fa(Math.ceil(SEC.locked(un)/60))+" دقیقهٔ دیگر امتحان کنید.";return}
  if(up){const n=$("#aN").value.trim(),w=en($("#aW").value).trim();
   if(n.length<2){E.textContent="نامتان را بنویسید.";return}
   if(!UNRE.test(un)){E.textContent="نام کاربری باید ۳ تا ۲۰ حرف انگلیسی، عدد، نقطه یا _ باشد.";return}
   if(/^(admin|root|support|forsat|modir|owner|ayda$|kianabarnak$)/.test(un)){E.textContent="این نام کاربری رزرو شده است.";return}
   if(!SEC.strong(pw)){E.textContent="رمز باید دست‌کم ۸ حرف و شامل حرف و عدد باشد.";return}
   if(w.replace(/\D/g,"").length<9){E.textContent="شمارهٔ واتساپ را کامل و با کد کشور بنویسید.";return}
   SU={un,pw,name:n,g,phone:w,bud:SU&&SU.bud||0,pref:SU&&SU.pref};AM="up2";acct();return}
  btn.disabled=true;const r=DB.cloud?await DB.userLogin(un,pw):await localLogin(un,pw);btn.disabled=false;
  if(!r.ok){if(SEC.fail(un))E.textContent="به دلیل تلاش‌های ناموفق، ورود چند دقیقه قفل شد.";else E.textContent=r.err==="rate"?"تلاش زیاد؛ کمی بعد امتحان کنید.":"نام کاربری یا رمز عبور درست نیست.";return}
  SEC.ok(un);const pr=r.profile||{},d=pr.data||{},du=d.user||{},prev=LS.get("fi_owner","");
  if(prev&&prev!==un)wipePersonal();else if(!prev)wipePersonal(true);   /* someone else's data goes; this visitor's own favourites (made before signing in) stay */
  U={...du,un,name:(pr.name||du.name||un).trim(),phone:pr.phone||du.phone||"",alerts:d.alerts||{newp:true,price:true},since:(pr.created_at||"").slice(0,10)};
  FAV=[...new Set([...(d.fav||[]),...(prev?[]:FAV)])];LS.set("fi_owner",un);if(!r.admin&&DB.isAdmin&&DB.isAdmin())try{DB.adminLogout()}catch(e){}
  saveUser();close();afterLogin(false);if(r.admin)adminHi(r.admin)}}
function signStep2(){const b=drawer(`<div class="dh"><img src="img/logo192.webp" alt="" width="54" height="54"><div><h3>سلیقهٔ شما، \u2068${esc(SU.name)}\u2069</h3><p class="mut sm">با این جواب‌ها ملک‌های مناسب شما را جدا می‌کنیم. هر وقت بخواهید عوضشان کنید.</p></div></div>
 <div class="steps2"><i class="on"></i><i class="on"></i><span>قدم ۲ از ۲: چه ملکی می‌خواهید؟</span></div>
 ${prefForm(SU)}
 <p class="err" id="aE"></p><div class="row2"><button class="btn b-ghost" type="button" id="aBk">→ برگشت</button><button class="btn b-gold" type="button" id="aS">ساخت حساب ✓</button></div>`);
 bindChips(b);
 $("#aBk",b).onclick=()=>{Object.assign(SU,readPref(b));AM="up";acct()};
 $("#aS",b).onclick=async()=>{const E=$("#aE"),btn=$("#aS");const pr=readPref(b);
  if(!pr.bud){E.textContent="بودجهٔ تقریبی را انتخاب کنید.";return}
  if(!pr.pref.goals.length){E.textContent="دست‌کم یک هدف را انتخاب کنید.";return}
  const prof={name:SU.name,g:SU.g,phone:SU.phone,bud:pr.bud,goal:pr.pref.goals[0],pref:pr.pref};btn.disabled=true;btn.textContent="در حال ساخت حساب…";
  const r=DB.cloud?await DB.userSignup(SU.un,SU.pw,prof):await localSignup(SU.un,SU.pw,prof);btn.disabled=false;btn.textContent="ساخت حساب ✓";
  if(!r.ok){E.textContent=r.err==="taken"?"این نام کاربری قبلاً گرفته شده. برگردید و نام دیگری بنویسید.":r.err==="rate"?"تلاش زیاد؛ کمی بعد امتحان کنید.":r.err==="weak"?"رمز ضعیف است.":"ثبت‌نام انجام نشد؛ اینترنت را چک کنید.";return}
  U={un:SU.un,...prof,alerts:{newp:true,price:true},since:new Date().toISOString().slice(0,10)};SU=null;AM="in";AT="sug";saveUser();afterLogin(true);accPanel()}}
/* forms that show the visitor's name are drawn again for the account that is signed in now */
function formsFresh(){try{revForm()}catch(e){}try{support()}catch(e){}try{bell()}catch(e){}}
function afterLogin(isNew){if(isNew){try{if(!localStorage.getItem("fi_goffer"))localStorage.setItem("fi_goffer","wait")}catch(e){}dispatchEvent(new Event("fi-new"))}LS.set("fi_owner",U?U.un:"");formsFresh();if(RVBACK){RVBACK=false;setTimeout(()=>goPage("reviews"),300);setTimeout(()=>{const f=$("#rvBox");f&&f.scrollIntoView({behavior:"smooth",block:"center"})},900)}accLabel();$("#nFav").textContent=FAV.length?fa(FAV.length):"";ptools();renderGrid();cform();(SEC&&SEC.adminOn&&SEC.adminOn()?0:welcome(isNew?"new":"back"))}
async function logout(){try{if(DB.cloud)await Promise.race([DB.userLogout(),new Promise(r=>setTimeout(r,2500))])}catch(e){}
 try{if(DB.isAdmin&&DB.isAdmin())await Promise.race([DB.adminLogout(),new Promise(r=>setTimeout(r,2000))])}catch(e){}
 LS.set("fi_local_sess",null);try{localStorage.removeItem("fi_user")}catch(e){}U=null;wipePersonal();LS.set("fi_owner","");AT="sug";close();const a=$("#navAdm");if(a)a.remove();
 $("#nFav").textContent="";accLabel();const eb=$("#editB");if(eb){liveEdit(false);eb.remove()}toast("از حساب خارج شدید. به امید دیدار 👋");ptools();renderGrid();cform();formsFresh()}
function pcard(p,m,kind){const ph=(p.img||[])[0];return `<div class="pc" data-c="${p.code}">${ph?`<img src="${esc(im(ph,"p").j)}" alt="" loading="lazy">`:'<span class="noimg">🏙</span>'}
 <div class="pcb"><div class="pct"><b class="gold">${p.code}</b>${kind==="sug"?`<span class="mt" style="--m:${m.s}%">${fa(m.s)}٪ تناسب</span>`:""}</div><div class="pcn">${esc(p.fa)}</div><div class="sm mut"><span>${esc(p.area)}</span> · ${p.min?`<span>از</span> <bdi>${money(p.min)}</bdi>`:"<span>قیمت: استعلام</span>"}</div>
 ${kind==="sug"&&m.r.length?`<div class="mwhy">${m.r.slice(0,3).map(x=>`<span>${x}</span>`).join("")}</div>`:""}</div>
 ${kind==="fav"?`<button class="unfav" type="button" aria-label="حذف از پسندیده‌ها" data-u="${p.code}">♥</button>`:""}</div>`}
async function accPanel(){const f=prefOf(U),pct=profPct();
 const sug=P.filter(p=>!p.hide).map(p=>({p,m:match(p)})).sort((a,b)=>b.m.s-a.m.s||(a.p.min||9e9)-(b.p.min||9e9));
 const favs=FAV.map(c=>P.find(p=>p.code===c)).filter(Boolean);const adm=DB.isAdmin&&DB.isAdmin();
 const tabs=[["sug","✨ پیشنهاد برای شما"],["fav","♥ پسندیده‌ها"+(favs.length?` <i>${fa(favs.length)}</i>`:"")],["req","📋 درخواست‌ها"],["me","⚙️ پروفایل"]];
 const b=drawer(`<div class="ph-card"><div class="av">${esc((U.name||"؟").trim().slice(0,1))}</div><div class="pinfo"><h3>${esc(U.name)}</h3><span class="mut sm ltr">@${esc(U.un)}</span>
  <div class="pbar"><i style="width:${pct}%"></i></div><span class="sm mut">${pct<100?`پروفایل شما ${fa(pct)}٪ کامل است`:"پروفایل شما کامل است ✓"}</span></div>
  <button class="btn b-ghost b-sm out" type="button" id="aOut">خروج ⎋</button></div>
  ${adm?'<div class="admrow"><a class="btn b-gold b-sm" href="admin.html">🔐 پنل مدیریت</a>'+(DB.can("texts")?'<button class="btn b-ghost b-sm" type="button" id="aLE">✎ ویرایش زنده</button>':"")+'</div>':""}
  <div class="ptags">${U.bud?`<span>💵 ${budLabel(U.bud)}</span>`:""}${f.goals.map(g=>{const x=GOALS.find(y=>y[0]===g);return x?`<span>${x[1]} ${x[2]}</span>`:""}).join("")}${f.rooms.length?`<span>🛏 ${f.rooms.map(r=>(ROOMS.find(x=>x[0]===r)||[0,""])[1]).join("، ")}</span>`:""}${f.side!=="any"?`<span>📍 ${(SIDES.find(x=>x[0]===f.side)||[0,""])[1]}</span>`:""}<button type="button" class="ped" id="aEd">✎ تغییر سلیقه</button></div>
  <div class="ptabs">${tabs.map(t=>`<button type="button" data-t="${t[0]}" class="${AT===t[0]?"on":""}">${t[1]}</button>`).join("")}</div>
  <div id="aBody"></div>`);
 const body=$("#aBody",b);
 const show=async()=>{$$(".ptabs button",b).forEach(x=>x.classList.toggle("on",x.dataset.t===AT));
  if(AT==="sug"){const good=sug.filter(x=>x.m.s>=50);body.innerHTML=`<p class="sm mut" style="margin-bottom:10px">${good.length?`${fa(good.length)} پروژه با سلیقهٔ شما جور است؛ بهترین‌ها اول آمده‌اند.`:"فعلاً پروژه‌ای کاملاً با سلیقهٔ شما جور نیست؛ نزدیک‌ترین‌ها را ببینید یا سلیقه را تغییر دهید."}</p>${sug.map(x=>pcard(x.p,x.m,"sug")).join("")}`}
  else if(AT==="fav"){body.innerHTML=favs.length?favs.map(p=>pcard(p,null,"fav")).join("")+`<button class="btn b-ghost b-sm" type="button" id="aCmp" style="width:100%;margin-top:6px">⇄ مقایسهٔ پسندیده‌ها</button>`:`<div class="empty"><div>♡</div><p>هنوز ملکی را نپسندیده‌اید.</p><p class="sm mut">روی ♥ هر کارت پروژه بزنید تا اینجا جمع شود و اگر قیمتش عوض شد خبرتان کنیم.</p><button class="btn b-gold b-sm" type="button" id="aGo">دیدن پروژه‌ها</button></div>`}
  else if(AT==="req"){body.innerHTML='<p class="mut sm">در حال بارگذاری…</p>';let reqs=null;if(DB.cloud)reqs=await DB.myRequests();if(AT!=="req")return;
   const mine=reqs?reqs.map(r=>{let o={};try{o=JSON.parse(r.text)}catch(e){}return {t:new Date(r.t).getTime(),src:r.src,o,st:r.st,reply:r.reply}}):LS.get("fi_mine",[]).slice().reverse();
   body.innerHTML=mine.length?mine.map(m=>`<div class="tk"><div style="display:flex;justify-content:space-between;gap:8px"><b>${{request:"درخواست مشاوره",req:"درخواست مشاوره",call:"رزرو تماس",ticket:"تیکت پشتیبانی"}[m.src]||"پیام"}</b><span class="s${m.st==="done"?" done":""}">${m.st==="done"?"پاسخ داده شد":m.st==="wip"?"در حال پیگیری":m.st==="closed"||m.st==="lost"?"بسته شد":"ثبت شد"}</span></div><div class="sm mut">${new Intl.DateTimeFormat(window.FI_LOC||"fa-IR",{dateStyle:"medium",timeStyle:"short"}).format(new Date(m.t))}${m.o&&m.o.proj?" · "+esc(m.o.proj):""}</div>${m.o&&m.o.msg?`<p class="sm">${esc(m.o.msg)}</p>`:""}${m.reply?`<p class="sm rep">💬 پاسخ مشاور: ${esc(m.reply)}</p>`:""}</div>`).join(""):`<div class="empty"><div>📋</div><p>هنوز درخواستی ثبت نکرده‌اید.</p><button class="btn b-gold b-sm" type="button" id="aNew">تیکت پشتیبانی تازه</button></div>`;
   const n=$("#aNew",b);if(n)n.onclick=()=>{close();goPage("support")}}
  else{body.innerHTML=`<label class="fld"><span>نام</span><input id="sN" value="${esc(U.name||"")}" maxlength="60"></label>
   <label class="fld"><span>شمارهٔ واتساپ</span><input id="sW" class="ltr" value="${esc(U.phone||"")}" maxlength="20"></label>
   <div class="fld"><span>جنسیت</span><div class="seg" id="sG"><button type="button" data-v="m" class="${U.g==="m"?"on":""}">آقا</button><button type="button" data-v="f" class="${U.g==="f"?"on":""}">خانم</button></div></div>
   <label class="chk"><input type="checkbox" id="sA1" ${U.alerts&&U.alerts.newp?"checked":""}> خبرم کن وقتی پروژهٔ جدیدی اضافه شد</label>
   <label class="chk"><input type="checkbox" id="sA2" ${U.alerts&&U.alerts.price?"checked":""}> خبرم کن وقتی قیمت پسندیده‌هایم تغییر کرد</label>
   <div class="fld"><span>🔔 هشدارهای جستجو</span>${ssAll().length?ssAll().map(x=>`<div class="ssr">${ssLabel(x)}<button type="button" class="chip" data-ss="${x.id}" aria-label="حذف">✕</button></div>`).join(""):'<p class="sm mut">هنوز هشداری نساخته‌اید. در بخش پروژه‌ها فیلتر بزنید و «🔔 هشدار این جستجو» را بزنید.</p>'}</div>
   ${STANDALONE?"":`<button class="btn b-ghost b-sm" type="button" id="aPwa" style="width:100%;margin-bottom:10px">📲 نصب اپ فرصت استانبول</button>`}
   <div class="row2"><button class="btn b-gold b-sm" type="button" id="sSave">ذخیره</button><button class="btn b-ghost b-sm" type="button" id="sOut">خروج از حساب</button></div>`;
   let g=U.g||"";$$("#sG button",b).forEach(x=>x.onclick=()=>{g=x.dataset.v;$$("#sG button",b).forEach(y=>y.classList.toggle("on",y===x))});
   $("#sSave",b).onclick=()=>{U.name=$("#sN").value.trim()||U.name;U.phone=en($("#sW").value).trim()||U.phone;U.g=g;U.alerts={newp:$("#sA1").checked,price:$("#sA2").checked};saveUser();toast("ذخیره شد ✓");cform();accPanel()};
   $("#sOut",b).onclick=logout;$$("[data-ss]",b).forEach(x=>x.onclick=()=>{ssDel(x.dataset.ss);show()});const pw=$("#aPwa",b);if(pw)pw.onclick=pwaInstall}
  $$(".pc",body).forEach(c=>c.onclick=e=>{if(e.target.closest(".unfav"))return;close();location.hash="p/"+c.dataset.c});
  $$(".unfav",body).forEach(x=>x.onclick=()=>{favToggle(x.dataset.u);accPanel()});
  const go=$("#aGo",b);if(go)go.onclick=()=>{close();goPage("projects")};
  const cm=$("#aCmp",b);if(cm)cm.onclick=()=>{close();ONLYFAV=true;FLT="all";ptools();renderGrid();goPage("projects")}};
 $$(".ptabs button",b).forEach(x=>x.onclick=()=>{AT=x.dataset.t;show()});
 $("#aOut",b).onclick=logout;const le=$("#aLE",b);if(le)le.onclick=()=>{close();setTimeout(()=>liveEdit(true),250)};
 $("#aEd",b).onclick=()=>{const e=drawer(`<div class="dh"><div><h3>سلیقهٔ شما</h3><p class="mut sm">پیشنهادها بر همین اساس چیده می‌شوند.</p></div></div>${prefForm(U)}<div class="row2"><button class="btn b-ghost" type="button" id="pBk">→ برگشت</button><button class="btn b-gold" type="button" id="pSv">ذخیره ✓</button></div>`);
  bindChips(e);$("#pBk",e).onclick=accPanel;$("#pSv",e).onclick=()=>{const pr=readPref(e);U.bud=pr.bud||U.bud;U.pref=pr.pref;U.goal=pr.pref.goals[0]||U.goal;saveUser();AT="sug";toast("سلیقهٔ شما ذخیره شد ✓");ptools();renderGrid();accPanel()}};
 show()}
function accLabel(){const b=$("#bAcc"),l=$("#accL");if(!b||!l)return;if(U){b.classList.add("in");l.textContent=(U.name||U.un||"").trim().split(/\s+/)[0]||"حساب من";b.setAttribute("aria-label","حساب من")}else{b.classList.remove("in");l.textContent="ورود";b.setAttribute("aria-label","ورود یا ثبت‌نام")}}
accLabel();
$("#bAcc").onclick=acct;$("#mAcc").onclick=acct;



/* ---------- similar projects (inside the project window) ---------- */
function similar(p){const a=P.filter(x=>!x.hide&&x.code!==p.code).map(x=>{let s=0;const r=[];
  if(x.reg===p.reg){s+=3;r.push("همان محله")}
  if(czOk(x)&&czOk(p)){s+=2;r.push("مناسب شهروندی")}
  if(x.min&&p.min&&Math.abs(x.min-p.min)/p.min<=.4){s+=2;r.push("قیمت نزدیک")}
  if(x.plan&&p.plan){s+=1;r.push("اقساطی")}
  if(x.stage&&x.stage===p.stage){s+=1;r.push(ST[x.stage])}
  return {x,s,r}}).filter(o=>o.s>=2).sort((a,b)=>b.s-a.s).slice(0,3);
 if(!a.length)return "";
 return `<div class="sim"><h3>پروژه‌های مشابه</h3>${a.map(({x,r})=>`<button type="button" data-c="${x.code}">${(x.img||[])[0]?`<img src="${esc(im(x.img[0],"p").j)}" alt="" loading="lazy">`:'<span class="noimg">🏙</span>'}<span class="si"><b>${esc(x.fa)}</b><small><bdi>${x.code}</bdi>${r.slice(0,2).map(t=>` · <span>${t}</span>`).join("")}</small><em>${x.min?`<i>از</i> ${money(x.min)}`:"استعلام قیمت"}</em></span></button>`).join("")}</div>`}
function pUrl(c){const l=window.FI_LANG||"fa";return (window.TRD||[]).some(p=>p.code===c&&!p.hide)?location.origin+"/p/"+c+"/"+(l==="fa"?"":l+"/"):location.origin+"/"+(l==="fa"?"":l+"/")+"#p/"+c}

/* ---------- saved-search alerts: save the filters, get a bell notice when a NEW project matches ---------- */
var FLAB={cz:"مناسب شهروندی",inst:"اقساطی",u800:"زیر ۸۰۰ هزار دلار",d27:"تحویل تا ۲۰۲۷",you:"پیشنهاد برای شما"};
function ssAll(){return LS.get("fi_ss",[])}
function ssMatch(f){return P.filter(p=>!p.hide).filter(p=>{
  if(f.f==="cz"&&!czOk(p))return false;if(f.f==="inst"&&!p.plan)return false;if(f.f==="u800"&&!(p.min&&p.min<800000))return false;
  if(f.f==="d27"&&!(p.stage==="ready"||/۲۰۲۶|۲۰۲۷|2026|2027/.test(p.del||"")))return false;if(f.f==="you"&&!(U&&match(p).s>=50))return false;
  if(f.rg&&p.reg!==f.rg)return false;return true}).map(p=>p.code)}
function ssLabel(f){const a=[FLAB[f.f],f.rg&&REG[f.rg]].filter(Boolean);return a.length?a.map(t=>`<span>${esc(t)}</span>`).join(" · "):"<span>همهٔ پروژه‌ها</span>"}
function ssAdd(){const f={f:FLT,rg:RG},a=ssAll();
 if(a.some(x=>x.f===f.f&&x.rg===f.rg)){toast("این هشدار را قبلاً ساخته‌اید.");return}
 if(a.length>=10){toast("حداکثر ۱۰ هشدار؛ یکی را از «حساب من ← پروفایل» پاک کنید.");return}
 a.push({id:Date.now().toString(36),...f,seen:ssMatch(f)});LS.set("fi_ss",a);burst();
 toast("🔔 هشدار ساخته شد. هر پروژهٔ تازه‌ای با این فیلترها بیاید، در زنگوله خبرتان می‌کنیم.");ptools()}
function ssDel(id){LS.set("fi_ss",ssAll().filter(x=>x.id!==id))}

/* ---------- quick tour: full-screen vertical swipe through the projects, like reels ---------- */
function tour(){const base=list().filter(p=>!p.hide&&(p.img||[]).length);const arr=U?base.slice().sort((x,y)=>match(y).s-match(x).s):base;
 if(!arr.length){toast("پروژه‌ای با این فیلترها پیدا نشد.");return}
 const t=document.createElement("div");t.id="tour";t.setAttribute("role","dialog");t.setAttribute("aria-modal","true");t.setAttribute("aria-label","تور سریع پروژه‌ها");
 t.innerHTML=`<button class="tx" type="button" aria-label="بستن">✕</button><div class="ts">${arr.map((p,i)=>{const a=im(p.img[0],"p"),m=U?match(p).s:0;
  return `<section class="tsl" data-c="${p.code}"><img src="${a.j}" alt="${esc(p.fa)}" ${i>1?'loading="lazy"':""}><div class="tg"></div>
  <div class="tb"><div class="tbg"><span class="code">${p.code}</span>${czOk(p)?'<span class="cz">مناسب شهروندی</span>':""}${p.plan?'<span class="cl">اقساطی</span>':""}${m>=50?`<span class="mt">✦ ${fa(m)}٪ تطابق</span>`:""}</div>
  <h3>${esc(p.fa)}</h3><p>📍 ${esc(p.area)}</p><b class="pr">${p.min?money(p.min):"استعلام قیمت"}</b>
  <div class="ta"><button type="button" class="tf${FAV.includes(p.code)?" on":""}" aria-label="علاقه‌مندی">${heart}</button><button type="button" class="btn b-gold b-sm td">جزئیات</button><a class="btn b-wa b-sm" target="_blank" rel="noopener" href="${waLink("سلام، دربارهٔ پروژهٔ "+p.code+" ("+p.fa+") اطلاعات بیشتری می‌خواهم.")}">واتساپ</a></div></div>
  <span class="tn">${fa(i+1)} / ${fa(arr.length)}</span></section>`}).join("")}</div><p class="thint">برای پروژهٔ بعدی بکشید ↑</p>`;
 const ov=document.body.style.overflow;document.body.style.overflow="hidden";document.body.appendChild(t);requestAnimationFrame(()=>t.classList.add("on"));
 const s=t.querySelector(".ts");const bye=()=>{t.classList.remove("on");document.body.style.overflow=ov;removeEventListener("keydown",key);setTimeout(()=>t.remove(),350)};
 const key=e=>{if(e.key==="Escape")bye();else if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();s.scrollBy({top:(e.key==="ArrowDown"?1:-1)*s.clientHeight,behavior:"smooth"})}};
 addEventListener("keydown",key);t.querySelector(".tx").onclick=bye;t.querySelector(".tx").focus();
 s.addEventListener("scroll",()=>{if(s.scrollTop>40)t.classList.add("moved")},{passive:true});
 $$(".tsl",t).forEach(sl=>{const c=sl.dataset.c;sl.querySelector(".td").onclick=()=>{bye();setTimeout(()=>location.hash="p/"+c,360)};
  const f=sl.querySelector(".tf");f.onclick=()=>{favToggle(c,f);f.classList.toggle("on",FAV.includes(c))};
  sl.addEventListener("dblclick",()=>{if(!FAV.includes(c)){favToggle(c,f);f.classList.add("on")}})})}

/* ---------- a little celebration ---------- */
function burst(){if(reduce)return;const c=document.createElement("canvas");c.className="cnf";document.body.appendChild(c);const d=devicePixelRatio||1,W=c.width=innerWidth*d,H=c.height=innerHeight*d,x=c.getContext("2d");
 const col=["#2cc4b6","#7fe7dc","#ff6b4a","#ffd166","#ffffff"],Q=[];for(let i=0;i<120;i++){const a=Math.random()*Math.PI*2,v=(5+Math.random()*9)*d;Q.push({x:W/2,y:H*.45,vx:Math.cos(a)*v,vy:Math.sin(a)*v-7*d,w:(5+Math.random()*6)*d,h:(7+Math.random()*7)*d,r:Math.random()*6,vr:(Math.random()-.5)*.35,c:col[i%col.length]})}
 const t0=performance.now();(function f(t){const e=t-t0;x.clearRect(0,0,W,H);Q.forEach(p=>{p.vy+=.3*d;p.vx*=.99;p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;x.save();x.globalAlpha=Math.max(0,1-e/2200);x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;x.fillRect(-p.w/2,-p.h/2,p.w,p.h*.6);x.restore()});if(e<2300)requestAnimationFrame(f);else c.remove()})(t0)}
var PPC=null;
function profCheck(){try{const pc=U?profPct():null;if(PPC!=null&&pc===100&&PPC<100&&!LS.get("fi_pdone_"+(U.un||""),0)){LS.set("fi_pdone_"+(U.un||""),1);setTimeout(()=>{burst();toast("✨ ممنون! پروفایل شما کامل شد؛ از این به بعد پیشنهادها دقیقاً با سلیقهٔ شما چیده می‌شوند.")},350)}PPC=pc}catch(e){}}

/* ---------- free guide (Persian, printable) ---------- */
function guide(){const g=$("#guideBox");if(!g)return;if((window.FI_LANG||"fa")!=="fa"){$("#guide").hidden=true;return}
 g.innerHTML=`<div class="gbox"><div class="rv"><span class="eyebrow">راهنمای رایگان</span><h2>راهنمای کامل خرید ملک و پاسپورت ترکیه</h2><p class="mut">همه‌چیز در یک فایل فارسی که می‌توانید ذخیره یا چاپ کنید:</p>
 <ul class="gl"><li>حد ۴۰۰ هزار دلار شهروندی و ۲۰۰ هزار دلار اقامت ملکی</li><li>همهٔ هزینه‌های جانبی خرید، با عدد</li><li>۷ مرحلهٔ خرید، از رزرو تا سند</li><li>مدارک لازم و نکته‌های امنیتی پرداخت</li><li>محله‌های پرطرفدار استانبول</li></ul></div>
 <form class="panel gform rv d2" id="gF" novalidate><div class="gic">${ic3("guide",1)}</div><h3>دریافت راهنما</h3>
 <label class="fld"><span>نام</span><input id="gN" autocomplete="name" maxlength="60" value="${esc(U?U.name||"":"")}"></label>
 <label class="fld"><span>شمارهٔ واتساپ</span><input id="gP" class="ltr" type="tel" autocomplete="tel" placeholder="+98 912 …" maxlength="20" value="${esc(U?U.phone||"":"")}"></label>
 <button class="btn b-gold" type="submit" style="width:100%">دریافت راهنما</button><p class="err" id="gE"></p><p class="sm mut">شمارهٔ شما فقط برای فرستادن راهنما و مشاوره استفاده می‌شود.</p></form></div>`;
 $("#gF").onsubmit=async e=>{e.preventDefault();const n=$("#gN").value.trim(),ph=en($("#gP").value).replace(/[^\d+]/g,""),E=$("#gE");
  if(!n){E.textContent="لطفاً نام خود را بنویسید.";return}if(ph.replace(/\D/g,"").length<10){E.textContent="لطفاً شمارهٔ واتساپ را کامل و با کد کشور بنویسید.";return}E.textContent="";
  const w=window.open("guide.html","_blank");lead("guide",{name:n,phone:ph}).catch(()=>{});if(!w)location.href="guide.html";else toast("راهنما در صفحهٔ تازه باز شد.")}}

/* ---------- support tickets ---------- */
var TKS=[["buy","خرید ملک"],["cz","پاسپورت و اقامت"],["pay","پرداخت و انتقال پول"],["after","بعد از خرید"],["other","سایر"]];
function support(){const s=$("#supBox");if(!s)return;if(!U){s.innerHTML=`<div class="cwa"><h3>تیکت‌ها داخل حساب شماست</h3><p class="mut">برای دیدن یا فرستادن تیکت وارد حساب شوید. برای سؤال تازه، واتساپ سریع‌ترین راه است.</p><a class="btn b-wa" href="#contact" data-consult="">پیام در واتساپ</a></div>`;return}const mine=LS.get("fi_tk",[]);
 s.innerHTML=`<div class="sup"><div><span class="eyebrow">پشتیبانی و تیکت</span><h2>جواب سؤالتان را پیدا نکردید؟ تیکت بفرستید</h2><p class="mut">سؤال یا مشکلتان را بنویسید. کارشناس فرصت استانبول بررسی می‌کند و جواب را در واتساپ و در «حساب من» برایتان می‌فرستد.</p>
 <ul class="gl"><li>جواب از کارشناس واقعی، نه ربات</li><li>پیگیری با شمارهٔ تیکت</li><li>اطلاعات شما فقط برای پاسخ استفاده می‌شود</li></ul>
 ${mine.length?`<div class="tkl"><b>تیکت‌های شما</b>${mine.slice(-4).reverse().map(x=>`<div class="tk"><bdi class="ltr">#${esc(x.id)}</bdi> <span>${esc(x.sub)}</span> <small class="mut">${new Intl.DateTimeFormat(window.FI_LOC||"fa-IR",{dateStyle:"medium"}).format(new Date(x.t))}</small></div>`).join("")}</div>`:""}</div>
 <form class="panel" id="tkF" novalidate><h3>تیکت جدید</h3><div class="fld"><span>موضوع</span><div class="pchips" id="tkS">${TKS.map((t,i)=>`<button type="button" data-v="${t[0]}" class="${i?"":"on"}">${t[1]}</button>`).join("")}</div></div>
 <label class="fld"><span>متن پیام</span><textarea id="tkM" maxlength="1500" rows="4" placeholder="سؤال یا مشکلتان را با جزئیات بنویسید…"></textarea></label>
 ${U?"":`<label class="fld"><span>نام</span><input id="tkN" maxlength="60" autocomplete="name"></label><label class="fld"><span>شمارهٔ واتساپ</span><input id="tkP" class="ltr" type="tel" autocomplete="tel" placeholder="+98 912 …" maxlength="20"></label>`}
 <button class="btn b-gold" type="submit" style="width:100%">ارسال تیکت</button><p class="err" id="tkE"></p></form></div>`;
 let sub="buy";$$("#tkS button").forEach(b=>b.onclick=()=>{sub=b.dataset.v;$$("#tkS button").forEach(x=>x.classList.toggle("on",x===b))});
 $("#tkF").onsubmit=async e=>{e.preventDefault();const m=$("#tkM").value.trim(),E=$("#tkE");const n=U?U.name:$("#tkN").value.trim(),ph=U?U.phone:en($("#tkP").value).replace(/[^\d+]/g,"");
  if(m.length<5){E.textContent="لطفاً دست‌کم چند کلمه بنویسید.";return}if(!n){E.textContent="لطفاً نام خود را بنویسید.";return}
  if(String(ph||"").replace(/\D/g,"").length<10){E.textContent="لطفاً شمارهٔ واتساپ را کامل و با کد کشور بنویسید.";return}
  E.textContent="در حال ارسال…";const id=Math.random().toString(36).slice(2,7).toUpperCase(),st=(TKS.find(t=>t[0]===sub)||TKS[4])[1];
  try{await lead("ticket",{tid:id,sub:st,msg:m,name:n,phone:ph});const a=LS.get("fi_tk",[]);a.push({id,sub:st,t:Date.now()});LS.set("fi_tk",a.slice(-20));support();burst();toast("تیکت \u2068"+id+"\u2069 ثبت شد. جواب را در واتساپ می‌گیرید.")}
  catch(er){E.textContent="ارسال نشد. اینترنت را بررسی کنید یا در واتساپ پیام بدهید."}}}

/* ---------- install as an app (PWA) ---------- */
var BIP=null;const IOS=/iphone|ipad|ipod/i.test(navigator.userAgent),STANDALONE=matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
addEventListener("beforeinstallprompt",e=>{e.preventDefault();BIP=e;setTimeout(pwaBar,20000)});
function pwaBar(){if(STANDALONE||LS.get("fi_pwa_no",0)>Date.now()||$("#pwa"))return;if(!BIP&&!IOS)return;
 const d=document.createElement("div");d.id="pwa";d.setAttribute("role","status");
 d.innerHTML=`<img src="img/logo192.webp" alt="" width="40" height="40"><div><b>برنامهٔ فرصت استانبول</b><small>${BIP?"با یک لمس، سایت را مثل برنامه روی صفحهٔ گوشی یا کامپیوترتان داشته باشید":"برای نصب، در Safari دکمهٔ اشتراک‌گذاری و بعد «Add to Home Screen» را بزنید"}</small></div>${BIP?'<button class="btn b-gold b-sm" type="button" id="pwaI">نصب</button>':""}<button class="x" type="button" aria-label="بستن">✕</button>`;
 document.body.appendChild(d);requestAnimationFrame(()=>d.classList.add("on"));
 d.querySelector(".x").onclick=()=>{LS.set("fi_pwa_no",Date.now()+14*864e5);d.remove()};
 const i=$("#pwaI");if(i)i.onclick=pwaInstall}
async function pwaInstall(){if(!BIP){toast("در Safari دکمهٔ اشتراک‌گذاری و بعد «Add to Home Screen» را بزنید");return}BIP.prompt();try{await BIP.userChoice}catch(e){}BIP=null;const d=$("#pwa");if(d)d.remove()}
if(IOS&&!STANDALONE)setTimeout(pwaBar,25000);

/* ---------- notifications ---------- */
function seen(code){const s=LS.get("fi_seen",[]);if(!s.includes(code)){s.push(code);LS.set("fi_seen",s)}}
function bell(){const known=LS.get("fi_known",null),prices=LS.get("fi_prices",{});const N=[];
 if(known){P.filter(p=>!known.includes(p.code)).forEach(p=>N.push({t:"🆕 پروژهٔ جدید: "+p.code+" · "+p.fa,c:p.code}))}
 FAV.forEach(c=>{const p=P.find(x=>x.code===c);if(p&&prices[c]&&p.min&&prices[c]!==p.min)N.push({t:(p.min<prices[c]?"⬇️ کاهش قیمت: ":"⬆️ تغییر قیمت: ")+p.code+" اکنون از "+money(p.min),c})});
 ssAll().forEach(x=>ssMatch(x).filter(c=>!(x.seen||[]).includes(c)&&!N.some(n=>n.c===c)).forEach(c=>N.push({h:`🔔 <span>پروژهٔ تازه برای هشدار شما</span>: <bdi>${c}</bdi>`,c})));
 const ns=LS.get("fi_news",[]);NEWS.items.slice(0,8).forEach(n=>N.push({t:"📰 "+(isFa?n.fa:n.en||n.fa),l:n.link,old:ns.includes(n.id)}));
 if(SET.ann)N.push({t:"📣 "+SET.ann});
 /* the site guide (js/learn.js) always has its place here; it counts as new until the bell is opened once */
 if(!EMB)N.push({g:1,old:!!LS.get("fi_gbell",0)});
 return N}
function bellBadge(){const n=bell().filter(x=>!x.old).length;$("#nBell").textContent=n?fa(n):""}
bellBadge();
$("#bBell").onclick=()=>{const N=bell().filter(n=>!n.g);const b=open(`<div class="in"><h3>اعلان‌ها</h3>${window.FI_GUIDE_BELL||""}${N.length?N.map(n=>`<div class="bell-i"${n.c?` data-c="${n.c}" style="cursor:pointer"`:n.l?` data-l="${esc(n.l)}" style="cursor:pointer"`:""}>${n.h||esc(n.t)}</div>`).join(""):'<p class="mut" style="margin-top:10px">اعلان تازه‌ای ندارید. با ساختن حساب، از پروژه‌های جدید و تغییر قیمت‌ها باخبر می‌شوید.</p>'}</div>`);
 $$(".bell-i[data-l]",b).forEach(x=>x.onclick=()=>{close();location.hash=x.dataset.l});LS.set("fi_news",NEWS.items.map(n=>n.id));
 const gb=$(".bell-g",b);if(gb){LS.set("fi_gbell",1);gb.onclick=()=>{close();window.FI_LEARN_START()}}
 $$(".bell-i[data-c]",b).forEach(x=>x.onclick=()=>{close();location.hash="p/"+x.dataset.c});
 LS.set("fi_known",P.map(p=>p.code));const pr={};P.forEach(p=>pr[p.code]=p.min);LS.set("fi_prices",pr);LS.set("fi_ss",ssAll().map(x=>({...x,seen:ssMatch(x)})));$("#nBell").textContent=""};
if(!LS.get("fi_known",null)){LS.set("fi_known",P.map(p=>p.code));const pr={};P.forEach(p=>pr[p.code]=p.min);LS.set("fi_prices",pr)}

/* ---------- assistant ---------- */
const norm=s=>en(String(s)).toLowerCase().replace(/[يى]/g,"ی").replace(/ك/g,"ک").replace(/[\u064B-\u065F\u200c]/g," ").replace(/[؟?!.,،]/g," ").replace(/\s+/g," ").trim();
const WHOAMI={en:"I'm the Forsat Istanbul assistant, an automated helper on this site and not a human. Ask me about property, citizenship or residence in Turkey, or message our team on WhatsApp.",tr:"Ben Forsat Istanbul'un otomatik asistanıyım, insan değilim. Türkiye'de gayrimenkul, vatandaşlık veya ikamet hakkında sorabilir ya da WhatsApp'tan ekibimize yazabilirsiniz.",ar:"أنا المساعد الآلي لموقع فرصت إسطنبول ولست إنسانًا. اسألني عن العقارات أو الجنسية أو الإقامة في تركيا، أو راسل فريقنا على واتساب.",zh:"我是 Forsat Istanbul 网站的自动助手，不是真人。您可以问我土耳其房产、入籍或居留的问题，也可以通过 WhatsApp 联系我们的团队。"};
const isWho=n=>/who (are|r) (you|u)|who am i (talking|speaking|chatting)|your name|are you (a |an )?(human|robot|bot|ai|real)|kimsin|adın ne|robot mu|insan mı|kiminle (konuş|görüş)|من (أنت|انت)|مع من (أتحدث|اتحدث)|ما اسمك|هل (أنت|انت) (روبوت|إنسان|انسان)|你是谁|你叫什么|机器人|真人|我在和谁/i.test(n);
/* a budget in dollars: "under 500k", «زیر ۸۰۰ هزار», "50万以下". An age such as "under 18" is not a budget. */
const budget=n=>{if(!/(زیر|کمتر|تا|پروژه|بودجه|under|budget|below|altında|bütçe|أقل من|اقل من|میزانیة|以下|预算)/.test(n))return 0;
 const m=n.match(/(\d[\d,]*)\s*(هزار|k\b|bin|ألف|الف|万|میلیون|ملیون|milyon|million|m\b)?/);if(!m)return 0;const v=+m[1].replace(/,/g,""),u=m[2]||"";
 return /^(میلیون|ملیون|m)/.test(u)?v*1e6:u==="万"?v*1e4:u?v*1e3:v>=1e4?v:LANG==="fa"&&v>=100?v*1e3:0};
/* who are you, a project code, a budget: answer() handles these */
const special=q=>{const n=norm(q);return WHOAMI[LANG]&&isWho(n)||/tr[- ]?\d{3}/i.test(n)||!!budget(n)};
function answer(q){const n=norm(q);
 if(WHOAMI[LANG]&&isWho(n))return esc(WHOAMI[LANG])+' <a href="'+waLink("")+'" target="_blank" rel="noopener">WhatsApp</a>';
 const code=n.match(/tr[- ]?(\d{3})/i);if(code){const p=P.find(x=>x.code==="TR-"+code[1]);if(p)return `<b>${p.code}</b> · ${esc(p.fa)} در ${esc(p.area)}. ${p.min?"شروع قیمت "+money(p.min)+".":"قیمت با استعلام."} ${czOk(p)?"مناسب شهروندی.":""} <a href="#p/${p.code}">جزئیات پروژه</a>`}
 const v=budget(n);if(v){const a=P.filter(p=>p.min&&p.min<=v);return a.length?`پروژه‌های تا ${money(v)}: `+a.map(p=>`<a href="#p/${p.code}">${p.code}</a> (از ${money(p.min)})`).join("، ")+".":`پروژه‌ای با شروع قیمت تا ${money(v)} فعلاً در سایت نداریم. ارزان‌ترین از ${money(Math.min(...P.filter(p=>p.min).map(p=>p.min)))} است. <a href="#contact">مشاوره</a> بگیرید تا گزینه‌های خارج از سایت را هم ببینیم.`}
 let best=null,bs=0;KB.forEach(e=>{let s=0;(e.k||[]).forEach(k=>{const kk=norm(k);if(kk&&n.includes(kk))s+=kk.length>3?2:1});if(s>bs){bs=s;best=e}});
 if(best){if(best.a==="__RATE__")return R.irt?`نرخ امروز: هر دلار حدود <b>${grp(R.irt)} تومان</b>${R.try?` و <b>${fa(R.try.toFixed(2)).replace(".","٫")} لیر</b>`:""}. قیمت پروژه‌ها را با دکمهٔ «تومان» بالای پروژه‌ها ببینید.`:"نرخ زنده هنوز دریافت نشده؛ چند لحظه بعد دوباره بپرسید.";return best.a}
 return `این را دقیق نمی‌دانم و نمی‌خواهم حدس بزنم. مشاوران ما جواب دقیق می‌دهند: <a href="${waLink("سلام، سؤالم این است: "+q)}" target="_blank" rel="noopener">پرسیدن در واتساپ</a>`}
/* a new answer arrives softly: the bubble opens while its words fade in one after another, and the list glides along.
   Scrolling, touching or dragging the list stops the glide; a weak device fades whole rows; reduced motion shows it at once. */
let softEnd=null,glEnd=null;
function glide(w,get,ms){const s0=w.scrollTop,t0=performance.now();let off=false;if(glEnd)glEnd();const stop=()=>{off=true};glEnd=stop;const ev=["wheel","touchstart","pointerdown"];ev.forEach(e=>w.addEventListener(e,stop,{passive:true}));
 const step=t=>{if(!off){const k=Math.min(1,Math.max(0,(t-t0)/ms)),e=1-Math.pow(1-k,3);w.scrollTop=s0+(get()-s0)*e;if(k<1)return requestAnimationFrame(step)}ev.forEach(e=>w.removeEventListener(e,stop))};requestAnimationFrame(step);return stop}
function softIn(d,w,h0,rows){if(softEnd)softEnd();const u=d.previousElementSibling,H=d.offsetHeight,to=()=>H>w.clientHeight-70&&u?u.offsetTop-w.offsetTop-10:w.scrollHeight;
 if(!d.animate||matchMedia("(prefers-reduced-motion:reduce)").matches){w.scrollTop=to();return Promise.resolve()}
 const lite=rows||document.documentElement.classList.contains("lite"),bits=[],spans=[];
 if(lite)d.querySelectorAll("p,li,tr,a,h4").forEach(e=>{if(!e.parentElement.closest("p,li,tr,a,h4"))bits.push(e)});
 else{const tw=document.createTreeWalker(d,NodeFilter.SHOW_TEXT),ts=[];while(tw.nextNode())if(/\S/.test(tw.currentNode.data))ts.push(tw.currentNode);
  const n=ts.reduce((a,t)=>a+t.data.trim().split(/\s+/).length,0),g=Math.max(1,Math.ceil(n/90));
  ts.forEach(t=>{const b=t.parentElement.closest(".ai-act a,button");if(b){if(!bits.includes(b))bits.push(b);return}
   const f=document.createDocumentFragment(),ps=t.data.match(/\s*\S+\s*/g);for(let i=0;i<ps.length;i+=g){const s=document.createElement("span");s.textContent=ps.slice(i,i+g).join("");f.appendChild(s);bits.push(s);spans.push(s)}t.replaceWith(f)})}
 if(!bits.length)bits.push(d);
 const all=Math.min(d.querySelector(".ai-urg")?500:2200,300+bits.length*38),gap=all/bits.length,an=bits.map((b,i)=>b.animate([{opacity:0},{opacity:1}],{duration:420,delay:i*gap,easing:"ease-out",fill:"backwards"}));
 d.style.overflow="hidden";d.style.flexShrink=0;const cs=getComputedStyle(d),bx=cs.boxSizing==="border-box"?0:d.offsetHeight-parseFloat(cs.height);
 an.push(d.animate([{height:Math.min(h0||44,H)-bx+"px"},{height:H-bx+"px"}],{duration:all+150,easing:"cubic-bezier(.3,.6,.4,1)"}));
 const stop=glide(w,to,all+150);
 return new Promise(ok=>{const end=()=>{if(softEnd!==end)return;softEnd=null;clearTimeout(tm);stop();an.forEach(a=>a.cancel());spans.forEach(s=>{const p=s.parentNode;if(p)s.replaceWith(...s.childNodes)});d.normalize();d.style.overflow=d.style.flexShrink="";ok()},tm=setTimeout(end,all+500);softEnd=end})}
function aiAdd(h,who){const d=document.createElement("div");d.className="msg "+who;d.innerHTML=h;const m=$("#aiM");m.appendChild(d);glide(m,()=>m.scrollHeight,350);return d}
/* The Persian assistant (js/ai.js + js/ai-data.js) is loaded the first time it is opened. The small list in kb.js stays as a backup and serves the other languages. */
let AI2=null,aiP=null;
const aiRoot=(()=>{const s=document.querySelector('script[src*="js/app.js"]');return s?s.src.replace(/js\/app\.js.*$/,""):""})();
const aiJs=src=>new Promise((ok,no)=>{const s=document.createElement("script");s.src=aiRoot+src+(window.FI_V&&FI_V[src]?"?v="+FI_V[src]:"");s.onload=ok;s.onerror=no;document.head.appendChild(s)});
function aiLoad(){return aiP||(aiP=aiJs("js/ai-data.js").then(()=>aiJs("js/ai.js")).then(()=>{const base=new Set(window.FIKB.map(e=>e.a));
 AI2=window.FIAI_MAKE({esc,P,money,wa:waLink,R,SET,offices,czOk,custom:Array.isArray(KV.kb)?KV.kb.filter(e=>e&&e.a&&!base.has(e.a)):[],lead,name:U?U.name:""})}).catch(()=>{aiP=null}))}
/* the other languages have their own small engine (js/ai-ml.js), which keeps the subject between questions; what it leaves open goes to answer() */
let ML=null,mlP=null;
const mlLoad=()=>mlP||(mlP=aiJs("js/ai-ml.js").then(()=>{ML=window.FIML_MAKE({L:LANG,wa:waLink,R,SET})}).catch(()=>{mlP=null}));
const aiFa=q=>LANG==="fa"||/[پچژگکی]/.test(q);
function aiChips(a){const s=$("#aiS");s.textContent="";(a||[]).slice(0,4).forEach(t=>{const b=document.createElement("button");b.type="button";b.textContent=t;b.onclick=()=>ask(b.textContent);s.appendChild(b)});s.scrollLeft=0}
function aiToggle(on){$("#ai").classList.toggle("on",on);$("#ai").classList.toggle("top",on&&ovl.classList.contains("on"));$("#fab").classList.toggle("open",on);if(on)LANG==="fa"?aiLoad():mlLoad();if(on&&!$("#aiM").children.length){aiAdd("سلام"+(U?" \u2068"+esc(U.name)+"\u2069":"")+(LANG==="fa"?"! من دستیار فرصت استانبول هستم، دستیار خودکار سایت. هر سؤالی دربارهٔ ترکیه دارید بپرسید؛ اگر نمی‌دانید از کجا شروع کنید، بنویسید «راهنماییم کن».":"! 👋 من دستیار فرصت استانبول هستم. دربارهٔ پروژه‌ها، پاسپورت و اقامت ترکیه، هزینه‌ها یا محله‌ها بپرسید."),"a")}if(on)setTimeout(()=>$("#aiI").focus(),300)}
/* drag a list with the mouse, sideways or up and down; touch already scrolls it. The click that ends a drag is ignored. */
function grab(w){let x0=0,y0=0,s0=0,t0=0,on=false,moved=false;
 w.addEventListener("pointerdown",e=>{moved=false;if(e.pointerType!=="mouse"||e.button)return;const r=w.getBoundingClientRect();if(w.scrollHeight>w.clientHeight&&w.offsetWidth-w.clientWidth>4&&(e.clientX<r.left+w.clientLeft||e.clientX>r.left+w.clientLeft+w.clientWidth))return;on=true;x0=e.clientX;y0=e.clientY;s0=w.scrollLeft;t0=w.scrollTop});
 addEventListener("pointermove",e=>{if(!on)return;const dx=e.clientX-x0,dy=e.clientY-y0;if(!moved&&Math.max(Math.abs(dx),Math.abs(dy))<6)return;if(!moved){moved=true;w.classList.add("drag")}const g=getSelection();if(g&&!g.isCollapsed)g.removeAllRanges();w.scrollLeft=s0-dx;w.scrollTop=t0-dy});
 const end=()=>{on=false;w.classList.remove("drag")};addEventListener("pointerup",end);addEventListener("pointercancel",end);addEventListener("blur",end);
 w.addEventListener("dragstart",e=>e.preventDefault());
 w.addEventListener("click",e=>{if(moved){moved=false;e.preventDefault();e.stopPropagation()}},true)}
/* the wheel moves a sideways row */
function wheelX(w){w.addEventListener("wheel",e=>{if(Math.abs(e.deltaY)<=Math.abs(e.deltaX)||w.scrollWidth<=w.clientWidth)return;e.preventDefault();w.scrollLeft+=e.deltaY*(getComputedStyle(w).direction==="rtl"?-1:1)},{passive:false})}
grab($("#aiS"));wheelX($("#aiS"));grab($("#aiM"));
$("#bAi").onclick=()=>aiToggle(!$("#ai").classList.contains("on"));$("#aiX").onclick=()=>aiToggle(false);
aiChips(window.FIKB_SUG);
/* a short thinking moment before every answer: longer answers take a little longer, urgent ones come at once */
function aiThink(){const t=aiAdd('<span class="typing" role="status"><b>در حال فکر کردن…</b><i></i><i></i><i></i></span>',"a"),t0=Date.now();
 const n=setTimeout(()=>{const b=t.querySelector(".typing b");if(b)b.textContent="در حال آماده کردن جواب…"},1300);
 return{t,done(h,f){const len=h.replace(/<[^>]*>/g,"").length,ms=h.includes("ai-urg")?300:1500+Math.min(1300,len*2);
  setTimeout(()=>{clearTimeout(n);const h0=t.offsetHeight;t.innerHTML=h;f();/* a tick later: js/i18n.js has translated the rows by then */Promise.resolve().then(()=>softIn(t,$("#aiM"),h0,LANG!=="fa"))},Math.max(0,ms-(Date.now()-t0)))}}}
async function ask(q){q=q.trim().slice(0,600);if(!q)return;aiAdd(esc(q),"u");const k=aiThink(),t=k.t;
 let r=null;if(aiFa(q)){await aiLoad();if(AI2)try{r=await AI2.reply(q)}catch(e){console.error(e)}}
 else if(!special(q)){await mlLoad();if(ML)try{r=ML.reply(q)}catch(e){console.error(e)}}
 if(!r)r={h:answer(q)};
 k.done(r.h,()=>{if(r.chips&&!r.ml)t.dir="rtl";$$("a[href^='#']",t).forEach(a=>a.addEventListener("click",()=>{if(ovl.classList.contains("on")&&!a.hash.startsWith("#p/"))close();if(innerWidth<700||a.hash.startsWith("#p/"))aiToggle(false)}));if(r.chips&&r.chips.length)aiChips(r.chips);});
 /* the panel shows each question with the beginning of the answer it got */
 const mk=x=>AI2?AI2.mask(x):x.slice(0,300),pl=document.createElement("div");pl.innerHTML=r.h.replace(/<\/(p|li|div)>|<br>/g," $&");
 if(!r.priv)lead("ai",{q:(r.miss?"❓ بی‌پاسخ: ":"")+mk(q),a:r.miss?"":mk(pl.textContent.replace(/\s+/g," ").trim().slice(0,280)),l:LANG}).catch(()=>{})}
/* the assistant's full opinion on one project (cards and project page). Next questions stay on that project. */
function aiProject(code){const p=P.find(x=>x.code===code);if(!p)return;const fresh=!$("#aiM").children.length;aiToggle(true);if(fresh)$("#aiM").textContent="";
 if(LANG==="fa"){ask("نظر دستیار دربارهٔ "+code);return}
 aiAdd("✦ "+code,"u");const k=aiThink(),t=k.t;k.done(`<p><b>${p.code}</b> · <b>${esc(p.fa)}</b></p><p>${esc(p.area)}</p><p>${money(p.min)}</p>${(p.desc||[]).slice(1).map(d=>`<p><b>${esc(d[0])}</b><br><span>${esc(d[1])}</span></p>`).join("")}${p.gv?`<p>${esc(p.gv.s)}</p>`:""}<div class="ai-act"><a class="b1" href="${waLink(p.code)}" target="_blank" rel="noopener">WhatsApp</a></div>`,()=>{});lead("ai",{q:"✦ "+code}).catch(()=>{})}
$("#aiF").onsubmit=e=>{e.preventDefault();const i=$("#aiI");ask(i.value);i.value=""};

/* ---------- start ---------- */
if("IntersectionObserver" in window){const po=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle("paused",!e.isIntersecting)));["#hero","#story","#map"].forEach(s=>{const el=$(s);if(el)po.observe(el)})}
/* glass menu: sliding highlight, scroll-spy, compare shortcut */
(function(){const m=$("#menu");if(!m)return;const gi=m.querySelector(".gi"),L=[...m.querySelectorAll("a")];
 const put=a=>{if(!gi)return;if(!a||!a.offsetWidth){gi.style.opacity="0";return}gi.style.opacity="1";gi.style.width=a.offsetWidth+"px";gi.style.transform=`translateX(${a.offsetLeft}px)`;L.forEach(x=>x.classList.toggle("cur",x===a))};
 let cur=L[0];const back=()=>put(cur);L.forEach(a=>{a.addEventListener("mouseenter",()=>put(a));a.addEventListener("focus",()=>put(a))});m.addEventListener("mouseleave",back);
 m.addEventListener("click",e=>{const a=e.target.closest("a");if(!a)return;const act=a.dataset.act;m.classList.remove("open");
});
 window.FI_MENU=()=>{cur=L.find(x=>pageOf(x.getAttribute("href").slice(1))===CURPG)||null;put(cur)};addEventListener("resize",()=>put(cur));addEventListener("load",()=>put(cur));setTimeout(()=>put(cur),400);setTimeout(()=>put(cur),2000)})();
{const at=()=>document.body.classList.toggle("attop",scrollY<220);at();addEventListener("scroll",at,{passive:true})}
/* day / night */
(function(){const b=$("#bTheme");if(!b)return;const d=document.documentElement,meta=document.querySelector('meta[name="theme-color"]');
 const sync=()=>{const l=d.classList.contains("light");b.setAttribute("aria-pressed",l);b.title=l?"حالت شب":"حالت روز";if(meta)meta.content=l?"#f6f1e8":"#04121b"};sync();
 const flip=()=>{const l=d.classList.toggle("light");try{localStorage.setItem("fi_theme",l?"light":"dark")}catch(e){}sync()};
 b.onclick=()=>{const toDay=!d.classList.contains("light");if(window.fiThemeSwap)fiThemeSwap(b,flip,toDay);else{d.classList.add("tswap");flip();setTimeout(()=>d.classList.remove("tswap"),600)}}})();
/* ---------- home: one card per page ---------- */
function hub(){const g=$("#hubG");if(!g)return;const n=P.filter(p=>!p.hide).length;
 const C=[["services","brief","#2cc4b6","خدمات ما","نُه خدمت، از انتخاب خانه تا سند، اقامت و پاسپورت.","ببینید"],
  ["projects","building","#d4a94f","پروژه‌ها",fa(n)+" پروژهٔ بررسی‌شده در استانبول، با عکس، قیمت و نقشه.","دیدن پروژه‌ها"],
  ["compare","scale","#2cc4b6","مقایسهٔ پروژه‌ها","تا چهار پروژه را کنار هم ببینید و راحت‌تر انتخاب کنید.","مقایسه کنید"],
  ["paths","passport","#c4182f","اقامت و پاسپورت","مسیرهای شهروندی و اقامت ترکیه و مراحل خرید، قدم‌به‌قدم.","مسیرها"],
  ["calc","calc","#d4a94f","ماشین‌حساب هزینه","پیش از خرید بدانید هزینهٔ کامل پاسپورت چقدر می‌شود.","حساب کنید"],
  ["assistant","chat","#c4182f","دستیار هوشمند","پاسخ فوری به سؤال‌های ملک و اقامت ترکیه، در هر ساعت.","بپرسید"],
  ["about","key","#2cc4b6","درباره ما","تیم فارسی‌زبان فرصت استانبول و دلیل اعتماد مشتری‌ها.","آشنایی با ما"],
  ["faq","bulb","#d4a94f","سؤال‌های پرتکرار","جواب کوتاه و دقیق سؤال‌هایی که بیشتر پرسیده می‌شود.","جواب‌ها"],
  ["reviews","star","#c4182f","نظرات مشتریان","تجربهٔ مشتری‌ها را بخوانید و با ستاره به ما امتیاز بدهید.","نظر بدهید"]];
 g.innerHTML=C.map(([k,i,c,t,d,go],x)=>`<a class="hubc rv" href="#${k}" style="--hc:${c};--i:${x}"><span class="hi">${ic3(i)}</span><b>${t}</b><small>${d}</small><span class="go">${go}</span></a>`).join("")}
/* ---------- services: three groups of three ---------- */
const SVG2=[["خرید ملک","#2cc4b6",[
  ["building","انتخاب پروژه و بازدید","پروژه‌های بررسی‌شده با قیمت مستقیم سازنده؛ بازدید حضوری با همراه فارسی‌زبان یا بازدید تصویری زنده از ایران.",[["دیدن پروژه‌ها","#projects"],["بازدید تصویری","wa:بازدید تصویری"]]],
  ["scale","بررسی حقوقی و قرارداد","پیش از هر پرداخت، سند، بدهی و مجوزهای ملک را وکیل دارای مجوز بررسی می‌کند و همهٔ بندهای قرارداد به فارسی توضیح داده می‌شود.",[["بپرسید","wa:بررسی حقوقی ملک"]]],
  ["deed","انتقال سند (تاپو)","ارزیابی رسمی، پرداخت قابل‌ردیابی و انتقال سند در ادارهٔ ثبت به نام شما، با حضور خودتان یا با وکالت.",[["مراحل خرید","#steps"]]]]],
 ["اقامت و پاسپورت","#c4182f",[
  ["passport","شهروندی با خرید ملک","پاسپورت ترکیه برای شما، همسر و فرزندان زیر ۱۸ سال با خرید ملک از ۴۰۰ هزار دلار؛ پرونده از اول تا تحویل پاسپورت.",[["هزینه را حساب کنید","#calc"],["مسیرها","#paths"]]],
  ["kimlik","اقامت ملکی و تمدید","کارت اقامت کوتاه‌مدت با خرید ملک از ۲۰۰ هزار دلار برای کل خانواده، و تمدید آن تا وقتی مالک هستید.",[["بپرسید","wa:اقامت ملکی"]]],
  ["bank","اقامت سرمایه‌گذاری","مسیر تازهٔ اقامت با سرمایه‌گذاری مالی بدون خرید ملک؛ شرایط روز را دقیق برایتان توضیح می‌دهیم.",[["بپرسید","wa:اقامت سرمایه‌گذاری"]]]]],
 ["کارهای اداری و بعد از خرید","#d4a94f",[
  ["receipt","شمارهٔ مالیاتی و حساب بانکی","گرفتن شمارهٔ مالیاتی در یک روز و افتتاح حساب بانکی برای انتقال قابل‌ردیابی پول، همراه شما.",[["بپرسید","wa:شمارهٔ مالیاتی و حساب بانکی"]]],
  ["key","مدیریت اجاره و قبوض","پیدا کردن مستأجر، قرارداد اجاره، بیمهٔ زلزله (DASK) و قبوض آب و برق و گاز، تا خیالتان از ایران راحت باشد.",[["بپرسید","wa:مدیریت اجاره"]]],
  ["pen","ترجمه، وکالت و فروش مجدد","ترجمهٔ رسمی مدارک، وکالت‌نامهٔ محضری و فروش دوبارهٔ ملک شما در زمان مناسب.",[["بپرسید","wa:ترجمه و وکالت"]]]]]];
function services(){const box=$("#svGroups");if(!box)return;let n=0;
 box.innerHTML=SVG2.map(([g,c,L])=>`<h3 class="svg-h rv" style="--hc:${c}">${g}</h3><div class="svgrid">${L.map(([i,t,d,acts])=>`<div class="svc2 rv" style="--hc:${c};--i:${n++}"><span class="hi">${ic3(i)}</span><h4>${t}</h4><p>${d}</p><div class="sva">${acts.map(([l,u])=>u.startsWith("wa:")?`<a href="${waLink("سلام، دربارهٔ «"+u.slice(3)+"» سؤال دارم.")}" target="_blank" rel="noopener">${l}</a>`:`<a href="${u}">${l}</a>`).join("")}</div></div>`).join("")}</div>`).join("");
 const w=$("#svWa");if(w)w.href=waLink("سلام، دربارهٔ خدمات فرصت استانبول سؤال دارم.");
 if(window.FI_RV)FI_RV()}
services();hub();guide();support();ptools();renderGrid();watch();story();admLink();profCheck();if(EMB==="edit"&&DB.isAdmin()&&DB.can("texts"))setTimeout(()=>{if(!LE)liveEdit()},400);
/* settings changed in the panel since the copy this page was drawn from: draw it again once, unless the visitor is already reading
   (then the next page view has it). The rates saved by the panel are taken over without a reload. Compared key by key: the database may return the rows in another order */
if(DB.cloud){(window.FI_KVP||DB.kvAll()).then(o=>{const last=((o.settings||{}).rates||{}).last;if(last)SET.rates.last=last;
  const see=v=>v&&v.rates?{...v,rates:{...v.rates,last:0}}:v;
  if([...new Set([...Object.keys(o),...Object.keys(KV)])].some(k=>JSON.stringify(see(o[k]))!==JSON.stringify(see(KV[k])))&&!(scrollY>120||ovl.classList.contains("on")||$("#ai").classList.contains("on"))){
   try{if(!sessionStorage.getItem("fi_kvr")){sessionStorage.setItem("fi_kvr","1");location.reload()}}catch(e){}}}).catch(()=>{});if(U&&DB.hasUserSess())DB.touch()}
pgRoute(true);if(location.hash.startsWith("#p/"))setTimeout(()=>route(),300);
/* used by the tutorial (js/learn-tour.js): open a page without adding to the history, set the calculator's example and put the visitor's own price back */
{let mine=null;window.FI_SITE={close:()=>{if(ovl.classList.contains("on"))close()},ai:on=>{if($("#ai").classList.contains("on")!==on)aiToggle(on)},
 go(id){history.replaceState(history.state,"",location.pathname+location.search+(id==="top"?"":"#"+id));pgRoute()},
 calc(o){if(o.restore){if(mine==null)return;const m=mine;mine=null;if(CV.price===400000&&m!==400000)CV.price=m;CV.tab="cost";calcTab("cost");return}
  if(o.price){if(mine==null)mine=CV.price;CV.price=o.price}if(CV.tab!==o.tab||o.price)calcTab(o.tab);
  if(o.grow&&!reduce&&!lite()){const c=$("#cP"),r=$("#cR"),t0=performance.now();(function f(t){const k=Math.min(1,(t-t0)/1100),v=Math.round((200000+200000*(1-Math.pow(1-k,3)))/1000)*1000;if(CV.price!==400000||!c.isConnected||document.activeElement===c)return;c.value=v.toLocaleString("en-US");r.value=v;if(k<1)requestAnimationFrame(f)})(t0)}}}}
/* after the page has loaded, so that its own downloads do not compete with the page */
if("serviceWorker" in navigator&&location.protocol==="https:"){const f=()=>navigator.serviceWorker.register("sw.js").catch(()=>{});document.readyState==="complete"?f():addEventListener("load",f)}
})();
/* floating assistant and WhatsApp buttons: they slide away while reading down the page and come back on scrolling up,
   at the top and at the very end of the page; small movements are ignored; not while the assistant is open */
(function(){const f=document.getElementById("fab");if(!f)return;let last=scrollY,acc=0,hid=false,raf=0;
 const set=h=>{if(h===hid)return;hid=h;f.classList.toggle("fhid",h)};
 addEventListener("scroll",()=>{if(raf)return;raf=requestAnimationFrame(()=>{raf=0;const y=scrollY,d=y-last;last=y;
  if(f.classList.contains("open")||document.body.classList.contains("lock")){set(false);acc=0;return}
  const end=y+innerHeight>=document.documentElement.scrollHeight-40;
  if(y<140||end){set(false);acc=0;return}
  if(d>0===acc>0)acc+=d;else acc=d;
  if(acc>48)set(true);else if(acc<-36)set(false)})},{passive:true})})();
