/* Drawn Istanbul map: real coastlines, roads and district borders (data/map-ist.js, © OpenStreetMap contributors),
   landmarks, bridges and the projects. Project points are approximate on purpose, and zoom stops at about 8 km across,
   so a point never shows an exact building. Loaded only when a map is shown. */
(function(){
const M=window.FI_MAP,W=M.w,H=M.h,NS="http://www.w3.org/2000/svg";
const X=lo=>(lo-M.lo[0])/(M.lo[1]-M.lo[0])*W,Y=la=>(M.la[1]-la)/(M.la[1]-M.la[0])*H;
const tr=s=>window.T?T(s):s;
/* landmarks: name, lat, lon, icon */
const LM=[["ایاصوفیه",41.0086,28.9802,"mosque"],["برج گالاتا",41.0256,28.9742,"galata"],["برج دختر",41.0211,29.0041,"maiden"],
 ["کاخ دلمه‌باغچه",41.0391,29.0004,"palace"],["برج چاملیجا",41.0275,29.0686,"tv"],["قلعهٔ روملی",41.0847,29.0567,"fort"],
 ["میدان تقسیم",41.0369,28.985,"sq"],["مسجد سلیمانیه",41.0162,28.964,"mosque"],["برج‌های لوند",41.0795,29.0105,"towers"],
 ["جنگل بلگراد",41.183,28.968,"tree"],["کاخ بیلربیی",41.0425,29.0445,"palace"]];
const BR=[["پل ۱۵ ژوئیه",[41.0478,29.0272],[41.0446,29.0405]],["پل فاتح سلطان محمد",[41.0937,29.0545],[41.0897,29.0662]],
 ["پل یاووز سلطان سلیم",[41.2048,29.1066],[41.2003,29.1182]],["پل گالاتا",[41.0205,28.9735],[41.0172,28.9727]]];
const DS=[["شیشلی",41.062,28.987],["بشیکتاش",41.055,29.012],["ساری‌یر",41.168,29.05],["کاغذخانه",41.085,28.973],["اسکودار",41.023,29.03],
 ["کادیکوی",40.985,29.045],["آتاشهیر",40.99,29.115],["عمرانیه",41.035,29.105],["بیکوز",41.13,29.105],["فاتح",41.012,28.945],
 ["بی‌اوغلو",41.034,28.97],["ایوب‌سلطان",41.075,28.925],["باغجی‌لار",41.04,28.845],["باکرکوی",40.985,28.865],["زیتین‌بورنو",40.993,28.905],
 ["غازی‌عثمان‌پاشا",41.07,28.89],["مالتپه",40.94,29.135],["چکمه‌کوی",41.03,29.2],["سانجاک‌تپه",41.0,29.235],["ماسلاک",41.112,29.02],
 ["اتیلر",41.082,29.035],["بیوک‌دره",41.157,29.035],["آرناووت‌کوی",41.19,28.8]];
const SEA=[["دریای مرمره",40.952,28.99,0,1],["دریای سیاه",41.25,29.17,0,1],["تنگهٔ بسفر",41.13,29.074,64,0],["شاخ طلایی",41.042,28.951,-38,0]];
const AIR=[["فرودگاه استانبول",41.243,28.83,"nw"],["فرودگاه صبیحه گوکچن",40.952,29.25,"se"]];
const IC={mosque:'<path d="M-8 6h16v-3a8 8 0 0 0-16 0z"/><path d="M-11 6v-14m22 14v-14" class="ln"/><circle cy="-8" r="1.3"/>',
 galata:'<path d="M-4 7v-10l4-7 4 7v10z"/><path d="M-5 -3h10" class="ln"/>',maiden:'<path d="M-9 7q9-5 18 0z" class="rk"/><path d="M-2.5 4v-8l2.5-4 2.5 4v8z"/>',
 palace:'<path d="M-10 7v-8h20v8z"/><path d="M-10-1l10-6 10 6" class="ln"/><path d="M-6 7v-5m4 5v-5m4 5v-5m4 5v-5" class="ln2"/>',
 tv:'<path d="M-3 8l2-14h2l2 14z"/><path d="M0-6v-6" class="ln"/><circle cy="-3" r="3"/>',fort:'<path d="M-9 7v-11h3v3h3v-3h6v3h3v-3h3v11z"/>',
 sq:'<path d="M-2 7v-11h4v11z"/><path d="M-7 7h14" class="ln"/>',towers:'<path d="M-9 7v-9h5v9zM-3 7v-15h5v15zM3 7v-11h5v11z"/>',
 tree:'<circle cy="-3" r="7"/><path d="M0 1v7" class="ln"/>',plane:'<path d="M0-9l2 6 8 4v2l-8-2-1 5 3 2v1l-4-1-4 1v-1l3-2-1-5-8 2v-2l8-4z"/>'};
let css=null;
function loadCss(){if(css)return css;const l=document.createElement("link");l.rel="stylesheet";css=new Promise(ok=>{l.onload=l.onerror=ok;setTimeout(ok,4000)});
 const v=window.FI_V&&FI_V["css/map.css"];l.href=(window.FI_ROOT||"")+"css/map.css"+(v?"?v="+v:"");document.head.appendChild(l);return css}
function el(t,a,p){const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e}

window.FI_MAPDRAW=function(box,pins,note,go){loadCss().then(()=>drawNow(box,pins,note,go))};
function drawNow(box,pins,note,go){
 box.innerHTML="";box.classList.add("imapon");
 const wrap=document.createElement("div");wrap.className="imap";box.appendChild(wrap);
 const svg=el("svg",{role:"img","aria-label":tr("نقشهٔ استانبول"),preserveAspectRatio:"xMidYMid meet"},wrap);
 const lb=(a,b)=>"M"+X(a[1]).toFixed(1)+" "+Y(a[0]).toFixed(1)+"L"+X(b[1]).toFixed(1)+" "+Y(b[0]).toFixed(1);
 svg.innerHTML=`<defs><radialGradient id="imSea" cx="50%" cy="55%" r="75%"><stop offset="0" class="s1"/><stop offset="1" class="s2"/></radialGradient>
 <radialGradient id="imRel" cx="40%" cy="20%" r="70%"><stop offset="0" class="r1"/><stop offset="1" class="r2"/></radialGradient>
 <pattern id="imWav" width="26" height="14" patternUnits="userSpaceOnUse"><path d="M0 7q6.5-5 13 0t13 0" class="wv"/></pattern></defs>
 <rect class="qs" x="-${W}" y="-${H}" width="${W*3}" height="${H*3}" fill="url(#imSea)"/><rect class="wav" x="-${W}" y="-${H}" width="${W*3}" height="${H*3}" fill="url(#imWav)"/>
 <path class="shal" d="${M.land}"/><path class="ql" d="${M.land}"/><path class="rel" d="${M.land}" fill="url(#imRel)"/>
 <path class="grn" d="${M.green}"/><path class="prk" d="${M.park}"/><path class="dl" d="${M.dist}"/>
 <path class="rpc" d="${M.rp}"/><path class="rtc" d="${M.rt}"/><path class="rmc" d="${M.rm}"/>
 <path class="rp" d="${M.rp}"/><path class="rt" d="${M.rt}"/><path class="rm" d="${M.rm}"/>
 ${BR.map(b=>`<path class="brc" d="${lb(b[1],b[2])}"/><path class="brg" d="${lb(b[1],b[2])}"/>`).join("")}
 <path class="cst" d="${M.land}"/><g class="ov"></g>`;
 const ov=svg.querySelector(".ov");
 const zb=document.createElement("div");zb.className="mz";
 zb.innerHTML=`<button type="button" data-z="in" aria-label="${tr("بزرگ‌نمایی")}">+</button><button type="button" data-z="out" aria-label="${tr("کوچک‌نمایی")}">−</button><button type="button" data-z="all" aria-label="${tr("کل نقشه")}">⤢</button>`;
 wrap.appendChild(zb);
 const ft=document.createElement("div");ft.className="mft";
 ft.innerHTML=`<p class="mnote">${note}</p><span class="attr">© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a></span>`;
 box.appendChild(ft);
 const PP=(pins||[]).filter(p=>p.ll).map(p=>({c:p.code,x:X(p.ll[1]),y:Y(p.ll[0])}));
 /* view: v={x,y,w,h}; the view keeps the box's shape; zoom limits */
 let v,minW,maxW,asp;
 const fit=()=>{const r=svg.getBoundingClientRect();asp=(r.height||1)/(r.width||1);maxW=Math.min(W,H/asp);minW=W/5};
 const clamp=()=>{v.w=Math.max(minW,Math.min(maxW,v.w));v.h=v.w*asp;
  v.x=Math.max(Math.min(0,(W-v.w)/2),Math.min(Math.max(W-v.w,(W-v.w)/2),v.x));v.y=Math.max(Math.min(0,(H-v.h)/2),Math.min(Math.max(H-v.h,(H-v.h)/2),v.y))};
 const start=()=>{fit();const narrow=svg.getBoundingClientRect().width<700;
  const cx=PP.length?PP.reduce((a,p)=>a+p.x,0)/PP.length:W*.5,cy=PP.length?PP.reduce((a,p)=>a+p.y,0)/PP.length:H*.55;
  v={w:narrow?Math.max(minW,Math.min(maxW,430)):maxW};v.h=v.w*asp;v.x=(narrow?cx:W/2)-v.w/2;v.y=(narrow?cy+v.h*.08:H/2)-v.h/2;clamp()};
 let raf=0;const paint=()=>{raf=0;svg.setAttribute("viewBox",`${v.x.toFixed(1)} ${v.y.toFixed(1)} ${v.w.toFixed(1)} ${v.h.toFixed(1)}`);labels();
  zb.querySelector('[data-z="in"]').disabled=v.w<=minW+.5;zb.querySelector('[data-z="out"]').disabled=v.w>=maxW-.5};
 const req=()=>{if(!raf)raf=requestAnimationFrame(paint)};
 /* labels are placed in screen pixels so they stay readable at every zoom; lower-priority labels give way */
 function labels(){const r=svg.getBoundingClientRect(),k=v.w/(r.width||1);ov.innerHTML="";ov.style.setProperty("--k",k);
  const boxes=[],inV=(x,y,m)=>x>v.x-m&&x<v.x+v.w+m&&y>v.y-m&&y<v.y+v.h+m;
  const rw=r.width,rh=r.height,free=(b)=>b[0]>=2&&b[2]<=rw-2&&b[1]>=2&&b[3]<=rh-2&&!boxes.some(o=>b[0]<o[2]&&b[2]>o[0]&&b[1]<o[3]&&b[3]>o[1]),take=b=>boxes.push(b);
  {const z=zb.getBoundingClientRect();take([z.left-r.left-4,z.top-r.top-4,z.right-r.left+4,z.bottom-r.top+4])}
  const sx=x=>(x-v.x)/k,sy=y=>(y-v.y)/k,tw=(s,f)=>s.length*f*.56+6;
  const g=(c,p)=>el("g",{class:c},p||ov);
  /* projects: an approximate area ring, a dot and the code */
  PP.forEach(p=>{const x=sx(p.x),y=sy(p.y);take([x-11,y-11,x+11,y+11])});
  PP.forEach(p=>{const x=sx(p.x),y=sy(p.y);const C=[[0,-29],[0,29],[52,0],[-52,0],[46,-26],[-46,-26],[46,26],[-46,26],[0,-58],[0,58],[60,-52],[-60,-52],[60,52],[-60,52]];p.dx=0;p.dy=-29;for(const [dx,dy] of C){const b=[x+dx-35,y+dy-14,x+dx+35,y+dy+14];if(free(b)){p.dx=dx;p.dy=dy;break}}take([x+p.dx-35,y+p.dy-14,x+p.dx+35,y+p.dy+14]);});
  const pinsG=[];
  PP.forEach(p=>{const G=g("ipin");G.setAttribute("data-c",p.c);G.setAttribute("tabindex","0");G.setAttribute("role","link");G.setAttribute("aria-label",p.c);
   el("circle",{class:"area",cx:p.x,cy:p.y,r:22},G);
   const s=el("g",{class:"pinS",transform:`translate(${p.x} ${p.y}) scale(${k})`},G);
   el("circle",{class:"q2",r:10},s);el("circle",{class:"q1",r:7},s);el("circle",{class:"q0",r:2.6},s);
   if(Math.hypot(p.dx,p.dy)>30)el("path",{class:"lk",d:`M0 0L${p.dx*.72} ${p.dy*.62}`},s);el("rect",{x:p.dx-34,y:p.dy-13,width:68,height:26,rx:13},s);const t=el("text",{x:p.dx,y:p.dy+4.5,"text-anchor":"middle"},s);t.textContent=p.c;pinsG.push(G)});
  /* landmarks */
  LM.forEach(([n,la,lo,ic])=>{const x0=X(lo),y0=Y(la);if(!inV(x0,y0,0))return;const x=sx(x0),y=sy(y0),w=tw(tr(n),11.5);
   let b=[x-12,y-12,x+12,y+12];const bl=[x-w/2,y+12,x+w/2,y+27];if(!free(b))return;const showL=free(bl);take(b);if(showL)take(bl);
   const G=g("lm"+(ic==="tree"?" lmt":""));const s=el("g",{transform:`translate(${x0} ${y0}) scale(${k})`},G);
   el("circle",{class:"lmb",r:12},s);const i=el("g",{class:"ic"},s);i.innerHTML=IC[ic];
   if(showL){const t=el("text",{y:24,"text-anchor":"middle"},s);t.textContent=tr(n)}});
  /* airports: an arrow at the edge toward each airport */
  AIR.forEach(([n,la,lo,d])=>{const x0=X(lo),y0=Y(la);if(!inV(x0,y0,0))return;const x=sx(x0),y=sy(y0),w=tw(tr(n),11);const b=[x-w/2-14,y-12,x+w/2+14,y+12];if(!free(b))return;take(b);
   const G=g("air"),s=el("g",{transform:`translate(${x0} ${y0}) scale(${k})`},G);el("rect",{x:-w/2-14,y:-11,width:w+28,height:22,rx:11},s);
   const i=el("g",{class:"ic",transform:`translate(${-w/2-2} 0) scale(.75) rotate(${d==="nw"?-45:135})`},s);i.innerHTML=IC.plane;const t=el("text",{x:8,y:4,"text-anchor":"middle"},s);t.textContent=tr(n)});
  /* bridges */
  BR.forEach(([n,a,c])=>{const x0=(X(a[1])+X(c[1]))/2,y0=(Y(a[0])+Y(c[0]))/2;if(!inV(x0,y0,0)||(n==="پل گالاتا"&&v.w>maxW*.6))return;
   const x=sx(x0),y=sy(y0),w=tw(tr(n),10.5),b=[x+10,y-8,x+14+w,y+8];if(!free(b))return;take(b);
   const t=el("text",{class:"brl",x:14,y:4,transform:`translate(${x0} ${y0}) scale(${k})`},ov);t.textContent=tr(n)});
  /* seas and water names */
  SEA.forEach(([n,la,lo,rot,big])=>{const x0=X(lo),y0=Y(la);if(!inV(x0,y0,40))return;const x=sx(x0),y=sy(y0),w=tw(tr(n),big?15:12);
   const b=rot?[x-12,y-w/2,x+12,y+w/2]:[x-w/2,y-10,x+w/2,y+10];if(!free(b))return;take(b);
   const t=el("text",{class:big?"seaL":"wtr","text-anchor":"middle",transform:`translate(${x0} ${y0}) scale(${k}) rotate(${rot})`},ov);t.textContent=tr(n)});
  /* districts */
  DS.forEach(([n,la,lo])=>{const x0=X(lo),y0=Y(la);if(!inV(x0,y0,0))return;const x=sx(x0),y=sy(y0),w=tw(tr(n),11),b=[x-w/2,y-8,x+w/2,y+8];if(!free(b))return;take(b);
   const t=el("text",{class:"dsL","text-anchor":"middle",transform:`translate(${x0} ${y0}) scale(${k})`,y:4},ov);t.textContent=tr(n)});
  pinsG.forEach(G=>{ov.appendChild(G);G.onclick=()=>go(G.dataset.c);G.onkeydown=e=>{if(e.key==="Enter")go(G.dataset.c)}})}
 /* zoom around a point given in screen pixels */
 const zoomAt=(f,px,py)=>{const r=svg.getBoundingClientRect();px=px??r.width/2;py=py??r.height/2;const k=v.w/r.width,ux=v.x+px*k,uy=v.y+py*k;
  v.w*=f;clamp();const k2=v.w/r.width;v.x=ux-px*k2;v.y=uy-py*k2;clamp();req()};
 let anim=0;const glide=(tw2)=>{cancelAnimationFrame(anim);const a={...v},t0=performance.now();
  const st=t=>{const q=Math.min(1,(t-t0)/320),e=1-Math.pow(1-q,3);v.x=a.x+(tw2.x-a.x)*e;v.y=a.y+(tw2.y-a.y)*e;v.w=a.w+(tw2.w-a.w)*e;v.h=v.w*asp;paint();if(q<1)anim=requestAnimationFrame(st)};anim=requestAnimationFrame(st)};
 const target=(f)=>{const a={...v};zoomAt(f);const b={...v};Object.assign(v,a);return b};
 zb.onclick=e=>{const z=e.target.closest("button");if(!z)return;const d=z.dataset.z;
  if(d==="all"){const a={...v};v.w=maxW;v.h=v.w*asp;v.x=(W-v.w)/2;v.y=(H-v.h)/2;clamp();const b={...v};Object.assign(v,a);glide(b)}else glide(target(d==="in"?.7:1/.7))};
 svg.addEventListener("dblclick",e=>{e.preventDefault();const r=svg.getBoundingClientRect();zoomAt(.6,e.clientX-r.left,e.clientY-r.top)});
 svg.addEventListener("wheel",e=>{if(!(e.ctrlKey||e.metaKey||v.w<maxW-1))return;e.preventDefault();const r=svg.getBoundingClientRect();zoomAt(Math.exp(e.deltaY*.0022),e.clientX-r.left,e.clientY-r.top)},{passive:false});
 /* drag to move, two fingers to zoom; on phones an up-down swipe still scrolls the page (touch-action: pan-y) */
 const pts=new Map();let last=null,moved=0;
 svg.addEventListener("pointerdown",e=>{pts.set(e.pointerId,e);if(pts.size===1){moved=0;last=null}});
 svg.addEventListener("pointermove",e=>{if(!pts.has(e.pointerId))return;const p0=pts.get(e.pointerId);pts.set(e.pointerId,e);const r=svg.getBoundingClientRect(),k=v.w/r.width;
  if(pts.size===2){const [a,b]=[...pts.values()],d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);if(last)zoomAt(last/d,(a.clientX+b.clientX)/2-r.left,(a.clientY+b.clientY)/2-r.top);last=d;moved=9;return}
  const dx=e.clientX-p0.clientX,dy=e.clientY-p0.clientY;moved+=Math.abs(dx)+Math.abs(dy);
  if(e.buttons||e.pointerType!=="mouse"){v.x-=dx*k;v.y-=dy*k;clamp();req();if(moved>4)svg.classList.add("drag")}});
 const up=e=>{pts.delete(e.pointerId);if(pts.size<2)last=null;if(!pts.size)setTimeout(()=>{svg.classList.remove("drag");moved=0},60)};
 svg.addEventListener("pointerup",up);svg.addEventListener("pointercancel",up);svg.addEventListener("pointerleave",e=>{if(e.pointerType==="mouse")up(e)});
 svg.addEventListener("click",e=>{if(moved>6){e.stopPropagation();e.preventDefault()}},true);
 /* tap twice on a phone to zoom in */
 let lt=0;svg.addEventListener("pointerup",e=>{if(e.pointerType==="mouse")return;const n=Date.now();if(n-lt<300&&moved<6){const r=svg.getBoundingClientRect();zoomAt(.6,e.clientX-r.left,e.clientY-r.top)}lt=n});
 let rw=0,rh=0,touched=0;["pointerdown","wheel","dblclick"].forEach(t=>svg.addEventListener(t,()=>touched=1,{passive:true}));zb.addEventListener("click",()=>touched=1,true);
 const ro=new ResizeObserver(()=>{const r=svg.getBoundingClientRect();if(!r.width||Math.abs(r.width-rw)<2&&Math.abs(r.height-rh)<2)return;rw=r.width;rh=r.height;if(!v||!touched)start();else{fit();clamp()}paint()});if(box._ro)box._ro.disconnect();box._ro=ro;ro.observe(svg);
}
})();
