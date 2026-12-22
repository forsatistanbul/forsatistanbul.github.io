/* Google Drive for the admin panel: read-only sign-in in Google's own window, folder and photo browser, reading project documents.
   Only an OAuth client id is needed (kept in site_kv "adm_gd"); no key and no secret. Nothing here writes to Drive. */
(function(){
"use strict";
const A=window.FIA,{$,$$,esc,nf,toast,open,close,ic}=A;
const FOLDER="1I29Ne3iQOeiAVpcjj6QxBcc-liVxGbWb",DIR="application/vnd.google-apps.folder",API="https://www.googleapis.com/drive/v3/";
const cfg=()=>{const n=A.D.KV.adm_gd||{},o=(A.D.KV.settings||{}).gd||{};return {client:n.client||o.client||"",folder:n.folder||o.folder||FOLDER}};
const loadJS=u=>new Promise((ok,no)=>{if(window.google&&window.google.accounts){ok();return}const s=document.createElement("script");s.src=u;s.onload=ok;s.onerror=()=>{s.remove();no(new Error("صفحهٔ ورود گوگل باز نشد؛ اینترنت یا فیلترشکن را بررسی کنید."))};document.head.appendChild(s)});
let TOK="",EXP=0;const reset=()=>{TOK="";EXP=0};
const GERR={popup_closed:"پنجرهٔ ورود گوگل بسته شد.",popup_failed_to_open:"مرورگر پنجرهٔ ورود گوگل را بست؛ اجازهٔ پنجرهٔ بازشو (Popup) بدهید.",access_denied:"اجازهٔ دیدن Drive داده نشد."};
async function tok(){const c=cfg();if(!c.client)throw new Error("Google Drive هنوز وصل نیست. در «تنظیمات» بخش «اتصال Google Drive» را کامل کنید.");
 if(TOK&&Date.now()<EXP)return TOK;await loadJS("https://accounts.google.com/gsi/client");
 return new Promise((ok,no)=>{const t=window.google.accounts.oauth2.initTokenClient({client_id:c.client,scope:"https://www.googleapis.com/auth/drive.readonly",callback:r=>{if(r.error)return no(new Error(GERR[r.error]||"ورود گوگل انجام نشد ("+r.error+")"));TOK=r.access_token;EXP=Date.now()+((+r.expires_in||3600)-120)*1000;ok(TOK)},error_callback:e=>no(new Error(GERR[e.type]||"ورود گوگل انجام نشد ("+(e.type||"")+")"))});t.requestAccessToken()})}
async function api(path,again){const r=await fetch(API+path,{headers:{Authorization:"Bearer "+await tok()}});if(r.ok)return r;
 if(r.status===401&&!again){reset();return api(path,true)}
 if((r.status===429||r.status>=500)&&!again){await new Promise(x=>setTimeout(x,1500));return api(path,true)}
 throw new Error(r.status===404?"این پوشه یا فایل در Drive پیدا نشد؛ با همان حساب گوگلی وارد شوید که پوشه را دارد.":r.status===403?"Drive اجازه نداد (۴۰۳). Drive API باید روشن باشد و حساب گوگل به پوشه دسترسی داشته باشد.":"خطای Drive: "+r.status)}
async function query(q,fields="id,name,mimeType,modifiedTime,size,thumbnailLink"){const o=[];let t="";do{const j=await (await api(`files?q=${encodeURIComponent(q+" and trashed=false")}&fields=${encodeURIComponent(`nextPageToken,files(${fields})`)}&pageSize=500&orderBy=folder,name&supportsAllDrives=true&includeItemsFromAllDrives=true${t?"&pageToken="+encodeURIComponent(t):""}`)).json();o.push(...(j.files||[]));t=j.nextPageToken||""}while(t);return o}
const list=id=>query(`'${String(id).replace(/'/g,"")}' in parents`),folders=async(id=cfg().folder)=>query(`'${String(id).replace(/'/g,"")}' in parents and mimeType='${DIR}'`);
async function file(f){const b=await (await api(`files/${encodeURIComponent(f.id)}?alt=media&supportsAllDrives=true`)).blob();return new File([b],"photo.jpg",{type:b.type&&b.type!=="application/octet-stream"?b.type:f.mimeType||"image/jpeg"})}

/* ---------- documents to text ---------- */
let PDF=null;const pdfLib=async()=>{if(PDF)return PDF;const b=new URL("js/vendor/pdfjs/",location.href).href;const m=await import(b+"pdf.min.mjs");m.GlobalWorkerOptions.workerSrc=b+"pdf.worker.min.mjs";return PDF=m};
/* rows are rebuilt from the positions of the words, so that a price list stays a table */
async function pdfText(buf){const L=await pdfLib(),t=L.getDocument({data:buf,isEvalSupported:false}),d=await t.promise,out=[];try{for(let i=1;i<=Math.min(d.numPages,60);i++){const p=await d.getPage(i),c=await p.getTextContent(),R=[];
  c.items.forEach(x=>{if(!x.str||!x.str.trim())return;const y=x.transform[5],h=Math.abs(x.transform[3])||8;let r=R.find(q=>Math.abs(q.y-y)<h*.5);if(!r)R.push(r={y,a:[]});r.a.push([x.transform[4],x.str])});
  R.sort((a,b)=>b.y-a.y).forEach(r=>out.push(r.a.sort((a,b)=>a[0]-b[0]).map(x=>x[1]).join(" ")));p.cleanup()}}finally{t.destroy()}return out.join("\n")}
/* Word and Excel files are zip files; the browser can open them itself */
async function unzip(buf,want){const D=new DataView(buf),U=new Uint8Array(buf),o={};let e=buf.byteLength-22;while(e>=0&&D.getUint32(e,true)!==0x06054b50)e--;if(e<0)return o;let n=D.getUint16(e+10,true),p=D.getUint32(e+16,true);
 while(n--&&D.getUint32(p,true)===0x02014b50){const m=D.getUint16(p+10,true),cs=D.getUint32(p+20,true),us=D.getUint32(p+24,true),nl=D.getUint16(p+28,true),nm=new TextDecoder().decode(U.subarray(p+46,p+46+nl)),lo=D.getUint32(p+42,true);p+=46+nl+D.getUint16(p+30,true)+D.getUint16(p+32,true);
  if(!want.test(nm)||us>4e7)continue;const s=lo+30+D.getUint16(lo+26,true)+D.getUint16(lo+28,true),raw=U.subarray(s,s+cs);o[nm]=m===0?new TextDecoder().decode(raw):m===8?await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text():""}return o}
const xml=t=>new DOMParser().parseFromString(t||"<x/>","text/xml"),tg=(n,t)=>[...n.getElementsByTagNameNS("*",t)];
async function docx(buf){const z=await unzip(buf,/^word\/document\.xml$/);const cell=n=>tg(n,"p").map(p=>tg(p,"t").map(t=>t.textContent).join("")).join(" "),d=xml(z["word/document.xml"]),b=tg(d,"body")[0];if(!b)return "";return [...b.children].map(n=>n.localName==="tbl"?tg(n,"tr").map(r=>tg(r,"tc").map(cell).join(" | ")).join("\n"):cell(n.localName==="p"?{getElementsByTagNameNS:(a,t)=>t==="p"?[n]:[]}:n)).join("\n")}
async function xlsx(buf){const z=await unzip(buf,/^xl\/(sharedStrings|worksheets\/sheet\d+)\.xml$/),S=tg(xml(z["xl/sharedStrings.xml"]),"si").map(s=>tg(s,"t").map(t=>t.textContent).join(""));
 return Object.keys(z).filter(k=>/sheet\d/.test(k)).sort().map(k=>tg(xml(z[k]),"row").map(r=>tg(r,"c").map(c=>{const v=tg(c,"v")[0],t=c.getAttribute("t");return t==="s"?S[+(v&&v.textContent)]||"":t==="inlineStr"?tg(c,"t").map(x=>x.textContent).join(""):v?v.textContent:""}).join(" | ")).join("\n")).join("\n")}
const KIND=[[/google-apps\.document/,"doc"],[/google-apps\.spreadsheet/,"sheet"],[/pdf/,"pdf"],[/wordprocessingml/,"docx"],[/spreadsheetml/,"xlsx"],[/^text\//,"txt"]];
const kind=f=>(KIND.find(k=>k[0].test(f.mimeType||""))||[0,/\.docx$/i.test(f.name)?"docx":/\.xlsx$/i.test(f.name)?"xlsx":/\.pdf$/i.test(f.name)?"pdf":""])[1];
/* never read bank papers; they have nothing for the site */
const SKIP=/iban|bank ?account|dekont|passport|kimlik|contract|sozlesme|قرارداد|پاسپورت|حساب بانک/i;
async function text(f){const k=kind(f),id=encodeURIComponent(f.id);if(k==="doc")return (await api(`files/${id}/export?mimeType=text%2Fplain`)).text();if(k==="sheet")return (await api(`files/${id}/export?mimeType=text%2Fcsv`)).text();
 if(+f.size>6e7)throw new Error("بزرگ‌تر از ۶۰ مگابایت");const b=await (await api(`files/${id}?alt=media&supportsAllDrives=true`)).arrayBuffer();return k==="pdf"?pdfText(b):k==="docx"?docx(b):k==="xlsx"?xlsx(b):new TextDecoder().decode(b)}
/* everything inside one project folder, up to four levels deep */
async function walk(id,lv=0,path=""){const L=await list(id),o={docs:[],photos:[],latest:""};
 for(const f of L){if(f.mimeType===DIR){if(lv<4&&!SKIP.test(f.name)){const s=await walk(f.id,lv+1,path+"/"+f.name);o.docs.push(...s.docs);o.photos.push(...s.photos);if(s.latest>o.latest)o.latest=s.latest}continue}
  if((f.modifiedTime||"")>o.latest)o.latest=f.modifiedTime;if(/^image\/(jpe?g|png|webp)/.test(f.mimeType))o.photos.push({...f,plan:/plan|نقشه|kat/i.test(path+f.name)});else if(kind(f)&&!SKIP.test(f.name))o.docs.push(f)}
 return o}
/* texts of the documents; onStep(i,n) for the progress bar; files that cannot be read are counted, never fatal */
async function readDocs(docs,onStep){const T=[],bad=[];for(let i=0;i<docs.length;i++){if(onStep)onStep(i,docs.length);try{const t=await text(docs[i]);if(t.replace(/\s/g,"").length>25)T.push(t);else bad.push(docs[i])}catch(e){console.warn("drive doc",e);if(/۴۰۳|Session|ورود گوگل/.test(e.message))throw e;bad.push(docs[i])}}return {texts:T,bad}}

/* ---------- small pictures ---------- */
const TH=new Map();
function thumb(img,f){const full=async()=>{try{if(!TH.has(f.id))TH.set(f.id,file(f).then(b=>window.FIA.shrink(b,420)).then(b=>URL.createObjectURL(b)));img.onerror=null;img.src=await TH.get(f.id)}catch(e){img.alt="عکس باز نشد"}};
 const io=new IntersectionObserver(es=>{if(!es.some(e=>e.isIntersecting))return;io.disconnect();if(f.thumbnailLink){img.referrerPolicy="no-referrer";img.onerror=full;img.src=f.thumbnailLink}else full()});io.observe(img)}

/* ---------- browser: choose photos (mode "img") or project folders (mode "dir") ---------- */
function browse({mode="img",multi=true,start}={}){return new Promise(async(ok,no)=>{let S=new Map(),P=[],done=false,seq=0;try{await tok()}catch(e){no(e);return}
 const prev=!!$("#ovl.on"),host=prev?document.createElement("div"):null;/* inside another window it opens on top of it */
 let b;const end=v=>{if(done)return;done=true;if(host){host.remove();removeEventListener("keydown",key,true)}else close(true);ok(v)},key=e=>{if(e.key==="Escape"){e.stopImmediatePropagation();end([])}};
 const H=`<h3>${mode==="dir"?"انتخاب پوشهٔ پروژه":"انتخاب عکس از Google Drive"}</h3><div class="crumb" id="dC"></div><div class="dv" id="dV"></div><div class="end"><button class="btn g" type="button" id="dO" disabled>انتخاب</button><button class="btn" type="button" id="dN">انصراف</button><span class="mut sm" id="dM" style="align-self:center"></span></div>`;
 if(host){host.style.cssText="position:fixed;inset:0;z-index:120;display:grid;place-items:center;padding:14px;background:rgba(2,17,24,.62)";host.innerHTML=`<div class="box wide" role="dialog" aria-modal="true">${H}</div>`;document.body.appendChild(host);b=host.firstChild;addEventListener("keydown",key,true)}else b=open(H,"wide",{onClose:()=>end([]),focus:false});
 const mark=()=>{$("#dO",b).disabled=!S.size;$("#dO",b).textContent=S.size?"انتخاب "+nf(S.size)+" مورد":"انتخاب"};
 const show=async()=>{const my=++seq,cur=P[P.length-1];$("#dC",b).innerHTML=P.map((x,i)=>`<button type="button" data-i="${i}"><bdi>${esc(x.name)}</bdi></button>`).join("<span>‹</span>");$$("[data-i]",b).forEach(x=>x.onclick=()=>{P=P.slice(0,+x.dataset.i+1);show()});const v=$("#dV",b);v.innerHTML='<p class="mut">در حال خواندن…</p>';
  let L;try{L=await list(cur.id)}catch(e){v.innerHTML=`<p class="err">${esc(e.message)}</p>`;return}if(my!==seq||done)return;
  L=L.filter(f=>f.mimeType===DIR||mode==="img"&&/^image\//.test(f.mimeType));v.innerHTML="";$("#dM",b).textContent=mode==="dir"?"یک بار بزنید: انتخاب. دو بار بزنید: باز کردن پوشه.":"";
  L.forEach(f=>{const x=document.createElement("button");x.type="button";const d=f.mimeType===DIR;x.innerHTML=(d?`<div class="fo">${ic("fold")}</div>`:'<img alt="">')+`<span><bdi>${esc(f.name)}</bdi></span>`;x.classList.toggle("on",S.has(f.id));if(!d)thumb($("img",x),f);const into=()=>{P.push(f);show()};
   x.onclick=()=>{if(d&&mode==="img"){into();return}if(!multi&&!S.has(f.id)){S.clear();$$("button.on",v).forEach(y=>y.classList.remove("on"))}S.has(f.id)?S.delete(f.id):S.set(f.id,f);x.classList.toggle("on",S.has(f.id));mark()};if(d&&mode==="dir")x.ondblclick=into;v.appendChild(x)});
  if(!L.length)v.innerHTML='<p class="mut">اینجا چیزی نیست.</p>'};
 $("#dO",b).onclick=()=>end([...S.values()]);$("#dN",b).onclick=()=>end([]);P=[{id:cfg().folder,name:"پروژه‌های ترکیه"}];if(start)P.push(start);show()})}
async function pickFiles(o={}){const L=await browse({...o,mode:"img"}),out=[];for(const f of L){toast("دریافت عکس "+nf(out.length+1)+" از "+nf(L.length)+"…",60000);out.push(await file(f))}return out}
window.FIDRV={cfg,reset,tok,list,folders,file,walk,readDocs,browse,pickFiles,thumb,FOLDER};
})();
