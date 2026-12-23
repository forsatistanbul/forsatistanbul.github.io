/* Forsat Istanbul icons.
   ic3(name)      realistic 3D picture (made with tools/icons3d): img/ic/s = small, img/ic = large (ic3(name,1)).
   Small signs    emoji written in the texts are shown as clean line icons, because every phone draws emoji differently and they look like stickers.
                  The texts keep their emoji, so the entries in lang/xx.js still match. Client reviews, chat messages and live editing are left alone. */
(function(){
"use strict";
window.ic3=(n,big)=>`<img class="ic3" src="img/ic/${big?"":"s/"}${n}.webp" width="${big?340:180}" height="${big?340:180}" alt="" loading="lazy" decoding="async">`;
const S={
 bell:'<path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10 20a2.2 2.2 0 0 0 4 0"/>',
 film:'<rect x="3" y="6" width="12.5" height="12" rx="2.4"/><path d="m15.5 10.8 5.5-3v8.4l-5.5-3"/>',
 map:'<path d="m9 4-6 2.6v13.2l6-2.6 6 2.6 6-2.6V4l-6 2.6zM9 4v13.2M15 6.6v13.2"/>',
 pin:'<path d="M12 21.5s7-6.4 7-11.7a7 7 0 1 0-14 0c0 5.3 7 11.7 7 11.7z"/><circle cx="12" cy="9.8" r="2.5"/>',
 cash:'<rect x="2.5" y="6" width="19" height="12" rx="2.2"/><circle cx="12" cy="12" r="2.8"/><path d="M6 9.5v5M18 9.5v5"/>',
 list:'<rect x="5" y="4" width="14" height="17" rx="2.2"/><path d="M9 4a3 3 0 0 1 6 0M9 10.5h6M9 14h6M9 17.5h3.5"/>',
 bed:'<path d="M3 5v14M3 15.5h18V19M21 15.5v-2.7a3 3 0 0 0-3-3h-7v5.7"/><circle cx="7" cy="11.5" r="1.8"/>',
 down:'<rect x="6" y="2.5" width="12" height="19" rx="2.6"/><path d="M12 7v7M9 11.3l3 3 3-3"/>',
 lock:'<rect x="4.5" y="10.5" width="15" height="10.5" rx="2.4"/><path d="M8 10.5V7.4a4 4 0 0 1 8 0v3.1M12 14.7v2.2"/>',
 card:'<rect x="2.5" y="5" width="19" height="14" rx="2.4"/><path d="M2.5 9.8h19M6.3 15h4"/>',
 pass:'<rect x="5" y="2.5" width="14" height="19" rx="2.2"/><circle cx="12" cy="10" r="3.3"/><path d="M9 17h6"/>',
 cam:'<path d="M4.5 7.5h3L9 5h6l1.5 2.5h3a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2h-15a2 2 0 0 1-2-2V9.5a2 2 0 0 1 2-2z"/><circle cx="12" cy="13" r="3.4"/>',
 insta:'<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="3.9"/><path d="M16.8 7.2h.01"/>',
 home:'<path d="M3 11.2 12 4l9 7.2M5.5 9.5V20h13V9.5M10 20v-5.5h4V20"/>',
 chart:'<path d="M4 4v16h16M7.5 15.5l3.6-4 3 2.4 5-6.2"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5.2l3.3 2"/>',
 bridge:'<path d="M2 16.5h20M6 5v14M18 5v14M2 12.5C4 12 5.5 9.5 6 6c1.6 5 3.4 7 6 7s4.4-2 6-7c.5 3.5 2 6 4 6.5"/>',
 city:'<path d="M4 21V8l7-4v17M11 9.5h9V21M2.5 21h19M7 10.5v.01M7 14v.01M7 17.5v.01M15.5 13v.01M15.5 17v.01"/>',
 ok:'<circle cx="12" cy="12" r="9"/><path d="m8 12.3 2.8 2.8L16 9.6"/>',
 warn:'<path d="M12 3.8 2.6 20h18.8zM12 10v4.6M12 17.3v.01"/>',
 chat:'<path d="M21 12a8.5 8.5 0 0 1-12.4 7.5L3.5 21l1.5-4.6A8.5 8.5 0 1 1 21 12z"/><path d="M8.5 11h7M8.5 14h4"/>',
 phone:'<path d="M5 3.5h3.6l1.7 4.3-2.2 1.6a12 12 0 0 0 5.5 5.5l1.6-2.2 4.3 1.7V18a2.5 2.5 0 0 1-2.7 2.5C9.900 20 4 14.100 3.500 6.200A2.500 2.500 0 0 1 5 3.500z"/>',
 plane:'<path d="M21.500 3.500 2.500 11l6.200 2.300L18 6.500l-7 8v5.500l3.200-3.900 4.300 3.200z"/>',
 mail:'<rect x="2.500" y="5" width="19" height="14" rx="2.400"/><path d="m3.500 7 8.500 6.300L20.500 7"/>',
 gear:'<path d="M4 7h9M17.500 7H20M4 17h2.500M11 17h9"/><circle cx="15.200" cy="7" r="2.300"/><circle cx="8.800" cy="17" r="2.300"/>',
 wait:'<path d="M6.500 3h11M6.500 21h11M8 3v3.500c0 2.500 4 4 4 5.500s-4 3-4 5.500V21M16 3v3.500c0 2.500-4 4-4 5.500s4 3 4 5.500V21"/>',
 cal:'<rect x="3.5" y="5" width="17" height="15.5" rx="2.4"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
 book:'<path d="M5 4.5A2 2 0 0 1 7 3h12v15H7a2 2 0 0 0-2 2zM5 20a2 2 0 0 0 2 1.500h12V18"/>',
 fire:'<path d="M12 21.500a6.800 6.800 0 0 0 6.800-6.800c0-4.200-3.300-6-4-11.200-3 1.300-4.600 3.800-4.300 6.500-1.300-.5-2-1.500-2.100-2.700-1.900 1.800-3.200 4.300-3.200 7.400A6.800 6.800 0 0 0 12 21.500z"/>',
 spark:'<path d="M12 3.500c.8 5 3.500 7.700 8.500 8.500-5 .8-7.700 3.500-8.500 8.500-.8-5-3.500-7.700-8.500-8.500 5-.8 7.700-3.500 8.500-8.500z"/>'};
const E={"🔔":"bell","🎬":"film","🗺":"map","📍":"pin","💵":"cash","📋":"list","🛏":"bed","📲":"down","🔐":"lock","🔒":"lock","💳":"card","🛂":"pass","📷":"cam","📸":"insta","🏠":"home","📈":"chart","🕐":"clock","🕘":"clock","🌉":"bridge","🏙":"city","🏢":"city","✅":"ok","⚠":"warn","💬":"chat","📞":"phone","✈":"plane","✉":"mail","⚙":"gear","⏳":"wait","✨":"spark","📅":"cal","📘":"book","🔥":"fire","📣":"","👋":""};
const RE=new RegExp("("+Object.keys(E).join("|")+")\\uFE0F?","u"),SKIP='script,style,textarea,option,title,svg,.msg,.rev p,[data-ek],[contenteditable="true"]';
const svg=n=>{const t=document.createElement("template");t.innerHTML=`<svg class="ie" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${S[n]}</svg>`;return t.content.firstChild};
function text(n){const p=n.parentElement;if(!RE.test(n.nodeValue)||!p||p.closest(SKIP))return;
 let v=window.T?T(n.nodeValue):n.nodeValue,m;const f=document.createDocumentFragment();
 while((m=v.match(RE))){if(m.index)f.append(v.slice(0,m.index));if(E[m[1]])f.append(svg(E[m[1]]));v=v.slice(m.index+m[0].length)}
 if(v)f.append(v);n.replaceWith(f)}
function walk(r){if(r.nodeType===3)return text(r);if(r.nodeType!==1||!RE.test(r.textContent))return;
 const w=document.createTreeWalker(r,4),a=[];while(w.nextNode())a.push(w.currentNode);a.forEach(text)}
walk(document.body);
new MutationObserver(ms=>{for(const m of ms){if(m.type==="characterData")text(m.target);else m.addedNodes.forEach(walk)}}).observe(document.body,{subtree:true,childList:true,characterData:true});
})();
