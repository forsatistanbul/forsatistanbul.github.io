/* 360° viewer for projects. Loaded only when someone opens it (js/app.js project window, js/admin-projects.js form).
   Three kinds of view, best one first. All fill the whole screen:
   - pano:  real 360° photos (equirectangular, 2:1), one per place, with doors (hotspots) between places.
   - tour:  an outside virtual tour (Matterport, Kuula…) in a frame.
   - rooms: a normal wide photo of a room plus its depth map (not used here). The visitor stands inside the
            photo: turning, leaning and stepping forward move near things more than far things. Nothing is invented,
            so one can only look as far as the photo goes, and the note on screen says so.
   Texts come in through o.F(fa,en), so all site languages work. */
(function(){
const RAD=Math.PI/180;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const near=(a,b)=>a+Math.round((b-a)/360)*360;                    // the turn equal to a that is closest to b
const CSS=`.v3{position:fixed;inset:0;z-index:100000;background:#03151d;color:#fff;overflow:hidden;font-family:inherit;animation:v3in .35s ease both;user-select:none;-webkit-user-select:none}
@keyframes v3in{from{opacity:0}}
.v3 button,.v3 a{font:inherit;color:#fff;cursor:pointer}
.v3 :focus-visible{outline:3px solid #5fe0d3;outline-offset:2px}
.v3 [hidden]{display:none!important}
.v3v{position:absolute;inset:0;touch-action:none;cursor:grab;overflow:hidden;direction:ltr}.v3v:active{cursor:grabbing}
.v3gl{position:absolute;inset:0;width:100%;height:100%;transition:opacity .3s}
.v3h{position:absolute;left:0;top:0;border:0;background:none;padding:6px;display:grid;justify-items:center;gap:6px}
.v3h i{width:52px;height:52px;border-radius:50%;background:rgba(255,255,255,.92);color:#06303a;display:grid;place-items:center;box-shadow:0 0 0 8px rgba(255,255,255,.25),0 6px 22px rgba(0,0,0,.4)}
.v3h span{background:rgba(3,21,29,.8);border-radius:99px;padding:3px 12px;font-size:14px;white-space:nowrap}
.v3t{position:absolute;top:0;inset-inline:0;padding:calc(10px + env(safe-area-inset-top)) 12px 26px;display:flex;align-items:flex-start;gap:8px;background:linear-gradient(rgba(3,21,29,.8),transparent);pointer-events:none}
.v3t>*{pointer-events:auto}.v3t .v3ti{flex:1;min-width:0;padding-top:1px;pointer-events:none}.v3ti b{display:block;font-size:16px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.v3ti small{display:block;color:#c9e2e6;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.v3b{min-width:44px;height:44px;border-radius:22px;border:1px solid rgba(255,255,255,.28);background:rgba(3,21,29,.62);display:inline-flex;align-items:center;justify-content:center;gap:7px;padding:0 11px;font-size:14px!important;font-weight:700;text-decoration:none;white-space:nowrap;flex:none}
.v3b.on{background:#5fe0d3;color:#06303a!important;border-color:#5fe0d3}.v3b.wa{background:#13763b;border-color:#13763b}
.v3d{position:absolute;bottom:0;inset-inline:0;padding:30px 12px calc(12px + env(safe-area-inset-bottom));background:linear-gradient(transparent,rgba(3,21,29,.9));display:grid;gap:9px;justify-items:center;pointer-events:none}.v3d>*{pointer-events:auto}
.v3r{display:flex;gap:8px;align-items:center;justify-content:center;flex-wrap:wrap}
.v3s{display:flex;gap:7px;max-width:100%;overflow-x:auto;padding:3px;scrollbar-width:none}.v3s::-webkit-scrollbar{display:none}
.v3s button{flex:none;position:relative;height:52px;min-width:86px;border-radius:10px;border:2px solid rgba(255,255,255,.35);background:#06303a center/cover;padding:0 10px;font-size:13px;font-weight:700;overflow:hidden;text-shadow:0 0 4px #000,0 1px 8px #000}
.v3s button.on{border-color:#5fe0d3}
.v3sd{position:absolute;top:50%;transform:translateY(-50%);display:grid;justify-items:center;gap:6px;border:0;background:none;padding:8px;max-width:120px;font-size:13px!important;font-weight:700;text-shadow:0 1px 5px #000}
.v3sd i{width:52px;height:52px;border-radius:50%;background:rgba(3,21,29,.6);border:1px solid rgba(255,255,255,.45);display:grid;place-items:center}.v3sd:hover i{background:#5fe0d3;color:#06303a}
.v3sd span{background:rgba(3,21,29,.72);border-radius:12px;padding:3px 10px;line-height:1.5}
.v3sd.l{left:6px}.v3sd.r{right:6px}
.v3o{margin:0;max-width:640px;text-align:center;color:#c9e2e6;font-size:12.5px;line-height:1.6;pointer-events:none!important}
.v3m{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);background:rgba(3,21,29,.8);border-radius:16px;padding:14px 20px;text-align:center;pointer-events:none;max-width:80vw;line-height:1.7}
.v3m.hint{animation:v3h 4s ease both}@keyframes v3h{0%{opacity:0}12%,75%{opacity:1}100%{opacity:0;visibility:hidden}}
.v3if{position:absolute;inset:0;width:100%;height:100%;border:0;padding-top:calc(64px + env(safe-area-inset-top));box-sizing:border-box}
.v3x{position:absolute;left:50%;top:50%;width:30px;height:30px;margin:-15px;border:2px solid #5fe0d3;border-radius:50%;pointer-events:none;box-shadow:0 0 0 2px rgba(0,0,0,.4)}
@media(max-width:600px){.v3b.lbl span{display:none}.v3o{font-size:12px}.v3ti b{font-size:15px}}
@media(prefers-reduced-motion:reduce){.v3,.v3m.hint{animation:none}.v3m.hint{display:none}.v3gl{transition:none}}`;
const SV=d=>`<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC={x:SV('<path d="M6 6l12 12M18 6 6 18"/>'),l:SV('<path d="m15 5-7 7 7 7"/>'),r:SV('<path d="m9 5 7 7-7 7"/>'),
 g:SV('<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M3 9v6M21 9v6"/>'),d:SV('<path d="M12 19V6M6 12l6-6 6 6"/>')};
const VS="attribute vec2 a;varying vec2 v;void main(){v=a;gl_Position=vec4(a,0.,1.);}";
const FS="precision highp float;varying vec2 v;uniform sampler2D t;uniform vec2 s;uniform vec2 c;void main(){vec3 d=normalize(vec3(v*s,-1.));float p=c.y,y=c.x;d=vec3(d.x,d.y*cos(p)-d.z*sin(p),d.y*sin(p)+d.z*cos(p));d=vec3(d.x*cos(y)-d.z*sin(y),d.y,d.x*sin(y)+d.z*cos(y));gl_FragColor=texture2D(t,vec2(fract(.5+atan(d.x,-d.z)/6.2831853),.5-asin(clamp(d.y,-1.,1.))/3.1415927));}";
/* Rooms: walk along each ray from near to far until it meets the depth map (w = 1/distance; 1 = nearest, .16 = farthest) */
const FR="precision highp float;varying vec2 v;uniform sampler2D t;uniform sampler2D z;uniform vec2 s;uniform vec2 c;uniform vec3 e;uniform vec2 h;vec2 q(vec2 d,float w){return (e.xy+d*(1./w-e.z))*w/h*vec2(.5,-.5)+.5;}float g(vec2 p){return .16+.84*texture2D(z,clamp(p,0.,1.)).r;}void main(){vec3 d=normalize(vec3(v*s,-1.));float p=c.y,y=c.x;d=vec3(d.x,d.y*cos(p)-d.z*sin(p),d.y*sin(p)+d.z*cos(p));d=vec3(d.x*cos(y)-d.z*sin(y),d.y,d.x*sin(y)+d.z*cos(y));vec2 r=d.xy/-d.z;float a=1.,b=1.;for(int i=0;i<40;i++){b=1.-.021*float(i);if(g(q(r,b))>=b)break;a=b;}for(int i=0;i<5;i++){float m=(a+b)*.5;if(g(q(r,m))>=m)b=m;else a=m;}gl_FragColor=vec4(texture2D(t,clamp(q(r,b),0.,1.)).rgb,1.);}";
let OPEN=null;

/* o: {code,title,sub,rooms[{u,d,n,e}],panos[{id,n,e,u,y,h:[{t,y,p}]}],tour,F,name(pano),wa,edit,onClose} */
function open(o){
 if(OPEN)OPEN();
 const F=o.F,mo=matchMedia("(prefers-reduced-motion: reduce)").matches,touch=matchMedia("(pointer: coarse)").matches;
 const panos=o.panos||[],rooms=o.rooms||[],kinds=[panos.length&&"pano",o.tour&&"tour",!o.edit&&rooms.length&&"rooms"].filter(Boolean);
 if(!kinds.length)return;
 if(!document.getElementById("v3css")){const s=document.createElement("style");s.id="v3css";s.textContent=CSS;document.head.appendChild(s)}
 const KN={pano:F("۳۶۰ واقعی","Real 360°"),tour:F("تور مجازی","Virtual tour"),rooms:F("داخل عکس‌ها","Inside the photos")};
 const el=document.createElement("div");el.className="v3";el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-label",F("نمای ۳۶۰ درجه","360° view")+" "+o.code);
 el.innerHTML=`<div class="v3v"></div><div class="v3t"><button class="v3b" data-a="x" aria-label="${F("بستن","Close")}">${IC.x}</button><div class="v3ti"><b>${esc(o.title)}</b><small>${esc(o.sub||o.code)}</small></div>
 <button class="v3b lbl" data-a="g" aria-pressed="false" aria-label="${F("چرخش با حرکت گوشی","Turn by moving the phone")}" hidden>${IC.g}<span>${F("چرخش با گوشی","Move phone")}</span></button>${o.wa?`<a class="v3b wa" target="_blank" rel="noopener" href="${esc(o.wa)}">${F("واتساپ","WhatsApp")}</a>`:""}</div>
 <div class="v3d"><div class="v3r v3k"${kinds.length<2?" hidden":""}>${kinds.map(k=>`<button class="v3b" data-k="${k}">${KN[k]}</button>`).join("")}</div>
 <div class="v3r v3e" hidden></div><div class="v3s"></div><p class="v3o"></p></div><button class="v3sd l" data-a="l"><i>${IC.l}</i><span dir="auto"></span></button><button class="v3sd r" data-a="r"><i>${IC.r}</i><span dir="auto"></span></button>`;
 const $=q=>el.querySelector(q),view=$(".v3v"),strip=$(".v3s"),note=$(".v3o"),ebar=$(".v3e"),sdL=$(".v3sd.l"),sdR=$(".v3sd.r"),gyB=$('[data-a="g"]');
 const last=document.activeElement,others=[...document.body.children].filter(x=>!x.inert&&!/^(SCRIPT|STYLE)$/.test(x.tagName));
 document.body.appendChild(el);others.forEach(x=>x.inert=true);
 let W=1,H=1,f=1,kind="",hinted=false,dead=false,raf=0,prev=0,cur=0,idle=!mo;
 const v={yaw:0,pitch:0,z:0,fov:75},to={...v};      // what is on screen, and where it is heading
 let S=null;                                                 // the active view: {draw,size,go,tap,drag,…}

 /* ---- drawing: runs only while something moves ---- */
 function wake(){if(!raf&&!dead)raf=requestAnimationFrame(tick)}
 function tick(t){raf=0;if(dead||!S)return;const dt=Math.min(.05,(t-(prev||t))/1000);prev=t;
  let mv=idle&&S.sway;const k=mo?1:1-Math.exp(-dt*(drag||gy?16:4.5));
  for(const p in to){const d=to[p]-v[p];if(Math.abs(d)>(p==="z"?.0006:.02)){v[p]+=d*k;mv=true}else v[p]=to[p]}
  S.draw(idle&&S.sway?t/1000:0);if(mv||drag)wake();else prev=0}
 function size(){W=view.clientWidth||1;H=view.clientHeight||1;if(S){S.size();wake()}}
 const stop=()=>{idle=false};
 function msg(t,hint){view.querySelectorAll(".v3m").forEach(x=>x.remove());if(!t)return;const d=document.createElement("div");d.className="v3m"+(hint?" hint":"");d.dir="auto";d.textContent=t;d.setAttribute("role","status");view.appendChild(d)}
 function mark(){const L=kind==="pano"?panos:kind==="rooms"?rooms:[],n=kind==="pano"&&(L[cur].h||[]).length&&!o.edit?0:L.length;sdL.hidden=n<2||n===2&&cur===0;sdR.hidden=n<2||n===2&&cur===1;if(n>1){const a=o.name(L[(cur-1+n)%n]),b=o.name(L[(cur+1)%n]);sdL.lastElementChild.textContent=a;sdR.lastElementChild.textContent=b;sdL.setAttribute("aria-label",F("محل قبلی","Previous place")+": "+a);sdR.setAttribute("aria-label",F("محل بعدی","Next place")+": "+b)}
  strip.querySelectorAll("button").forEach((b,i)=>{b.classList.toggle("on",i===cur);b.setAttribute("aria-current",i===cur);if(i===cur)strip.scrollTo({left:b.offsetLeft-(strip.clientWidth-b.offsetWidth)/2,behavior:mo?"auto":"smooth"})})}

 /* ---- shared WebGL set-up ---- */
 function glInit(cv,fs,names){const gl=cv.getContext("webgl",{antialias:false});if(!gl)return null;
  const sh=(t,x)=>{const q=gl.createShader(t);gl.shaderSource(q,x);gl.compileShader(q);return q},pr=gl.createProgram();
  gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return null;gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const a=gl.getAttribLocation(pr,"a");gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
  const U={};names.forEach(n=>U[n]=gl.getUniformLocation(pr,n));
  const tex=unit=>{gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]].forEach(x=>gl.texParameteri(gl.TEXTURE_2D,x[0],x[1]))};
  const put=(unit,src)=>{gl.activeTexture(gl.TEXTURE0+unit);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,src)};
  return{gl,U,tex,put,free(){const x=gl.getExtension("WEBGL_lose_context");if(x)x.loseContext()}}}
 const noGL=()=>{S=null;msg(F("مرورگر شما نمای ۳۶۰ را پشتیبانی نمی‌کند.","Your browser does not support 360° view."))};

 /* ---- standing inside a photo ---- */
 function roomsV(){
  view.innerHTML='<canvas class="v3gl"></canvas>';const cv=view.firstChild,G=glInit(cv,FR,["t","z","s","c","e","h"]);if(!G)return noGL();
  const{gl,U}=G;G.tex(0);G.tex(1);gl.uniform1i(U.t,0);gl.uniform1i(U.z,1);
  let ready=false,req=0,hx=.9,hy=.5,sy=.35;const NEAR=.08,FAR=.28,LEAN=.05,cache={};
  const img=u=>cache[u]||(cache[u]=new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>{delete cache[u];no()};i.src=u}));
  const lean=(y,p)=>[Math.sin(y*RAD)*LEAN*4,Math.sin(p*RAD)*LEAN*2];
  /* does every corner of the screen still land inside the photo (for the farthest things)? */
  function inside(yaw,pitch){const cp=Math.cos(pitch*RAD),sp=Math.sin(pitch*RAD),c=Math.cos(yaw*RAD),q=Math.sin(yaw*RAD),sx=sy*W/H,[ex,ey]=lean(yaw,pitch);
   for(const X of[-sx,sx])for(const Y of[-sy,sy]){const y=Y*cp+sp,z=Y*sp-cp,x=X*c-z*q,z2=X*q+z*c;if(z2>-.05||Math.abs(x/-z2+ex*.16)>hx||Math.abs(y/-z2+ey*.16)>hy)return false}return true}
  function look(yaw,pitch){yaw=clamp(yaw,-70,70);pitch=clamp(pitch,-50,50);if(!inside(yaw,pitch)){   // slide along the edge of the photo
    const lim=(f,a,b)=>{for(let i=0;i<12;i++){const m=(a+b)/2;f(m)?a=m:b=m}return a};
    pitch=inside(0,pitch)?pitch:lim(p=>inside(0,p),0,pitch);yaw=lim(y=>inside(y,pitch),0,yaw)}to.yaw=yaw;to.pitch=pitch}
  async function show(i,walk){const my=++req,P=rooms[i];cur=i;mark();
   if(walk&&ready&&!mo){to.z=FAR;wake()}
   const slow=setTimeout(()=>my===req&&!dead&&msg(F("در حال بارگذاری…","Loading…")),500);
   try{const[a,b]=await Promise.all([img(P.u),img(P.d),walk&&!mo?new Promise(r=>setTimeout(r,260)):0]);clearTimeout(slow);if(dead||my!==req||kind!=="rooms")return;
    cv.style.opacity=0;if(walk&&!mo)await new Promise(r=>setTimeout(r,280));if(dead||my!==req||kind!=="rooms")return;
    G.put(0,a);G.put(1,b);msg("");const r=a.naturalWidth/a.naturalHeight;hx=Math.tan((r>1.45?42:38)*RAD);hy=hx/r;gl.uniform2f(U.h,hx,hy);ready=true;fit();
    v.yaw=mo?0:-6;v.pitch=0;v.z=0;look(0,0);to.z=NEAR;cv.style.opacity=1;wake();
    if(!hinted){hinted=true;msg(touch?F("با انگشت بگیر و بچرخ، با دو انگشت برو جلو","Drag to look around, pinch to step forward"):F("با موس بگیر و بچرخ، با اسکرول برو جلو","Drag to look around, scroll to step forward"),true)}
    [1,-1].forEach(k=>{const n=rooms[(i+k+rooms.length)%rooms.length];img(n.u).catch(()=>{});img(n.d).catch(()=>{})})}
   catch(e){clearTimeout(slow);if(my===req&&!dead){to.z=NEAR;msg(F("این عکس باز نشد. اینترنت را چک کنید و دوباره بزنید.","This picture did not open. Check your connection and try again."))}}}
  function fit(){sy=.74*Math.min(hy,hx*H/W);f=H/2/sy}
  strip.innerHTML=rooms.map((p,i)=>`<button data-s="${i}" dir="auto" style="background-image:linear-gradient(rgba(3,21,29,.35),rgba(3,21,29,.35)),url('${esc(p.th||p.u)}')">${esc(o.name(p))}</button>`).join("");
  note.textContent=F("این نما از عکس خود پروژه ساخته شده است؛ تا لبهٔ عکس می‌شود چرخید.","This view is made from the project's own photo; you can look as far as the photo goes.");
  S={sway:true,size(){const d=Math.min(devicePixelRatio||1,touch?1.6:2);cv.width=W*d;cv.height=H*d;gl.viewport(0,0,cv.width,cv.height);if(ready){fit();look(to.yaw,to.pitch)}},
   draw(t){if(!ready)return;const l=lean(v.yaw,v.pitch),a=t?Math.min(1,.4+.6*Math.abs(Math.sin(t*.1))):0;gl.uniform2f(U.s,sy*W/H,sy);gl.uniform2f(U.c,v.yaw*RAD,v.pitch*RAD);gl.uniform3f(U.e,l[0]+a*.07*Math.sin(t*.7),l[1]+a*.02*Math.sin(t*.45),v.z);gl.drawArrays(gl.TRIANGLES,0,3)},
   drag(dx,dy){look(to.yaw-dx/f/RAD,to.pitch+dy/f/RAD)},look(yaw,p){look(near(yaw,0),p)},tap(){},zoom(d){to.z=clamp(to.z+(d<0?.06:-.06),0,FAR)},step(d){show((cur+d+rooms.length)%rooms.length,true)},go(i){if(i!==cur)show(i,true)},free:G.free};
  S.size();show(clamp(o.start||0,0,rooms.length-1));
  cv.addEventListener("webglcontextlost",e=>{e.preventDefault();if(!dead&&kind==="rooms")set("rooms")})}

 /* ---- real 360° photos ---- */
 function pano(){
  view.innerHTML=`<canvas class="v3gl"></canvas><div class="v3hs"></div>${o.edit?'<div class="v3x"></div>':""}`;
  const cv=view.querySelector("canvas"),hs=view.querySelector(".v3hs"),G=glInit(cv,FS,["s","c"]);
  if(!G){if(kinds.includes("rooms")){kinds.splice(kinds.indexOf("pano"),1);$('[data-k="pano"]').remove();return set("rooms")}return noGL()}
  const{gl,U:{s:uS,c:uC}}=G;G.tex(0);
  const max=Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE),touch?4096:8192);let ready=false,req=0;
  function doors(){const P=panos[cur];hs.innerHTML=(P.h||[]).map((h,i)=>{const t=panos.find(x=>x.id===h.t);return t?`<button class="v3h" data-h="${i}"><i>${IC.d}</i><span dir="auto">${esc(o.name(t))}</span></button>`:""}).join("")}
  function show(i,yaw){const my=++req,P=panos[i];stop();cur=i;mark();ready=false;hs.innerHTML="";cv.style.opacity=0;msg(F("در حال بارگذاری…","Loading…"));
   if(o.edit)ed();
   const im=new Image();if(/^https?:/.test(P.u))im.crossOrigin="anonymous";
   im.onload=()=>{if(dead||my!==req||kind!=="pano")return;let src=im;const s=Math.min(1,max/im.naturalWidth);
    try{if(s<1){src=document.createElement("canvas");src.width=im.naturalWidth*s|0;src.height=im.naturalHeight*s|0;src.getContext("2d").drawImage(im,0,0,src.width,src.height)}
     G.put(0,src)}catch(e){return im.onerror()}
    ready=true;msg("");to.yaw=v.yaw=yaw==null?+P.y||0:yaw;to.pitch=v.pitch=0;v.fov=mo?75:58;to.fov=75;doors();cv.style.opacity=1;wake()};
   im.onerror=()=>{if(my===req&&!dead)msg(F("این عکس باز نشد. اینترنت را چک کنید و دوباره بزنید.","This picture did not open. Check your connection and try again."))};im.src=P.u}
  strip.innerHTML=panos.map((p,i)=>`<button data-s="${i}" dir="auto">${esc(o.name(p))}</button>`).join("");
  note.textContent=o.edit?"":F("تصویر ۳۶۰ درجهٔ واقعی از خود پروژه","A real 360° picture of the project");v.z=to.z=0;
  S={size(){const d=Math.min(devicePixelRatio||1,2);cv.width=W*d;cv.height=H*d;gl.viewport(0,0,cv.width,cv.height)},
   draw(){if(!ready)return;const t=Math.tan(v.fov/2*RAD),m=Math.max(W,H);f=m/2/t;gl.uniform2f(uS,W/2/f,H/2/f);gl.uniform2f(uC,v.yaw*RAD,v.pitch*RAD);gl.drawArrays(gl.TRIANGLES,0,3);
    const P=panos[cur];hs.querySelectorAll(".v3h").forEach(b=>{const h=P.h[+b.dataset.h],y=(h.y-v.yaw)*RAD,p=h.p*RAD,q=v.pitch*RAD,X=Math.sin(y)*Math.cos(p),Y0=Math.sin(p),Z0=-Math.cos(y)*Math.cos(p),Y=Y0*Math.cos(q)+Z0*Math.sin(q),Z=Z0*Math.cos(q)-Y0*Math.sin(q);
     const on=Z<-.05;b.style.visibility=on?"":"hidden";if(on)b.style.transform=`translate(${W/2-X/Z*f}px,${H/2+Y/Z*f}px) translate(-50%,-32px)`})},
   drag(dx,dy){to.yaw-=dx/f/RAD;to.pitch=clamp(to.pitch+dy/f/RAD,-85,85)},look(yaw,p){to.yaw=near(yaw,to.yaw);to.pitch=clamp(p,-85,85)},
   tap(e){const b=e&&e.closest(".v3h");if(!b)return;const h=panos[cur].h[+b.dataset.h];if(o.edit){panos[cur].h.splice(+b.dataset.h,1);doors();ed();wake();return}show(panos.findIndex(x=>x.id===h.t))},
   zoom(d){to.fov=clamp(to.fov+(d>0?6:-6),35,90)},step(d){show((cur+d+panos.length)%panos.length)},go:show,free:G.free};
  /* panel only: put doors between places, choose the first look */
  function ed(){ebar.hidden=false;const P=panos[cur],un=panos.filter(x=>x!==P&&!(P.h||[]).some(h=>h.t===x.id));
   ebar.innerHTML=`<button class="v3b" data-y0>شروع نگاه از همین سمت</button>${un.map(x=>`<button class="v3b" data-to="${esc(x.id)}">＋ در به «${esc(o.name(x))}»</button>`).join("")}`;
   note.textContent="دایرهٔ فیروزه‌ای وسط صفحه را روی در یا راهرو ببر و دکمهٔ آن محل را بزن. برای پاک کردن هر در، روی خودش بزن. آخرش ببند و «ذخیره روی سایت» را بزن.";
   ebar.onclick=e=>{const y=((to.yaw%360)+360)%360;if(!ready)return;if(e.target.closest("[data-y0]")){P.y=Math.round(y);e.target.closest("button").classList.add("on");return}const b=e.target.closest("[data-to]");if(b){(P.h=P.h||[]).push({t:b.dataset.to,y:+y.toFixed(1),p:+to.pitch.toFixed(1)});doors();ed();wake()}}}
  S.size();show(clamp(o.start||0,0,panos.length-1));
  cv.addEventListener("webglcontextlost",e=>{e.preventDefault();if(!dead&&kind==="pano")set("pano")});}

 /* ---- outside tour ---- */
 function tour(){view.innerHTML="";const i=document.createElement("iframe");i.className="v3if";i.title=F("تور مجازی","Virtual tour");i.allow="fullscreen; gyroscope; accelerometer; magnetometer; xr-spatial-tracking";i.setAttribute("sandbox","allow-scripts allow-same-origin allow-popups allow-forms");i.referrerPolicy="strict-origin-when-cross-origin";i.src=o.tour;view.appendChild(i);strip.innerHTML="";note.textContent="";S=null}

 function set(k){if(S&&S.free)S.free();S=null;kind=k;cur=0;idle=!mo;msg("");ebar.hidden=true;
  el.querySelectorAll("[data-k]").forEach(b=>{b.classList.toggle("on",b.dataset.k===k);b.setAttribute("aria-pressed",b.dataset.k===k)});
  W=view.clientWidth||1;H=view.clientHeight||1;({rooms:roomsV,pano,tour})[k]();if(kind!==k)return;
  const n=k==="tour"?0:k==="pano"?panos.length:rooms.length;strip.hidden=n<2;
  gyB.hidden=!(touch&&S&&"DeviceOrientationEvent" in window&&isSecureContext);if(!S&&gy)gyro();
  size();mark()}

 /* ---- touch, mouse, wheel, keys ---- */
 let drag=null,pin=0;const pts=new Map();
 const dist=()=>{const[a,b]=[...pts.values()];return Math.hypot(a.x-b.x,a.y-b.y)};
 view.addEventListener("pointerdown",e=>{if(!S||e.button>0)return;stop();pts.set(e.pointerId,{x:e.clientX,y:e.clientY});try{view.setPointerCapture(e.pointerId)}catch(x){}
  if(pts.size===1)drag={x:e.clientX,y:e.clientY,m:0,el:e.target};else if(pts.size===2){pin=dist();drag&&(drag.m=99)}wake()});
 view.addEventListener("pointermove",e=>{const p=pts.get(e.pointerId);if(!p||!S||!drag)return;p.x=e.clientX;p.y=e.clientY;
  if(pts.size===2){const d=dist();if(Math.abs(d-pin)>34){S.zoom(pin-d);pin=d;wake()}return}
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;drag.m+=Math.abs(dx)+Math.abs(dy);if(drag.m>6){if(gy)gy.o=(gy.o||0)-dx/f/RAD;S.drag(dx,dy);wake()}});
 const up=e=>{if(!pts.delete(e.pointerId))return;if(pts.size){const p=[...pts.values()][0];if(drag){drag.x=p.x;drag.y=p.y}return}const d=drag;drag=null;if(d&&d.m<=6&&e.type==="pointerup"&&S)S.tap(d.el);wake()};
 view.addEventListener("pointerup",up);view.addEventListener("pointercancel",up);
 view.addEventListener("click",e=>{if(e.detail===0&&S)S.tap(e.target)});        // keyboard "click" on a door
 let wh=0;view.addEventListener("wheel",e=>{if(!S)return;e.preventDefault();const n=Date.now();if(n-wh<40)return;wh=n;stop();S.zoom(e.deltaY);wake()},{passive:false});
 el.addEventListener("click",e=>{const k=e.target.closest("[data-k]");if(k){set(k.dataset.k);return}const s=e.target.closest("[data-s]");if(s&&S){S.go(+s.dataset.s);return}
  const a=e.target.closest("[data-a]");if(!a)return;const x=a.dataset.a;if(x==="x")close();else if(x==="g")gyro();else if(S){stop();x==="l"?S.step(-1):S.step(1);wake()}});
 const key=e=>{if(e.key==="Escape"){e.preventDefault();e.stopImmediatePropagation();close();return}
  const d={ArrowLeft:[40,0],ArrowRight:[-40,0],ArrowUp:[0,40],ArrowDown:[0,-40]}[e.key];if(d){e.preventDefault();e.stopImmediatePropagation();if(S){stop();S.drag(d[0]*2,d[1]*2);wake()}}
  else if(S&&(e.key==="+"||e.key==="=")){S.zoom(-1);wake()}else if(S&&e.key==="-"){S.zoom(1);wake()}};
 addEventListener("keydown",key,true);addEventListener("resize",size);

 /* ---- turning with the phone itself ---- */
 let gy=null;
 function ori(e){if(e.alpha==null||!gy||!S)return;const a=e.alpha*RAD,b=e.beta*RAD,g=e.gamma*RAD;   // where the back of the phone points
  const x=-(Math.cos(a)*Math.sin(g)+Math.sin(a)*Math.sin(b)*Math.cos(g)),y=-(Math.sin(a)*Math.sin(g)-Math.cos(a)*Math.sin(b)*Math.cos(g)),z=-Math.cos(b)*Math.cos(g);
  const hd=Math.atan2(x,y)/RAD;if(gy.h==null){gy.h=hd;gy.o=to.yaw}if(drag&&drag.m>6)return;S.look(gy.o+near(hd,gy.h)-gy.h,Math.asin(clamp(z,-1,1))/RAD);wake()}
 async function gyro(){if(gy){gy=null;removeEventListener("deviceorientation",ori)}else{try{const D=window.DeviceOrientationEvent;if(D.requestPermission&&await D.requestPermission()!=="granted")return}catch(e){return}if(dead)return;stop();gy={h:null,o:0};addEventListener("deviceorientation",ori)}
  gyB.classList.toggle("on",!!gy);gyB.setAttribute("aria-pressed",!!gy)}

 /* ---- closing: ✕, Escape or the phone's back button ---- */
 let hist=false;try{history.pushState({...(history.state||{}),v360:1},"");hist=true}catch(e){}
 const pop=()=>{hist=false;close()};addEventListener("popstate",pop);
 function close(){if(dead)return;dead=true;OPEN=null;cancelAnimationFrame(raf);if(S&&S.free)S.free();gy=null;removeEventListener("deviceorientation",ori);removeEventListener("keydown",key,true);removeEventListener("resize",size);removeEventListener("popstate",pop);
  others.forEach(x=>x.inert=false);el.remove();if(last&&last.isConnected)last.focus({preventScroll:true});if(hist&&history.state&&history.state.v360)history.back();o.onClose&&o.onClose()}
 OPEN=close;set(kinds[0]);if(!gyB.hidden&&!mo&&!o.edit&&!DeviceOrientationEvent.requestPermission)gyro();$('[data-a="x"]').focus({preventScroll:true})}
window.FI360={open};
})();
