/* Forsat Istanbul admin panel */
(function(){
"use strict";
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const FD="۰۱۲۳۴۵۶۷۸۹",fa=x=>String(x).replace(/\d/g,d=>FD[d]);
const en=x=>String(x||"").replace(/[۰-۹]/g,d=>FD.indexOf(d));
const DB=window.FIDB,SEC=window.FISEC;
const dt=t=>{try{return new Intl.DateTimeFormat("fa-IR",{dateStyle:"medium",timeStyle:"short"}).format(new Date(t))}catch(e){return t}};
let tT=0;function toast(m){const t=$("#toast");t.textContent=m;t.classList.add("on");clearTimeout(tT);tT=setTimeout(()=>t.classList.remove("on"),3000)}
const ovl=$("#ovl"),box=$("#box");
function open(h,cls=""){box.className="box "+cls;box.innerHTML='<button class="x" type="button">✕</button><div class="in">'+h+"</div>";ovl.classList.add("on");box.querySelector(".x").onclick=close;return box}
function close(){ovl.classList.remove("on")}
ovl.addEventListener("click",e=>{if(e.target===ovl)close()});
const parse=t=>{try{return JSON.parse(t)}catch(e){return {msg:t}}};
const waNum=p=>String(en(p||"")).replace(/\D/g,"").replace(/^00/,"").replace(/^0(9\d{9})$/,"98$1");
const SRC={request:"درخواست مشاوره",call:"رزرو تماس",ticket:"تیکت پشتیبانی",guide:"دریافت راهنما",wa:"کلیک واتساپ",ai:"سؤال از دستیار"};
const REAL=l=>l.src==="request"||l.src==="call"||l.src==="ticket";
const PATH={cz:"پاسپورت",rp:"اقامت ملکی",inv:"سرمایه‌گذاری",live:"زندگی","?":"نامشخص"};
const ST={new:"جدید",wip:"در حال پیگیری",done:"انجام شد"};

/* ---------- login ---------- */
function start(){
 if(!DB.cloud){$("#pre").hidden=false;show();return}
 if(SEC.adminOn()){try{if(sessionStorage.getItem("fi_welcome")){sessionStorage.removeItem("fi_welcome");JUST=true}}catch(e){}show();return}
 $("#login").hidden=false;
 $("#lgF").onsubmit=async e=>{e.preventDefault();const E=$("#lgE");E.textContent="در حال ورود…";
  const r=await DB.adminLogin($("#lgU").value.trim(),$("#lgP").value);
  if(r.ok){$("#login").hidden=true;JUST=true;show();return}
  E.textContent=r.err==="blocked"?"به دلیل تلاش‌های ناموفق، ورود موقتاً بسته است.":r.err==="notadmin"?"این حساب مدیر نیست.":r.err==="rate"?"تلاش زیاد؛ کمی بعد امتحان کنید.":r.err==="bad"?"نام کاربری یا رمز درست نیست."+(r.left!=null?" ("+fa(r.left)+" تلاش دیگر)":""):"خطا در اتصال: "+(r.msg||"")}}
setInterval(()=>{if(DB.cloud&&!$("#app").hidden&&!SEC.adminOn()){toast("به دلیل ۳۰ دقیقه بی‌کاری از پنل خارج شدید.");setTimeout(()=>location.reload(),1500)}},30000);

/* ---------- data ---------- */
let KV={},P=[],LEADS=[],USERS=[],REVS=[],VIS=[];
async function load(){
 try{KV=await DB.kvAll()}catch(e){KV=DB.kvCache()}
 P=Array.isArray(KV.projects)&&KV.projects.length?JSON.parse(JSON.stringify(KV.projects)):JSON.parse(JSON.stringify(window.TRD||[]));
 const g=async(t,o)=>{try{return (await DB.list(t,o))||[]}catch(e){console.warn(t,e);return []}};
 [LEADS,USERS,REVS,VIS]=await Promise.all([DB.can("leads")?g("leads",{limit:2000}):[],DB.can("users")?g("profiles",{order:"created_at.desc",limit:2000}):[],DB.can("reviews")?g("reviews",{limit:500}):[],g("visits",{limit:5000,since:new Date(Date.now()-30*864e5).toISOString()})])}

/* ---------- shell ---------- */
const TABS=[["dash","📊 داشبورد",null],["leads","📥 درخواست‌ها","leads"],["users","👥 کاربران","users"],["proj","🏢 پروژه‌ها","projects"],["revs","⭐ نظرها","reviews"],["kb","✦ دستیار","settings"],["set","⚙️ تنظیمات","settings"],["adm","🔐 مدیران","owner"]];
let TAB="dash",JUST=false;
function meName(){if(!DB.cloud)return "مدیر عزیز";if(DB.isOwner())return "مدیر اصلی";const m=DB.adminEmail()||"";return m.endsWith("@"+((window.FI_CFG||{}).domain||"~"))?m.split("@")[0]:"مدیر عزیز"}
function hello(){const h=new Date().getHours();return h<5?"شب بخیر":h<12?"صبح بخیر":h<17?"ظهر بخیر":h<20?"عصر بخیر":"شب بخیر"}
function welcome(){const newL=LEADS.filter(l=>l.st==="new"&&REAL(l)).length,pend=REVS.filter(r=>!r.approved).length;
 const w=document.createElement("div");w.className="wel";w.setAttribute("role","dialog");w.setAttribute("aria-label","خوش آمدید");
 w.innerHTML=`<div class="wc"><img src="img/logo192.webp" alt="" width="84" height="84"><p class="wh">${hello()}</p><h2>${esc(meName())}، خوش آمدید 👋</h2><p class="ws">به پنل مدیریت <b>فرصت استانبول</b> وارد شدید.<br>${DB.isOwner()?"شما به همهٔ بخش‌ها دسترسی کامل دارید.":"دسترسی شما برای مدیریت سایت فعال است."}</p><div class="wk"><div><b>${fa(newL)}</b><span>درخواست جدید</span></div><div><b>${fa(pend)}</b><span>نظر در انتظار تأیید</span></div><div><b>${fa(P.length)}</b><span>پروژهٔ فعال</span></div></div><button class="btn b-gold" type="button">ورود به پنل</button></div>`;
 document.body.appendChild(w);requestAnimationFrame(()=>w.classList.add("on"));const bye=()=>{w.classList.remove("on");setTimeout(()=>w.remove(),500)};w.querySelector("button").onclick=bye;w.onclick=e=>{if(e.target===w)bye()};setTimeout(bye,9000)}
async function show(){$("#app").hidden=false;$("#who").textContent=DB.cloud?DB.adminEmail():"پیش‌نمایش";
 $("#out").onclick=async()=>{await DB.adminLogout();location.reload()};
 $("#view").innerHTML='<p class="mut" style="padding:40px;text-align:center">در حال بارگذاری اطلاعات…</p>';await load();nav();render();if(JUST){JUST=false;welcome()}}
function nav(){const newL=LEADS.filter(l=>l.st==="new"&&l.src!=="ai"&&l.src!=="wa").length,pend=REVS.filter(r=>!r.approved).length;
 $("#tabs").innerHTML=TABS.filter(t=>!t[2]||(t[2]==="owner"?DB.isOwner():DB.can(t[2]))).map(t=>`<button type="button" data-t="${t[0]}" class="${TAB===t[0]?"on":""}">${t[1]}${t[0]==="leads"&&newL?`<span class="n">${fa(newL)}</span>`:""}${t[0]==="revs"&&pend?`<span class="n">${fa(pend)}</span>`:""}</button>`).join("");
 $$("#tabs button").forEach(b=>b.onclick=()=>{TAB=b.dataset.t;nav();render();scrollTo(0,0)})}
function render(){const v=$("#view");({dash,leads,users,proj,revs,kb,set:settings,adm})[TAB](v)}

/* ---------- dashboard ---------- */
function dash(v){const day=864e5,now=Date.now(),inN=(a,d,f="t")=>a.filter(x=>now-new Date(x[f]).getTime()<d*day).length;
 const real=LEADS.filter(REAL);
 const days=[...Array(14)].map((_,i)=>{const d=new Date(now-(13-i)*day);const k=d.toISOString().slice(0,10);return {k,n:VIS.filter(x=>String(x.t).slice(0,10)===k).length,l:new Intl.DateTimeFormat("fa-IR",{day:"numeric"}).format(d)}});
 const mx=Math.max(1,...days.map(d=>d.n));
 const refs={};VIS.forEach(x=>{const r=x.ref||"مستقیم";refs[r]=(refs[r]||0)+1});
 const qs=LEADS.filter(l=>l.src==="ai").slice(0,12).map(l=>parse(l.text).q).filter(Boolean);
 const clicks={};LEADS.filter(l=>l.src==="wa").forEach(l=>{const m=(parse(l.text).msg||"").match(/TR-\d{3}/);if(m)clicks[m[0]]=(clicks[m[0]]||0)+1});
 v.innerHTML=`<p class="greet">${hello()}، <b>${esc(meName())}</b>! خوش آمدید 🌙</p><div class="vh"><h1>داشبورد</h1><button class="btn b-ghost b-sm" id="rl" type="button">↻ به‌روزرسانی</button></div>
 <div class="kpis"><div class="kpi"><b>${fa(inN(VIS,1))}</b><span>بازدید امروز</span></div><div class="kpi"><b>${fa(inN(VIS,7))}</b><span>بازدید ۷ روز</span></div><div class="kpi"><b>${fa(real.filter(l=>l.st==="new").length)}</b><span>درخواست جدید</span></div><div class="kpi"><b>${fa(inN(real,7))}</b><span>درخواست در ۷ روز</span></div><div class="kpi"><b>${fa(USERS.length)}</b><span>کاربر ثبت‌نام‌شده</span></div><div class="kpi"><b>${fa(inN(LEADS.filter(l=>l.src==="wa"),7))}</b><span>کلیک واتساپ ۷ روز</span></div></div>
 <div class="cols2"><div class="panel"><h3>بازدید ۱۴ روز اخیر</h3><div class="bars2" style="margin-bottom:20px">${days.map(d=>`<div style="height:${d.n/mx*100}%"><b>${d.n?fa(d.n):""}</b><span>${d.l}</span></div>`).join("")}</div></div>
 <div class="panel"><h3>از کجا آمده‌اند؟ (۳۰ روز)</h3>${Object.entries(refs).sort((a,b)=>b[1]-a[1]).slice(0,8).map(([k,n])=>`<div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid rgba(255,255,255,.06)"><span class="ltr">${esc(k)}</span><b>${fa(n)}</b></div>`).join("")||'<p class="mut">هنوز داده‌ای نیست.</p>'}</div>
 <div class="panel"><h3>آخرین سؤال‌ها از دستیار</h3>${qs.map(q=>`<p class="sm" style="padding:5px 0;border-bottom:1px solid rgba(255,255,255,.06)">${esc(q)}</p>`).join("")||'<p class="mut">هنوز سؤالی پرسیده نشده.</p>'}<p class="sm mut" style="margin-top:8px">سؤال‌هایی که دستیار جواب نداشت را در بخش «دستیار» اضافه کنید.</p></div>
 <div class="panel"><h3>درخواست‌ها بر اساس نوع (۳۰ روز)</h3>${srcBars()}</div>
 <div class="panel"><h3>🆕 تازه‌های سایت</h3><div id="vNew"><p class="mut sm">در حال خواندن…</p></div></div>
 <div class="panel"><h3>پروژه‌هایی که بیشتر دربارهٔ‌شان پیام داده‌اند</h3>${Object.entries(clicks).sort((a,b)=>b[1]-a[1]).map(([k,n])=>`<div style="display:flex;justify-content:space-between;padding:6px 0"><span>${k}</span><b>${fa(n)}</b></div>`).join("")||'<p class="mut">هنوز داده‌ای نیست.</p>'}</div></div>`;
 $("#rl").onclick=async()=>{await load();nav();render();toast("به‌روز شد.")};
 fetch("data/version.json?t="+Date.now(),{cache:"no-store"}).then(r=>r.json()).then(j=>{const e=$("#vNew");if(!e)return;e.innerHTML=(j.log||[]).slice(0,4).map(x=>`<div style="padding:6px 0;border-bottom:1px solid rgba(255,255,255,.06)"><span class="mut sm">${dt(x.t).split("،")[0]}</span><ul style="margin:4px 0 0;padding-inline-start:18px">${(x.fa||[]).map(t=>`<li class="sm">${esc(t)}</li>`).join("")}</ul></div>`).join("")||'<p class="mut sm">چیزی ثبت نشده.</p>'}).catch(()=>{const e=$("#vNew");if(e)e.innerHTML='<p class="mut sm">خوانده نشد.</p>'})}
function srcBars(){const now=Date.now(),c={};LEADS.filter(l=>now-new Date(l.t).getTime()<30*864e5).forEach(l=>c[l.src]=(c[l.src]||0)+1);const e=Object.entries(c).sort((a,b)=>b[1]-a[1]);const mx=Math.max(1,...e.map(x=>x[1]));
 return e.map(([k,n])=>`<div style="margin:7px 0"><div style="display:flex;justify-content:space-between" class="sm"><span>${SRC[k]||esc(k)}</span><b>${fa(n)}</b></div><div style="height:7px;border-radius:6px;background:rgba(255,255,255,.07)"><i style="display:block;height:100%;width:${n/mx*100}%;border-radius:6px;background:linear-gradient(90deg,#2cc4b6,#7fe7dc)"></i></div></div>`).join("")||'<p class="mut">هنوز داده‌ای نیست.</p>'}

/* ---------- requests ---------- */
let LF={src:"real",st:"",q:""};
function leads(v){let a=LEADS.slice();
 if(LF.src==="real")a=a.filter(REAL);else if(LF.src)a=a.filter(l=>l.src===LF.src);
 if(LF.st)a=a.filter(l=>(l.st||"new")===LF.st);
 if(LF.q){const q=LF.q.toLowerCase();a=a.filter(l=>String(l.text).toLowerCase().includes(q))}
 v.innerHTML=`<div class="vh"><h1>درخواست‌ها</h1><div class="row-act"><button type="button" id="csv">⬇ خروجی اکسل (CSV)</button></div></div>
 <div class="tools" style="margin-bottom:14px">${[["real","درخواست، تماس و تیکت"],["request","فقط مشاوره"],["call","فقط رزرو تماس"],["ticket","تیکت‌ها"],["guide","دریافت راهنما"],["wa","کلیک واتساپ"],["ai","سؤال‌های دستیار"],["","همه"]].map(x=>`<button class="chip${LF.src===x[0]?" on":""}" data-s="${x[0]}" type="button">${x[1]}</button>`).join("")}
 <select class="sel" id="lst"><option value="">همهٔ وضعیت‌ها</option>${Object.entries(ST).map(([k,t])=>`<option value="${k}"${LF.st===k?" selected":""}>${t}</option>`).join("")}</select><input class="srch" id="lq" placeholder="جستجو: نام، شماره، کد پروژه…" value="${esc(LF.q)}"></div>
 <div style="overflow-x:auto"><table class="tbl"><tr><th>زمان</th><th>نوع</th><th>مشتری</th><th>جزئیات</th><th>وضعیت</th><th></th></tr>
 ${a.slice(0,400).map(l=>{const o=parse(l.text),ph=o.phone||"";const det=l.src==="request"?[PATH[o.path]||o.path,o.bud&&"بودجه: "+o.bud,o.proj,o.msg].filter(Boolean).map(esc).join("<br>"):l.src==="call"?[o.day&&dt(o.day).split("،")[0],o.slot&&"ساعت "+o.slot,{call:"تلفن",wa:"واتساپ",video:"تماس تصویری"}[o.ch],o.proj].filter(Boolean).map(esc).join(" · "):l.src==="ticket"?[o.tid&&"#"+o.tid,o.sub,o.msg].filter(Boolean).map(esc).join("<br>"):l.src==="guide"?"راهنمای رایگان را دریافت کرد":esc(o.q||o.msg||"");
  return `<tr class="${(l.st||"new")==="new"?"new":""}" data-id="${l.id}"><td class="sm">${dt(l.t)}</td><td><span class="pill ${l.src}">${SRC[l.src]||esc(l.src)}</span></td><td>${esc(o.name||"")}${o.un?` <span class="mut sm ltr">@${esc(o.un)}</span>`:""}<br><span class="ltr sm">${esc(ph)}</span></td><td class="sm">${det}${l.reply?`<br><span class="gold">پاسخ: ${esc(l.reply)}</span>`:""}</td>
  <td><select class="sel lst" style="padding:5px 8px">${Object.entries(ST).map(([k,t])=>`<option value="${k}"${(l.st||"new")===k?" selected":""}>${t}</option>`).join("")}</select></td>
  <td><div class="row-act">${ph?`<a href="https://wa.me/${waNum(ph)}?text=${encodeURIComponent("سلام"+(o.name?" "+o.name:"")+"، از فرصت استانبول پیام می‌دهم.")}" target="_blank" rel="noopener">واتساپ</a>`:""}<button type="button" class="rp">یادداشت/پاسخ</button><button type="button" class="d">حذف</button></div></td></tr>`}).join("")||'<tr><td colspan="6" class="mut">موردی نیست.</td></tr>'}</table></div>`;
 $$("[data-s]",v).forEach(b=>b.onclick=()=>{LF.src=b.dataset.s;leads(v)});
 $("#lst").onchange=e=>{LF.st=e.target.value;leads(v)};
 let qT;$("#lq").oninput=e=>{clearTimeout(qT);qT=setTimeout(()=>{LF.q=e.target.value.trim();leads(v);const i=$("#lq");i.focus();i.setSelectionRange(i.value.length,i.value.length)},350)};
 const row=el=>LEADS.find(l=>String(l.id)===el.closest("tr").dataset.id);
 $$(".lst",v).forEach(s=>s.onchange=async()=>{const l=row(s);try{await DB.update("leads",l.id,{st:s.value});l.st=s.value;nav();toast("وضعیت ذخیره شد.")}catch(e){toast("ذخیره نشد: "+e.message)}});
 $$(".rp",v).forEach(b=>b.onclick=()=>{const l=row(b);const x=open(`<h3>یادداشت یا پاسخ</h3><p class="mut sm">این متن در «حساب من ← درخواست‌ها» به مشتری نشان داده می‌شود.</p><label class="fld"><textarea id="rpT" maxlength="500">${esc(l.reply||"")}</textarea></label><button class="btn b-gold" id="rpS" type="button">ذخیره</button>`);
  $("#rpS",x).onclick=async()=>{const r=$("#rpT").value.trim();try{await DB.update("leads",l.id,{reply:r,st:r?"done":l.st});l.reply=r;if(r)l.st="done";close();leads(v);nav()}catch(e){toast("ذخیره نشد: "+e.message)}}});
 $$(".d",v).forEach(b=>b.onclick=async()=>{if(!confirm("این مورد حذف شود؟"))return;const l=row(b);try{await DB.remove("leads",l.id);LEADS=LEADS.filter(x=>x!==l);leads(v);nav()}catch(e){toast("حذف نشد: "+e.message)}});
 $("#csv").onclick=()=>{const rows=[["time","type","name","username","phone","path","budget","project","day","slot","channel","message","status","reply"]];
  a.forEach(l=>{const o=parse(l.text);rows.push([l.t,l.src,o.name,o.un,o.phone,o.path,o.bud,o.proj,o.day,o.slot,o.ch,o.msg||o.q,l.st,l.reply])});
  const csv="\ufeff"+rows.map(r=>r.map(c=>'"'+String(c==null?"":c).replace(/"/g,'""')+'"').join(",")).join("\n");
  const u=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));const k=document.createElement("a");k.href=u;k.download="forsat-requests-"+new Date().toISOString().slice(0,10)+".csv";k.click();URL.revokeObjectURL(u)}}

/* ---------- users ---------- */
function users(v){v.innerHTML=`<div class="vh"><h1>کاربران <span class="mut sm">(${fa(USERS.length)})</span></h1><input class="srch" id="uq" placeholder="جستجو…"></div>
 <div style="overflow-x:auto"><table class="tbl" id="ut"></table></div>`;
 const draw=q=>{const a=USERS.filter(u=>!q||JSON.stringify(u).toLowerCase().includes(q));
  $("#ut").innerHTML=`<tr><th>نام</th><th>نام کاربری</th><th>واتساپ</th><th>جنسیت</th><th>بودجه</th><th>علاقه‌مندی‌ها</th><th>عضویت</th><th>آخرین بازدید</th><th></th></tr>`+a.map(u=>{const d=u.data||{},us=d.user||{};const ph=u.phone||us.phone||"";
   return `<tr data-id="${esc(u.id)}"><td>${esc(u.name||us.name||"")}</td><td class="ltr">${esc(u.username||"")}</td><td class="ltr">${esc(ph)}</td><td>${{m:"آقا",f:"خانم"}[u.gender||us.g]||"—"}</td><td>${us.bud?"$"+Number(us.bud).toLocaleString("en-US"):"—"}</td><td>${(d.fav||[]).map(esc).join("، ")||"—"}</td><td class="sm">${u.created_at?dt(u.created_at).split("،")[0]:""}</td><td class="sm">${u.last_seen?dt(u.last_seen):""}</td>
   <td><div class="row-act">${ph?`<a href="https://wa.me/${waNum(ph)}" target="_blank" rel="noopener">واتساپ</a>`:""}<button class="d" type="button">حذف</button></div></td></tr>`}).join("")||'<tr><td colspan="9" class="mut">هنوز کاربری ثبت‌نام نکرده.</td></tr>';
  $$("#ut .d").forEach(b=>b.onclick=async()=>{const id=b.closest("tr").dataset.id;if(!confirm("اطلاعات این کاربر حذف شود؟"))return;try{await (DB.deleteUser?DB.deleteUser(id):DB.remove("profiles",id));USERS=USERS.filter(u=>String(u.id)!==id);draw(q)}catch(e){toast("حذف نشد: "+e.message)}})};
 draw("");$("#uq").oninput=e=>draw(e.target.value.trim().toLowerCase())}

/* ---------- projects ---------- */
const REG={sisli:"شیشلی",maslak:"ماسلاک",besiktas:"بشیکتاش و اتیلر",europe:"سایر اروپایی",asia:"بخش آسیایی",other:"سایر"};
const imgSrc=f=>/^(https?:|data:)/.test(f)||f.includes("/")?f:"img/p/"+f;

/* ---------- Google Drive (same as the Greece panel: public API key + OAuth client id kept in settings; the admin signs in to Google in a popup, read-only) ---------- */
const GD_FOLDER="1I29Ne3iQOeiAVpcjj6QxBcc-liVxGbWb";
const GD=()=>{const g=(KV.settings||{}).gd||{};return {key:g.key||"",client:g.client||"",folder:g.folder||GD_FOLDER}};
const loadJS=u=>new Promise((ok,no)=>{if(document.querySelector(`script[src="${u}"]`)){ok();return}const s=document.createElement("script");s.src=u;s.onload=ok;s.onerror=()=>no(new Error("بارگذاری گوگل انجام نشد"));document.head.appendChild(s)});
let GTOK="",GTOKT=0;
async function gTok(){const g=GD();if(!g.key||!g.client)throw new Error("گوگل درایو هنوز وصل نیست: در «تنظیمات ← اتصال به Google Drive» دو کلید را وارد کنید.");
 await loadJS("https://apis.google.com/js/api.js");await loadJS("https://accounts.google.com/gsi/client");await new Promise(r=>gapi.load("picker",r));
 if(!GTOK||Date.now()-GTOKT>50*60e3){GTOK=await new Promise((res,rej)=>{const tc=google.accounts.oauth2.initTokenClient({client_id:g.client,scope:"https://www.googleapis.com/auth/drive.readonly",callback:r=>r.error?rej(new Error(r.error)):res(r.access_token),error_callback:e=>rej(new Error(e.type==="popup_closed"?"پنجرهٔ ورود گوگل بسته شد":"ورود گوگل انجام نشد ("+(e.type||"popup")+")"))});tc.requestAccessToken()});GTOKT=Date.now()}
 return GTOK}
const gApi=async path=>{const r=await fetch("https://www.googleapis.com/drive/v3/"+path,{headers:{Authorization:"Bearer "+await gTok()}});if(!r.ok)throw new Error("Drive HTTP "+r.status);return r};
const gList=async q=>{let out=[],tok="";do{const j=await (await gApi(`files?q=${encodeURIComponent(q+" and trashed=false")}&fields=nextPageToken,files(id,name,mimeType,modifiedTime)&pageSize=200&orderBy=name${tok?"&pageToken="+tok:""}`)).json();out=out.concat(j.files||[]);tok=j.nextPageToken||""}while(tok);return out};
async function gFile(id,name,type){const b=await (await gApi(`files/${encodeURIComponent(id)}?alt=media`)).blob();return new File([b],name||"drive.jpg",{type:b.type||type||"image/jpeg"})}
async function driveImgs(folderId,max=12){let L=await gList(`'${folderId}' in parents`);const ph=L.find(f=>f.mimeType==="application/vnd.google-apps.folder"&&/photo|عکس|image|foto/i.test(f.name));if(ph)L=await gList(`'${ph.id}' in parents`);
 const out=[];for(const f of L.filter(f=>/^image\//.test(f.mimeType)).slice(0,max)){try{toast("دریافت عکس "+fa(out.length+1)+"…");out.push(await DB.upload(await shrink(await gFile(f.id,f.name,f.mimeType)),"projects"))}catch(e){console.warn(e)}}return out}
/* project folders (TR-xxx) that are not on the site yet become hidden drafts with their photos; real names and addresses are never copied */
async function driveScan(v){let folders;toast("در حال بررسی پوشهٔ پروژه‌ها در Drive…");
 try{folders=await gList(`'${GD().folder}' in parents and mimeType='application/vnd.google-apps.folder'`)}catch(e){open(`<h3>📂 Google Drive</h3><p>${esc(e.message)}</p>`);return}
 const have=new Set(P.map(p=>p.code)),add=[],seen=[];
 for(const f of folders){const m=/TR-?\s*(\d{3})/i.exec(f.name||"");if(!m)continue;const c="TR-"+m[1];seen.push(c);if(have.has(c))continue;
  toast("دریافت عکس‌های "+c+"…");let img=[];try{img=await driveImgs(f.id)}catch(e){}
  P.push({code:c,fa:"پروژهٔ جدید "+c,area:"",reg:"sisli",stage:"build",del:"",min:0,max:0,gv:{t:"verify",l:"شرایط شهروندی در حال بررسی",x:"",s:"ارزش کارشناسی رسمی ملک باید حداقل ۴۰۰ هزار دلار باشد و ملک ۳ سال فروخته نشود.",m:400000},facts:[],desc:[["🏡",""]],u:[],img,hide:true});have.add(c);add.push(c)}
 if(add.length){try{await saveP()}catch(e){toast("ذخیره نشد: "+e.message)}}
 proj(v);open(`<h3>📂 نتیجهٔ بررسی Google Drive</h3><p>${add.length?`<b>${fa(add.length)}</b> پروژهٔ جدید اضافه شد: <b class="ltr">${esc(add.join("، "))}</b><br>این پروژه‌ها فعلاً <b>پنهان</b> هستند. روی هرکدام بزنید، محله، قیمت و توضیح را بنویسید، تیک «پنهان از سایت» را بردارید و «ذخیره و انتشار» را بزنید.`:"پروژهٔ جدیدی پیدا نشد. همهٔ پروژه‌های Drive از قبل روی سایت هستند."}</p><p class="mut sm">${fa(seen.length)} پوشهٔ پروژه بررسی شد. نام واقعی پروژه و سازنده روی سایت نمی‌آید؛ فقط کد.</p>`)}
async function drivePick(){await gTok();const g=GD();
 const docs=await new Promise(res=>{const vw=new google.picker.DocsView(google.picker.ViewId.DOCS_IMAGES).setIncludeFolders(true).setParent(g.folder).setMode(google.picker.DocsViewMode.GRID);
  new google.picker.PickerBuilder().addView(vw).enableFeature(google.picker.Feature.MULTISELECT_ENABLED).setOAuthToken(GTOK).setDeveloperKey(g.key).setAppId(g.client.split("-")[0]).setLocale("fa").setTitle("عکس‌های پروژه را انتخاب کنید")
   .setCallback(d=>{if(d.action===google.picker.Action.PICKED)res(d.docs||[]);else if(d.action===google.picker.Action.CANCEL)res([])}).build().setVisible(true)});
 const out=[];for(const d of docs){try{toast("دریافت "+(d.name||"عکس")+"…");out.push(await gFile(d.id,d.name,d.mimeType))}catch(e){toast("دریافت نشد: "+(d.name||""))}}return out}
async function saveP(){await DB.kvSet("projects",P);KV.projects=P}
/* project health: what each project still needs before it looks complete on the site */
const HR=[["price","big","قیمت ندارد","شروع قیمت را از سازنده بگیرید و در «شروع قیمت» بنویسید",p=>!p.min],
 ["photo","big","هیچ عکسی ندارد","عکس نما و داخل را از Google Drive یا گوشی اضافه کنید",p=>!(p.img||[]).length],
 ["photo1","small","کمتر از ۳ عکس دارد","دست‌کم ۳ عکس (نما، داخل، اطراف) بگذارید",p=>(p.img||[]).length>0&&(p.img||[]).length<3],
 ["units","small","هیچ واحدی ثبت نشده","فهرست واحدها (نوع، متراژ، قیمت، وضعیت) را وارد کنید",p=>!(p.u||[]).length],
 ["m2","small","متراژ واحدها نیامده","متراژ هر واحد را در جدول واحدها بنویسید",p=>(p.u||[]).length&&p.u.some(u=>!u[2])],
 ["uprice","small","قیمت تک‌تک واحدها نیامده","قیمت هر واحد را در جدول واحدها بنویسید",p=>(p.u||[]).length&&p.u.some(u=>!u[3])],
 ["avail","small","هیچ واحد «موجود» ثبت نشده","وضعیت واحدها را از سازنده بپرسید و موجودها را «موجود» کنید",p=>(p.u||[]).length&&!p.u.some(u=>u[4]==="av")],
 ["del","small","زمان تحویل مشخص نیست","تاریخ تحویل را از سازنده بپرسید",p=>!p.del&&p.stage!=="ready"],
 ["area","small","محله نوشته نشده","محلهٔ نمایشی را بنویسید (بدون نشانی دقیق)",p=>!p.area],
 ["desc","small","توضیح پروژه کوتاه است","دست‌کم ۲ بخش توضیح (موقعیت، امکانات) بنویسید",p=>(p.desc||[]).slice(1).filter(d=>d[1]).length<2],
 ["gv","small","شرایط شهروندی در حال بررسی","شرایط شهروندی را با سازنده و وکیل تأیید کنید",p=>!p.gv||p.gv.t==="verify"],
 ["map","small","روی نقشه نیست","موقعیت تقریبی (عرض, طول) را بنویسید",p=>!p.ll]];
function health(p){const f=HR.filter(r=>{try{return !!r[4](p)}catch(e){return false}});return {lv:f.some(r=>r[1]==="big")?"bad":f.length?"mid":"ok",f}}
const HL={bad:"⛔ مشکل‌دار",mid:"⚠ کم‌اطلاعات",ok:"✓ کامل"};let HF="";
function proj(v){const H=P.map(health),cnt=k=>H.filter(h=>h.lv===k).length;
 v.innerHTML=`<div class="vh"><h1>پروژه‌ها</h1><div class="row-act"><button type="button" id="pn">+ پروژهٔ جدید</button><button type="button" id="pd">📂 پروژه‌های جدید از Google Drive</button><button type="button" id="ph">🎞 اسلایدهای صفحهٔ اول</button>${KV.projects?'<button type="button" id="pr">بازگشت به نسخهٔ اولیه</button>':""}</div></div>
 <p class="mut sm" style="margin-bottom:14px">روی هر پروژه بزنید تا ویرایش کنید. نام سازنده، نشانی دقیق و شمارهٔ تلفن را در متن‌ها ننویسید؛ فقط کد و محله.</p>
 <div class="tools" style="margin-bottom:14px">${[["","همه",P.length],["bad",HL.bad,cnt("bad")],["mid",HL.mid,cnt("mid")],["ok",HL.ok,cnt("ok")],["hid","پنهان",P.filter(p=>p.hide).length]].map(x=>`<button class="chip${HF===x[0]?" on":""}" data-h="${x[0]}" type="button">${x[1]} (${fa(x[2])})</button>`).join("")}</div>
 <div class="plist">${P.map((p,i)=>[p,i]).filter(([p,i])=>!HF||(HF==="hid"?p.hide:H[i].lv===HF)).map(([p,i])=>`<div class="pi${p.hide?" hid":""}" data-i="${i}"><span class="hb ${H[i].lv}" title="${esc(H[i].f.map(r=>r[2]).join("، "))}">${HL[H[i].lv]}${H[i].f.length?" ("+fa(H[i].f.length)+")":""}</span>${(p.img||[])[0]?`<img src="${esc(imgSrc(p.img[0]))}" alt="" loading="lazy">`:""}<div><b class="gold">${esc(p.code)}</b>${p.hide?" · پنهان":""}<br>${esc(p.fa)}<br><span class="mut sm">${esc(p.area)} · ${p.min?"$"+Number(p.min).toLocaleString("en-US"):"استعلام"}</span></div></div>`).join("")}</div>`;
 $$(".pi",v).forEach(x=>x.onclick=()=>pedit(+x.dataset.i));$$("[data-h]",v).forEach(b=>b.onclick=()=>{HF=b.dataset.h;proj(v)});
 $("#pd").onclick=()=>driveScan(v);
 $("#pn").onclick=()=>{const n=Math.max(0,...P.map(p=>+String(p.code).replace(/\D/g,"")||0))+1;P.push({code:"TR-"+String(n).padStart(3,"0"),fa:"پروژهٔ جدید",area:"",reg:"sisli",stage:"build",del:"",min:0,max:0,gv:{t:"verify",l:"شرایط شهروندی در حال بررسی",x:"",s:"ارزش کارشناسی رسمی ملک باید حداقل ۴۰۰ هزار دلار باشد و ملک ۳ سال فروخته نشود.",m:400000},facts:[],desc:[["🏡",""]],u:[],img:[],hide:true});pedit(P.length-1)};
 const pr=$("#pr");if(pr)pr.onclick=async()=>{if(!confirm("همهٔ ویرایش‌های پروژه‌ها پاک شود و نسخهٔ اولیه برگردد؟"))return;await DB.kvSet("projects",null);KV.projects=null;P=JSON.parse(JSON.stringify(window.TRD));proj(v);toast("نسخهٔ اولیه برگشت.")};
 $("#ph").onclick=()=>heroEd()}
const lines=a=>(a||[]).map(x=>x.join(" | ")).join("\n");
const unlines=s=>s.split("\n").map(l=>l.split("|").map(x=>x.trim())).filter(x=>x[0]||x[1]).map(x=>[x[0],x.slice(1).join(" | ")]);
function pedit(i){const p=P[i],hh=health(p);const b=open(`<h3>ویرایش ${esc(p.code)} <span class="hb ${hh.lv}">${HL[hh.lv]}</span></h3>${hh.f.length?`<div class="hbox"><b>این پروژه هنوز این‌ها را لازم دارد:</b><ul>${hh.f.map(r=>`<li><span class="${r[1]==="big"?"bad":""}">${r[2]}</span><small>${r[3]}</small></li>`).join("")}</ul></div>`:""}<div class="ed" style="margin-top:14px">
 <label class="fld"><span>کد</span><input id="eC" class="ltr" value="${esc(p.code)}"></label>
 <label class="fld"><span>عنوان (بدون نام سازنده)</span><input id="eF" value="${esc(p.fa)}"></label>
 <label class="fld"><span>محله (نمایشی)</span><input id="eA" value="${esc(p.area)}"></label>
 <label class="fld"><span>منطقه برای فیلتر</span><select id="eR">${Object.entries(REG).map(([k,t])=>`<option value="${k}"${p.reg===k?" selected":""}>${t}</option>`).join("")}</select></label>
 <label class="fld"><span>وضعیت</span><select id="eS"><option value="build"${p.stage==="build"?" selected":""}>در حال ساخت</option><option value="ready"${p.stage==="ready"?" selected":""}>آمادهٔ تحویل</option></select></label>
 <label class="fld"><span>زمان تحویل</span><input id="eD" value="${esc(p.del||"")}"></label>
 <label class="fld"><span>شروع قیمت (دلار، ۰ = استعلام)</span><input id="eMin" class="ltr" value="${p.min||0}"></label>
 <label class="fld"><span>بیشترین قیمت (دلار)</span><input id="eMax" class="ltr" value="${p.max||0}"></label>
 <label class="fld"><span>اقساط: درصد پیش‌پرداخت (خالی = نقدی)</span><input id="eDp" class="ltr" value="${p.plan?p.plan.dp:""}"></label>
 <label class="fld"><span>اقساط: تعداد قسط</span><input id="eN" class="ltr" value="${p.plan?p.plan.n:""}"></label>
 <label class="fld full"><span>پیشنهاد ویژه (اختیاری)</span><input id="eO" value="${esc(p.offer||"")}"></label>
 <label class="fld"><span>موقعیت روی نقشه (عرض, طول)</span><input id="eL" class="ltr" value="${p.ll?p.ll.join(", "):""}" placeholder="41.067, 28.996"></label>
 <label class="fld"><span>شهروندی</span><select id="eG"><option value="ok"${p.gv&&p.gv.t==="ok"?" selected":""}>مناسب شهروندی</option><option value="claim"${p.gv&&p.gv.t==="claim"?" selected":""}>طبق اعلام فروشنده</option><option value="verify"${!p.gv||p.gv.t==="verify"?" selected":""}>در حال بررسی</option></select></label>
 <label class="fld full"><span>برچسب شهروندی</span><input id="eGl" value="${esc(p.gv?p.gv.l:"")}"></label>
 <label class="fld full"><span>توضیح شهروندی</span><textarea id="eGx">${esc(p.gv?p.gv.x:"")}</textarea></label>
 <label class="fld full"><span>ویژگی‌های کلیدی (هر خط: عنوان | مقدار)</span><textarea id="eFa">${esc(lines(p.facts))}</textarea></label>
 <label class="fld full"><span>بخش‌های توضیح (هر خط: عنوان | متن). خط اول عنوان کلی است.</span><textarea id="eDe" style="min-height:200px">${esc(lines(p.desc))}</textarea></label>
 <div class="fld full"><span>واحدها</span><div style="overflow-x:auto"><table class="tbl utbl" id="eU"></table></div><button class="chip" id="eUa" type="button" style="margin-top:8px">+ واحد</button></div>
 <div class="fld full"><span>عکس‌ها (اولی عکس کارت است)</span><div class="imgs" id="eI"></div><label class="chip" style="display:inline-block;margin-top:8px;cursor:pointer">+ افزودن عکس<input type="file" id="eIf" accept="image/*" multiple hidden></label> <button class="chip" id="eGd" type="button" style="margin-top:8px">📁 از Google Drive</button></div>
 <label class="full" style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="eH" ${p.hide?"checked":""}> پنهان از سایت</label>
 </div><p class="err" id="eE"></p><div class="row-act" style="margin-top:12px"><button class="btn b-gold" id="eSv" type="button">ذخیره و انتشار</button><button class="btn b-ghost" id="eDel" type="button" style="color:#ff9d93">حذف پروژه</button></div>`,"wide");
 let U=JSON.parse(JSON.stringify(p.u||[])),I=(p.img||[]).slice();
 const du=()=>{$("#eU",b).innerHTML=`<tr><th>نوع</th><th>خواب</th><th>متراژ</th><th>قیمت $</th><th>وضعیت</th><th>طبقه</th><th></th></tr>`+U.map((u,k)=>`<tr data-k="${k}"><td><input value="${esc(u[0])}"></td><td><input class="ltr" value="${u[1]==null?"":u[1]}"></td><td><input class="ltr" value="${u[2]==null?"":u[2]}"></td><td><input class="ltr" value="${u[3]||""}"></td><td><select><option value="av"${u[4]==="av"?" selected":""}>موجود</option><option value="rs"${u[4]==="rs"?" selected":""}>رزرو</option><option value="ng"${u[4]==="ng"?" selected":""}>فروخته شد</option></select></td><td><input value="${esc(u[5]||"")}"></td><td><button type="button" class="chip ux">✕</button></td></tr>`).join("");
  $$(".ux",b).forEach(x=>x.onclick=()=>{rdU();U.splice(+x.closest("tr").dataset.k,1);du()})};
 const rdU=()=>{U=$$("#eU tr[data-k]",b).map(tr=>{const f=$$("input,select",tr).map(x=>x.value.trim());return [f[0]||"آپارتمان",f[1]===""?null:+en(f[1]),f[2]===""?null:+en(f[2]),+en(f[3])||0,f[4],f[5]||"—"]})};
 du();$("#eUa",b).onclick=()=>{rdU();U.push(["آپارتمان",1,null,0,"av","—"]);du()};
 const di=()=>{$("#eI",b).innerHTML=I.map((f,k)=>`<figure data-k="${k}"><img src="${esc(imgSrc(f))}" alt=""><div><button type="button" class="il">→</button><button type="button" class="ix">✕</button><button type="button" class="ir">←</button></div></figure>`).join("");
  $$(".ix",b).forEach(x=>x.onclick=()=>{I.splice(+x.closest("figure").dataset.k,1);di()});
  $$(".il,.ir",b).forEach(x=>x.onclick=()=>{const k=+x.closest("figure").dataset.k,j=k+(x.classList.contains("il")?-1:1);if(j<0||j>=I.length)return;[I[k],I[j]]=[I[j],I[k]];di()})};
 di();
 $("#eIf",b).onchange=async e=>{for(const f of e.target.files){if(f.size>8e6){toast("عکس "+f.name+" بیشتر از ۸ مگابایت است.");continue}try{toast("در حال بارگذاری "+f.name+"…");I.push(await DB.upload(await shrink(f),"projects"));di()}catch(er){toast("بارگذاری نشد: "+er.message)}}e.target.value=""};
 $("#eGd",b).onclick=async()=>{let fs=[];try{fs=await drivePick()}catch(e){toast(e.message);return}for(const f of fs){try{I.push(await DB.upload(await shrink(f),"projects"));di()}catch(er){toast("بارگذاری نشد: "+er.message)}}if(fs.length)toast(fa(fs.length)+" عکس از Drive اضافه شد؛ «ذخیره و انتشار» را بزنید.")};
 $("#eSv",b).onclick=async()=>{rdU();const g=id=>$(id,b).value.trim(),num=id=>+en(g(id)).replace(/[^\d.]/g,"")||0;
  const code=g("#eC").toUpperCase();if(!/^[A-Z]{2}-\d{3}$/.test(code)){$("#eE").textContent="کد باید مثل TR-005 باشد.";return}
  if(P.some((x,k)=>k!==i&&x.code===code)){$("#eE").textContent="این کد تکراری است.";return}
  const ll=g("#eL").split(",").map(x=>+en(x.trim())).filter(x=>x);const dp=num("#eDp"),n=num("#eN");const gt=g("#eG");
  const np={...p,code,fa:g("#eF"),area:g("#eA"),reg:g("#eR"),stage:g("#eS"),del:g("#eD"),min:num("#eMin"),max:num("#eMax")||num("#eMin"),plan:dp&&n?{dp,n}:null,offer:g("#eO"),ll:ll.length===2?ll:null,
   gv:{...(p.gv||{}),t:gt,l:g("#eGl"),x:g("#eGx"),m:400000},facts:unlines(g("#eFa")),desc:unlines(g("#eDe")),u:U,img:I,hide:$("#eH",b).checked};
  np.beds=[...new Set(U.map(u=>u[1]).filter(x=>x!=null))];np.nAv=U.filter(u=>u[4]==="av").length;
  if(!np.plan)delete np.plan;if(!np.offer)delete np.offer;if(!np.ll)delete np.ll;
  P[i]=np;try{await saveP();close();proj($("#view"));toast("ذخیره شد و روی سایت منتشر شد.")}catch(e){$("#eE").textContent="ذخیره نشد: "+e.message}};
 $("#eDel",b).onclick=async()=>{if(!confirm("پروژهٔ "+p.code+" کامل حذف شود؟ (برای پنهان کردن موقت، تیک «پنهان» را بزنید)"))return;P.splice(i,1);try{await saveP();close();proj($("#view"))}catch(e){toast("حذف نشد: "+e.message)}}}
/* make big photos smaller before upload (max 1920px, jpeg) */
function shrink(f){return new Promise(ok=>{if(!/^image\/(jpeg|png|webp)/.test(f.type)){ok(f);return}const i=new Image();i.onload=()=>{const s=Math.min(1,1920/Math.max(i.width,i.height));if(s===1&&f.size<1.5e6){ok(f);return}
 const c=document.createElement("canvas");c.width=Math.round(i.width*s);c.height=Math.round(i.height*s);c.getContext("2d").drawImage(i,0,0,c.width,c.height);c.toBlob(b=>ok(new File([b],f.name.replace(/\.\w+$/,"")+".jpg",{type:"image/jpeg"})),"image/jpeg",.85)};i.onerror=()=>ok(f);i.src=URL.createObjectURL(f)})}
function heroEd(){const S=KV.settings||{};let H=(S.hero&&S.hero.length?S.hero:window.TRD_HERO||[]).slice();
 const b=open(`<h3>اسلایدهای صفحهٔ اول</h3><p class="mut sm">هر اسلاید یک پروژه و یک عکس است. عکس‌های افقی و باکیفیت بهتر جواب می‌دهند.</p><div id="hL" style="margin:14px 0"></div><button class="chip" id="hA" type="button">+ اسلاید</button><p style="margin-top:14px"><button class="btn b-gold" id="hS" type="button">ذخیره</button></p>`,"wide");
 const opts=c=>{const p=P.find(x=>x.code===c);const base=(window.TRD_HERO||[]).filter(h=>h[0]===c).map(h=>h[1]);return [...base,...((p&&p.img)||[]).map(f=>/^(https?:|data:)/.test(f)||f.includes("/")?f:"img/p/"+f)]};
 const draw=()=>{$("#hL",b).innerHTML=H.map((h,k)=>`<div class="kbi" data-k="${k}" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><select class="sel hc">${P.map(p=>`<option${p.code===h[0]?" selected":""}>${p.code}</option>`).join("")}</select><select class="sel hi" style="max-width:320px">${opts(h[0]).map(f=>`<option value="${esc(f)}"${f===h[1]?" selected":""}>${esc(f.split("/").pop())}</option>`).join("")}</select><img src="${esc(h[1].includes("/")||/^(https?:|data:)/.test(h[1])?h[1]:"img/h/"+h[1])}" style="width:120px;height:68px;object-fit:cover;border-radius:8px" alt=""><button class="chip hx" type="button">✕</button></div>`).join("");
  $$(".hc",b).forEach(s=>s.onchange=()=>{const k=+s.closest(".kbi").dataset.k;H[k]=[s.value,opts(s.value)[0]||""];draw()});
  $$(".hi",b).forEach(s=>s.onchange=()=>{const k=+s.closest(".kbi").dataset.k;H[k][1]=s.value;draw()});
  $$(".hx",b).forEach(x=>x.onclick=()=>{H.splice(+x.closest(".kbi").dataset.k,1);draw()})};
 draw();$("#hA",b).onclick=()=>{const c=P[0].code;H.push([c,opts(c)[0]||""]);draw()};
 $("#hS",b).onclick=async()=>{const s={...(KV.settings||{}),hero:H.filter(h=>h[1])};try{await DB.kvSet("settings",s);KV.settings=s;close();toast("اسلایدها ذخیره شد.")}catch(e){toast("ذخیره نشد: "+e.message)}}}

/* ---------- reviews ---------- */
function revs(v){v.innerHTML=`<div class="vh"><h1>نظرها</h1></div><p class="mut sm" style="margin-bottom:12px">فقط نظرهای واقعی مشتری‌ها را منتشر کنید.</p><div style="overflow-x:auto"><table class="tbl"><tr><th>زمان</th><th>نام</th><th>امتیاز</th><th>پروژه</th><th>متن</th><th>وضعیت</th><th></th></tr>
 ${REVS.map(r=>`<tr data-id="${r.id}"><td class="sm">${dt(r.t)}</td><td>${esc(r.name)}</td><td>${"★".repeat(r.stars||5)}</td><td>${esc(r.project||"")}</td><td class="sm">${esc(r.text)}</td><td>${r.approved?'<span class="pill request">منتشر شده</span>':'<span class="pill call">در انتظار</span>'}</td><td><div class="row-act"><button type="button" class="ap">${r.approved?"لغو انتشار":"انتشار"}</button><button type="button" class="d">حذف</button></div></td></tr>`).join("")||'<tr><td colspan="7" class="mut">نظری نیست.</td></tr>'}</table></div>`;
 const row=el=>REVS.find(r=>String(r.id)===el.closest("tr").dataset.id);
 $$(".ap",v).forEach(b=>b.onclick=async()=>{const r=row(b);try{await DB.update("reviews",r.id,{approved:!r.approved});r.approved=!r.approved;revs(v);nav()}catch(e){toast("ذخیره نشد: "+e.message)}});
 $$(".d",v).forEach(b=>b.onclick=async()=>{if(!confirm("حذف شود؟"))return;const r=row(b);try{await DB.remove("reviews",r.id);REVS=REVS.filter(x=>x!==r);revs(v);nav()}catch(e){toast("حذف نشد: "+e.message)}})}

/* ---------- assistant knowledge ---------- */
function kb(v){let K=JSON.parse(JSON.stringify(Array.isArray(KV.kb)&&KV.kb.length?KV.kb:window.FIKB));
 const draw=()=>{v.innerHTML=`<div class="vh"><h1>دستیار هوشمند</h1><div class="row-act"><button type="button" id="ka">+ پرسش و پاسخ</button><button type="button" id="ks" style="background:var(--gold);color:#02201c">ذخیره</button></div></div>
 <p class="mut sm" style="margin-bottom:12px">دستیار فارسی بیش از ۶۰۰ موضوع آماده دربارهٔ ترکیه دارد. هر پرسش و پاسخی که اینجا اضافه کنید، جلوتر از آن‌ها نشان داده می‌شود؛ برای همین کلمهٔ کلیدی را دقیق و چندکلمه‌ای بنویسید (با ویرگول جدا کنید). پاسخ‌های آمادهٔ همین صفحه برای زبان‌های دیگر سایت استفاده می‌شود. سؤال‌های «❓ بی‌پاسخ» را در درخواست‌ها با فیلتر دستیار ببینید.</p>
 ${K.map((e,k)=>`<div class="kbi" data-k="${k}"><div style="display:flex;justify-content:space-between"><b>#${fa(k+1)}</b><button class="chip kx" type="button">✕</button></div><input class="kk" value="${esc((e.k||[]).join("، "))}" placeholder="کلمه‌های کلیدی"><textarea class="ka" rows="3">${esc(e.a)}</textarea></div>`).join("")}`;
  const rd=()=>{K=$$(".kbi",v).map(x=>({k:$(".kk",x).value.split(/[،,]/).map(s=>s.trim()).filter(Boolean),a:$(".ka",x).value.trim()})).filter(e=>e.k.length&&e.a)};
  $$(".kx",v).forEach(x=>x.onclick=()=>{rd();K.splice(+x.closest(".kbi").dataset.k,1);draw()});
  $("#ka").onclick=()=>{rd();K.unshift({k:[],a:""});draw()};
  $("#ks").onclick=async()=>{rd();try{await DB.kvSet("kb",K);KV.kb=K;toast("ذخیره شد.")}catch(e){toast("ذخیره نشد: "+e.message)}}};
 draw()}

/* ---------- settings ---------- */
function settings(v){const S={wa:"905555256752",phone:"",email:"",ig:"",tg:"",office:"استانبول، ترکیه",hours:"شنبه تا پنجشنبه، ۹ تا ۱۹ به وقت استانبول",ann:"",rates:{},costs:{val:1500,notary:700,fund:27549,dask:2000,lawyer:0},...(KV.settings||{})};S.costs={val:1500,notary:700,fund:27549,dask:2000,lawyer:0,...(S.costs||{})};S.rates=S.rates||{};
 const f=(id,l,val,cls="")=>`<label class="fld"><span>${l}</span><input id="${id}" class="${cls}" value="${esc(val==null?"":val)}"></label>`;
 v.innerHTML=`<div class="vh"><h1>تنظیمات</h1><button class="btn b-gold b-sm" id="sv" type="button">ذخیره</button></div>
 <div class="cols2"><div class="panel"><h3>راه‌های ارتباط</h3>${f("sWa","شمارهٔ واتساپ (فقط عدد با کد کشور)",S.wa,"ltr")}${f("sPh","تلفن",S.phone,"ltr")}${f("sEm","ایمیل",S.email,"ltr")}${f("sIg","اینستاگرام (بدون @)",S.ig,"ltr")}${f("sTg","تلگرام (بدون @)",S.tg,"ltr")}${f("sOf","نشانی دفتر ترکیه (تا خالی است فقط دفتر تهران نشان داده می‌شود)",S.office)}${f("sHo","ساعت کاری",S.hours)}</div>
 <div class="panel"><h3>اعلان بالای سایت</h3><label class="fld"><span>متن (خالی = بدون اعلان)</span><textarea id="sAn">${esc(S.ann)}</textarea></label>
 <h3 style="margin-top:10px">نرخ پشتیبان</h3><p class="sm mut">سایت نرخ‌ها را خودش زنده می‌گیرد. این عددها فقط وقتی استفاده می‌شوند که منبع زنده در دسترس نباشد.</p>${f("sRi","هر دلار به تومان",S.rates.irt||"","ltr")}${f("sRt","هر دلار به لیر",S.rates.try||"","ltr")}${f("sRe","هر دلار به یورو",S.rates.eur||"","ltr")}<button class="chip" id="rLive" type="button">دریافت نرخ زنده</button></div>
 <div class="panel"><h3>هزینه‌های ماشین‌حساب</h3>${f("cV","گزارش ارزیابی رسمی (دلار)",S.costs.val,"ltr")}${f("cN","ترجمه، محضر و وکالت (دلار)",S.costs.notary,"ltr")}${f("cF","هزینهٔ اداری ثبت (لیر)",S.costs.fund,"ltr")}${f("cD","بیمهٔ زلزله DASK (لیر)",S.costs.dask,"ltr")}${f("cL","حق‌الوکاله (دلار، ۰ = نمایش نده)",S.costs.lawyer,"ltr")}</div>
 <div class="panel"><h3>📂 اتصال به Google Drive</h3><p class="sm mut">با این دو کلید، در بخش پروژه‌ها دکمهٔ «پروژه‌های جدید از Google Drive» و در هر پروژه دکمهٔ «از Google Drive» کار می‌کند. هر دو کلید عمومی هستند و رمز نیستند.</p>${f("gC","OAuth Client ID",(S.gd||{}).client,"ltr")}${f("gK","API Key",(S.gd||{}).key,"ltr")}${f("gF","شناسهٔ پوشهٔ پروژه‌های ترکیه در Drive",(S.gd||{}).folder||GD_FOLDER,"ltr")}<button class="chip" id="gT" type="button">آزمایش اتصال</button></div>
 <div class="panel"><h3>رمز عبور مدیر</h3>${DB.cloud?`<label class="fld"><span>رمز جدید (دست‌کم ۱۰ حرف)</span><input id="pw1" type="password" class="ltr" autocomplete="new-password"></label><button class="chip" id="pwS" type="button">تغییر رمز</button>`:'<p class="mut sm">بعد از وصل شدن دیتابیس فعال می‌شود.</p>'}</div></div>`;
 $("#rLive").onclick=async()=>{const r=await window.FIRATES.read();if(r.irt)$("#sRi").value=r.irt;if(r.try)$("#sRt").value=r.try;if(r.eur)$("#sRe").value=r.eur;toast(r.irt||r.try?"نرخ زنده دریافت شد؛ برای ثبت، ذخیره را بزنید.":"منبع نرخ در دسترس نیست.")};
 $("#gT").onclick=async()=>{const old=KV.settings;KV.settings={...(old||{}),gd:{client:$("#gC").value.trim(),key:$("#gK").value.trim(),folder:$("#gF").value.trim()||GD_FOLDER}};GTOK="";
  try{const L=await gList(`'${GD().folder}' in parents and mimeType='application/vnd.google-apps.folder'`);toast("✅ وصل شد: "+fa(L.length)+" پوشهٔ پروژه پیدا شد. حالا «ذخیره» را بزنید.")}catch(e){toast("وصل نشد: "+e.message)}finally{KV.settings=old}};
 const pw=$("#pwS");if(pw)pw.onclick=async()=>{const p=$("#pw1").value;if(p.length<10){toast("رمز باید دست‌کم ۱۰ حرف باشد.");return}const r=await DB.adminPassword(p);toast(r.ok?"رمز عوض شد.":"تغییر نکرد: "+r.err)};
 $("#sv").onclick=async()=>{const g=id=>$(id).value.trim(),n=id=>+en(g(id)).replace(/[^\d.]/g,"")||0;
  const s={...(KV.settings||{}),wa:en(g("#sWa")).replace(/\D/g,""),phone:g("#sPh"),email:g("#sEm"),ig:g("#sIg").replace(/^@/,""),tg:g("#sTg").replace(/^@/,""),office:g("#sOf"),hours:g("#sHo"),ann:g("#sAn"),
   rates:{irt:n("#sRi"),try:n("#sRt"),eur:n("#sRe")},costs:{val:n("#cV"),notary:n("#cN"),fund:n("#cF"),dask:n("#cD"),lawyer:n("#cL")}};
  s.gd={client:g("#gC"),key:g("#gK"),folder:(g("#gF").match(/[-\w]{20,}/)||[GD_FOLDER])[0]};
  if(s.wa.length<10){toast("شمارهٔ واتساپ کامل نیست.");return}
  try{await DB.kvSet("settings",s);KV.settings=s;toast("ذخیره شد و روی سایت اعمال شد.")}catch(e){toast("ذخیره نشد: "+e.message)}}}

/* ---------- admins ---------- */
const PERMS=[["leads","درخواست‌ها"],["users","کاربران"],["projects","پروژه‌ها"],["reviews","نظرها"],["settings","تنظیمات و دستیار"]];
async function adm(v){if(!DB.cloud){v.innerHTML='<div class="vh"><h1>مدیران</h1></div><p class="mut">بعد از وصل شدن دیتابیس آنلاین، اینجا می‌توانید همکار اضافه کنید و برای هرکدام دسترسی تعیین کنید.</p>';return}
 let a=[];try{a=await DB.admins()||[]}catch(e){v.innerHTML='<p class="err">فهرست مدیران خوانده نشد: '+esc(e.message)+"</p>";return}
 v.innerHTML=`<div class="vh"><h1>مدیران</h1></div><div class="panel" style="margin-bottom:16px"><h3>افزودن همکار</h3><p class="sm mut">همکار اول باید در سایت با نام کاربری خودش ثبت‌نام کند. بعد نام کاربری‌اش را اینجا بنویسید.</p>
 <label class="fld"><span>نام کاربری همکار</span><input id="aE" class="ltr"></label><div class="seg" id="aP">${PERMS.map(p=>`<button type="button" data-v="${p[0]}">${p[1]}</button>`).join("")}</div><p style="margin-top:12px"><button class="btn b-gold b-sm" id="aAdd" type="button">افزودن</button></p></div>
 <table class="tbl"><tr><th>مدیر</th><th>نقش</th><th>دسترسی‌ها</th><th></th></tr>${a.map(x=>`<tr data-u="${esc(x.uid)}"><td class="ltr">${esc(x.email||x.uid)}</td><td>${x.owner?"مالک":"همکار"}</td><td>${(x.perms||[]).map(p=>(PERMS.find(q=>q[0]===p)||[0,p])[1]).join("، ")}</td><td>${x.owner?"":'<button class="chip d" type="button">حذف</button>'}</td></tr>`).join("")}</table>`;
 v.insertAdjacentHTML("beforeend",`<div class="panel" style="margin-top:16px"><h3>🛡 آی‌پی‌های قفل‌شده</h3><p class="sm mut">هر آی‌پی که ۵ بار رمز مدیر را اشتباه بزند، چند دقیقه تا یک ساعت قفل می‌شود. اگر خودتان یا همکارتان قفل شدید، از اینجا باز کنید.</p><div id="ipL"><p class="mut sm">در حال خواندن…</p></div></div>`);
 const ipDraw=async()=>{const el=$("#ipL",v);let L;try{L=await DB.fails()||[]}catch(e){el.innerHTML='<p class="sm mut">برای فعال شدن این بخش، فایل SQL به‌روزرسانی (forsat-update-2.sql) را یک بار در Supabase اجرا کنید.</p>';return}
  el.innerHTML=L.length?`<table class="tbl"><tr><th>آی‌پی</th><th>تلاش اشتباه</th><th>قفل تا</th><th>آخرین تلاش</th><th></th></tr>${L.map(x=>`<tr data-ip="${esc(x.ip)}"><td class="ltr">${esc(x.ip)}</td><td>${fa(x.n)}</td><td class="sm">${x.until&&new Date(x.until)>new Date()?dt(x.until):"قفل نیست"}</td><td class="sm">${dt(x.at)}</td><td><button class="chip ipu" type="button">باز کردن</button></td></tr>`).join("")}</table>`:'<p class="sm mut">هیچ آی‌پی قفل نشده. ✓</p>';
  $$(".ipu",el).forEach(b=>b.onclick=async()=>{try{await DB.unfail(b.closest("tr").dataset.ip);toast("باز شد.");ipDraw()}catch(e){toast("انجام نشد: "+e.message)}})};
 ipDraw();
 $$("#aP button",v).forEach(b=>b.onclick=()=>b.classList.toggle("on"));
 $("#aAdd").onclick=async()=>{const e=$("#aE").value.trim(),p=$$("#aP button.on",v).map(b=>b.dataset.v);if(!e){toast("نام کاربری را بنویسید.");return}try{await DB.addAdmin(e,p);toast("اضافه شد.");adm(v)}catch(er){toast("اضافه نشد: "+er.message)}};
 $$(".d",v).forEach(b=>b.onclick=async()=>{if(!confirm("دسترسی این مدیر برداشته شود؟"))return;try{await DB.removeAdmin(b.closest("tr").dataset.u);adm(v)}catch(er){toast("انجام نشد: "+er.message)}})}

start();
})();
