/* Day / night switch with a short graphic moment.
   The new theme spreads in a circle from the button (View Transitions where the browser has them,
   a soft colour fade elsewhere) while a sun rises or a moon with stars appears in the middle.
   Used by the main site (js/app.js) and the standalone pages (tools/static-theme.js).
   window.fiThemeSwap(button, apply, toDay): apply() switches the theme classes; toDay says which way. */
(function(){
"use strict";
if(window.fiThemeSwap)return;
var d=document.documentElement,cur=null,ov=null,tm=0,styled=false;
var LB={fa:["حالت روز","حالت شب"],en:["Day mode","Night mode"],tr:["Gündüz modu","Gece modu"],ar:["الوضع النهاري","الوضع الليلي"],zh:["日间模式","夜间模式"]};
var CSS=
"::view-transition-old(root),::view-transition-new(root){animation:none;mix-blend-mode:normal}"+
"html.tfx-vt::view-transition-new(root){animation:tfxR .8s cubic-bezier(.55,.06,.3,1) both}"+
"@keyframes tfxR{from{clip-path:circle(0 at var(--tfx-x) var(--tfx-y))}to{clip-path:circle(var(--tfx-r) at var(--tfx-x) var(--tfx-y))}}"+
"::view-transition-group(tfx),::view-transition-old(tfx),::view-transition-new(tfx){animation:none}"+
"::view-transition-old(tfx){display:none}"+
"#tfx{position:fixed;inset:0;z-index:2147483000;pointer-events:none;display:grid;place-items:center;view-transition-name:tfx}"+
"#tfx .sc{position:relative;width:170px;height:170px;animation:tfxIn 1.5s cubic-bezier(.3,.7,.3,1) both;will-change:transform,opacity}"+
"#tfx.night .sc{animation-name:tfxDn}"+
"@keyframes tfxIn{0%{opacity:0;transform:translateY(70px) scale(.6)}28%{opacity:1;transform:translateY(0) scale(1)}72%{opacity:1;transform:translateY(0) scale(1)}100%{opacity:0;transform:translateY(-24px) scale(1.06)}}"+
"@keyframes tfxDn{0%{opacity:0;transform:translateY(-60px) scale(.6) rotate(-25deg)}28%{opacity:1;transform:none}72%{opacity:1;transform:none}100%{opacity:0;transform:translateY(20px) scale(1.04)}}"+
"#tfx .gl{position:absolute;inset:-60px;border-radius:50%;background:radial-gradient(circle,rgba(233,185,73,.5),rgba(233,185,73,.14) 42%,transparent 68%)}"+
"#tfx .sc:before{content:\"\";position:absolute;inset:-14px;border-radius:50%;background:rgba(255,255,255,.55);box-shadow:0 20px 60px -20px rgba(11,36,51,.45)}"+
"#tfx.night .sc:before{background:rgba(4,18,27,.6)}"+
"#tfx.night .gl{background:radial-gradient(circle,rgba(120,200,220,.38),rgba(44,196,182,.1) 45%,transparent 70%)}"+
"#tfx svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}"+
"#tfx .ry{transform-origin:75px 75px;animation:tfxSp 1.5s cubic-bezier(.2,.6,.3,1) both}"+
"@keyframes tfxSp{from{transform:rotate(-70deg) scale(.6);opacity:0}40%{opacity:1}to{transform:rotate(20deg) scale(1);opacity:1}}"+
"#tfx .st{transform-box:fill-box;transform-origin:center;animation:tfxTw .9s ease-in-out both}"+
"@keyframes tfxTw{0%{opacity:0;transform:scale(.2)}50%{opacity:1;transform:scale(1.15)}100%{opacity:.85;transform:scale(1)}}"+
"#tfx .lb{position:absolute;top:100%;left:50%;transform:translateX(-50%);margin-top:18px;white-space:nowrap;font-weight:700;font-size:15px;line-height:1;padding:9px 16px;border-radius:999px;background:rgba(4,18,27,.62);color:#fff;box-shadow:0 10px 30px -12px rgba(0,0,0,.5)}"+
"#tfx.day .lb{background:rgba(255,255,255,.88);color:#0b2433;border:1px solid rgba(11,36,51,.1)}"+
"html.tfx-soft::view-transition-new(root){animation:tfxF .55s ease both}@keyframes tfxF{from{opacity:0}to{opacity:1}}"+
"html.tfx-soft #tfx .sc,#tfx.soft .sc{animation:tfxFd 1.4s ease both!important}@keyframes tfxFd{0%{opacity:0}25%{opacity:1}75%{opacity:1}100%{opacity:0}}"+
"html.tfx-soft #tfx .ry,html.tfx-soft #tfx .st,#tfx.soft .ry,#tfx.soft .st,#tfx.soft .vl i{animation:none}"+
"#tfx .vl{position:absolute;inset:0;animation:tfxV 1.5s ease both!important;background:radial-gradient(circle at 50% 46%,rgba(255,255,255,.5),rgba(214,242,238,.28) 38%,rgba(214,242,238,.08) 70%,transparent)}"+
"#tfx.night .vl{background:radial-gradient(circle at 50% 46%,rgba(4,18,27,.2),rgba(4,18,27,.5) 55%,rgba(4,18,27,.62))}"+
"@keyframes tfxV{0%{opacity:0}30%{opacity:1}68%{opacity:1}100%{opacity:0}}"+
"#tfx .vl i{position:absolute;width:3px;height:3px;border-radius:50%;background:#fff;box-shadow:0 0 6px 1px rgba(160,240,232,.8);animation:tfxTw 1.1s ease-in-out both}"+
"@media(max-width:600px){#tfx .sc{width:130px;height:130px}}";
var SUN='<div class="gl"></div><svg viewBox="0 0 150 150"><defs><radialGradient id="tfxS" cx="40%" cy="38%" r="70%"><stop offset="0" stop-color="#fbe3a2"/><stop offset=".55" stop-color="#e9b949"/><stop offset="1" stop-color="#c98f22"/></radialGradient></defs>'+
 '<g class="ry" stroke="#e0a93a" stroke-width="6" stroke-linecap="round">'+
 (function(){var s="";for(var i=0;i<12;i++){var a=i*Math.PI/6,c=Math.cos(a),n=Math.sin(a);s+='<line x1="'+(75+c*44).toFixed(1)+'" y1="'+(75+n*44).toFixed(1)+'" x2="'+(75+c*(i%2?58:64)).toFixed(1)+'" y2="'+(75+n*(i%2?58:64)).toFixed(1)+'"/>'}return s})()+
 '</g><circle cx="75" cy="75" r="34" fill="url(#tfxS)"/></svg>';
var STAR=function(x,y,r,dl,c){return '<path class="st" style="animation-delay:'+dl+'s" fill="'+c+'" d="M'+x+' '+(y-r)+'Q'+x+' '+y+' '+(x+r)+' '+y+'Q'+x+' '+y+' '+x+' '+(y+r)+'Q'+x+' '+y+' '+(x-r)+' '+y+'Q'+x+' '+y+' '+x+' '+(y-r)+'Z"/>'};
var MOON='<div class="gl"></div><svg viewBox="0 0 150 150"><defs><mask id="tfxM"><rect width="150" height="150" fill="#fff"/><circle cx="92" cy="60" r="32" fill="#000"/></mask>'+
 '<radialGradient id="tfxN" cx="35%" cy="40%" r="75%"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#bcd3dc"/></radialGradient></defs>'+
 '<circle cx="72" cy="78" r="38" fill="url(#tfxN)" mask="url(#tfxM)"/>'+
 STAR(118,30,9,.25,"#ffffff")+STAR(132,74,6,.4,"#7fe3d8")+STAR(28,34,6,.55,"#ffffff")+STAR(112,118,5,.7,"#7fe3d8")+STAR(20,104,4,.8,"#ffffff")+
 '</svg>';
function css(){if(styled)return;styled=true;var s=document.createElement("style");s.id="tfxcss";s.textContent=CSS;document.head.appendChild(s)}
function rm(){clearTimeout(tm);if(ov&&ov.parentNode)ov.parentNode.removeChild(ov);ov=null}
function scene(day){var e=document.createElement("div");e.id="tfx";e.setAttribute("aria-hidden","true");e.className=day?"day":"night";
 var l=(d.lang||"fa").slice(0,2),t=(LB[l]||LB.fa)[day?0:1];
 var v='<div class="vl">';if(!day)for(var i=0;i<26;i++){var a=Math.random()*6.283,rr=.22+Math.random()*.3;v+='<i style="left:'+(50+Math.cos(a)*rr*100).toFixed(1)+'%;top:'+(46+Math.sin(a)*rr*90).toFixed(1)+'%;animation-delay:'+(.1+Math.random()*.6).toFixed(2)+'s;transform:scale('+(.6+Math.random()*1.2).toFixed(2)+')"></i>'}v+='</div>';
 e.innerHTML=v+'<div class="sc">'+(day?SUN:MOON)+'<span class="lb">'+t+'</span></div>';return e}
window.fiThemeSwap=function(btn,apply,toDay){
 var still=false;try{still=matchMedia("(prefers-reduced-motion: reduce)").matches}catch(e){}
 css();
 if(cur){try{cur.skipTransition()}catch(e){}cur=null}
 rm();
 var r=btn&&btn.getBoundingClientRect?btn.getBoundingClientRect():null,W=innerWidth,H=innerHeight;
 var x=r&&r.width?r.left+r.width/2:W/2,y=r&&r.height?r.top+r.height/2:0;
 d.style.setProperty("--tfx-x",x+"px");d.style.setProperty("--tfx-y",y+"px");
 d.style.setProperty("--tfx-r",Math.ceil(Math.hypot(Math.max(x,W-x),Math.max(y,H-y)))+"px");
 var run=function(){apply();ov=scene(toDay);if(still)ov.className+=" soft";document.body.appendChild(ov)};
 if(document.startViewTransition){
  d.classList.add(still?"tfx-soft":"tfx-vt");
  try{var t=cur=document.startViewTransition(run);t.finished.then(done,done);function done(){if(cur===t)cur=null;if(!cur)d.classList.remove("tfx-vt","tfx-soft")}}
  catch(e){d.classList.remove("tfx-vt","tfx-soft");cur=null;run()}
 }else{d.classList.add("tswap");run();setTimeout(function(){d.classList.remove("tswap")},700)}
 tm=setTimeout(rm,1600)};
})();
