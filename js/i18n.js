/* Forsat Istanbul languages. The site is written in Persian; for other languages every Persian text on the page
   (also text added later by the scripts) is looked up in the language file lang/xx.js (window.FI_DICT).
   Numbers are taken out first, so "قسط ۱۲" matches the entry "قسط {0}". Text with no entry stays as it is.
   Elements with data-i18n="name" get their whole inner HTML from the entry "@name". */
(function(){
"use strict";
const L=window.FI_LANG||"fa",D=window.FI_DICT||{};
const FD="۰۱۲۳۴۵۶۷۸۹",AD="٠١٢٣٤٥٦٧٨٩";
const lat=s=>s.replace(/[۰-۹]/g,d=>FD.indexOf(d)).replace(/[٠-٩]/g,d=>AD.indexOf(d)).replace(/(\d)٬(?=\d)/g,"$1,").replace(/(\d)٫(?=\d)/g,"$1.");
const NUM=/[0-9۰-۹٠-٩]+(?:[٬,٫.][0-9۰-۹٠-٩]+)*/g;
const FA=/[\u0600-\u06FF]/;
const miss=window.FI_MISS=new Set();
const VAL=new Set(Object.values(D));
function T(s){
 if(L==="fa"||s==null)return s;s=String(s);
 const m=s.match(/^(\s*)([\s\S]*?)(\s*)$/),t=m[2];if(!t)return s;
 if(D[t]!=null)return m[1]+D[t]+m[3];
 if(VAL.has(t))return s;
 const iso=[];const t2=t.replace(/\u2068([^\u2069]*)\u2069/g,(x,v)=>{iso.push(v);return "{"+String.fromCharCode(64+iso.length)+"}"});
 const nums=[];const k=t2.replace(NUM,x=>{nums.push(x);return "{"+(nums.length-1)+"}"});
 const fill=v=>v.replace(/\{(\d+)\}/g,(x,i)=>lat(nums[+i]||"")).replace(/\{([A-Z])\}/g,(x,c)=>"\u2068"+(iso[c.charCodeAt(0)-65]||"")+"\u2069");
 if((nums.length||iso.length)&&D[k]!=null)return m[1]+fill(D[k])+m[3];
 if(VAL.has(k))return s;
 if(FA.test(t2))miss.add(k);
 return lat(s)}
window.T=T;
if(L==="fa")return;
const ATTR=["placeholder","aria-label","title","alt","content"];
function node(n){
 if(n.nodeType===3){const p=n.parentNode;if(!p||/^(SCRIPT|STYLE|TEXTAREA)$/.test(p.nodeName)||(p.closest&&p.closest('[translate="no"]')))return;const v=n.nodeValue,t=T(v);if(t!==v)n.nodeValue=t;return}
 if(n.nodeType!==1)return;if(n.getAttribute&&n.getAttribute("translate")==="no")return;
 if(n.dataset&&n.dataset.i18n&&D["@"+n.dataset.i18n]!=null&&!n.dataset.i18nDone){n.dataset.i18nDone="1";n.innerHTML=D["@"+n.dataset.i18n]}
 for(const a of ATTR){if(a==="content"&&n.nodeName!=="META")continue;const v=n.getAttribute&&n.getAttribute(a);if(v){const t=T(v);if(t!==v)n.setAttribute(a,t)}}
 if(n.nodeName==="OPTION"||n.childNodes.length)for(const c of n.childNodes)node(c)}
function all(){node(document.head);node(document.body);document.title=T(document.title)}
window.FI_TRANSLATE=all;
all();
new MutationObserver(ms=>{for(const m of ms){if(m.type==="characterData")node(m.target);else{m.addedNodes.forEach(node);if(m.type==="attributes")node(m.target)}}})
 .observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:["placeholder","aria-label","title","alt"]});
})();
