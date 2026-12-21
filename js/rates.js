/* Forsat Istanbul live rates, refreshed every 2 minutes while the page is open.
   Dollar in toman = USDT price on Iranian exchanges (free market). Lira and euro per dollar from public FX feeds (hourly).
   If a source can't be reached, the last good reading is kept; with none, the admin's numbers (Panel → Settings) are used. */
(function(){
"use strict";
const EVERY=120000,FX_EVERY=3600000,TO=8000,K="fi_rates";
const num=v=>{v=+String(v==null?"":v).replace(/,/g,"");return isFinite(v)?v:0};
const inR=(v,a,b)=>{v=num(v);if(v>a&&v<b)return v;throw new Error("range")};
function get(u){const c=new AbortController(),t=setTimeout(()=>c.abort(),TO);
 return fetch(u,{signal:c.signal,cache:"no-store",credentials:"omit"}).then(r=>{clearTimeout(t);if(!r.ok)throw new Error(r.status);return r.json()},e=>{clearTimeout(t);throw e})}
const USDT=[
 ()=>get("https://api.nobitex.ir/market/stats?srcCurrency=usdt&dstCurrency=rls").then(j=>inR(j.stats["usdt-rls"].latest/10,10000,5e6)),
 ()=>get("https://api.wallex.ir/v1/markets").then(j=>{const s=j.result.symbols.USDTTMN.stats;return inR(s.lastPrice||s.bidPrice,10000,5e6)})
];
const FX=[
 ()=>get("https://open.er-api.com/v6/latest/USD").then(j=>({try:inR(j.rates.TRY,10,500),eur:inR(j.rates.EUR,.5,1.5)})),
 ()=>get("https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json").then(j=>({try:inR(j.usd.try,10,500),eur:inR(j.usd.eur,.5,1.5)}))
];
function any(list){return new Promise((ok,no)=>{let left=list.length;list.forEach(f=>{let p;try{p=f()}catch(e){p=Promise.reject(e)}p.then(ok,()=>{if(--left===0)no(new Error("none"))})})})}
const load=()=>{try{return JSON.parse(localStorage.getItem(K))||{}}catch(e){return{}}};
const save=o=>{try{localStorage.setItem(K,JSON.stringify(o))}catch(e){}};
let last=load(),R=null,cb=null,busy=false,timer=0;
function apply(){if(!R)return;const fresh=Date.now()-(last.at||0)<864e5;
 if(last.usdt&&fresh)R.irt=Math.round(last.usdt/10)*10;
 if(last.try)R.try=Math.round(last.try*100)/100;
 if(last.eur)R.eur=Math.round(last.eur*10000)/10000;
 R.live=!!(last.usdt&&Date.now()-(last.at||0)<6e5);R.at=last.at||0}
async function tick(force){if(busy||(!force&&document.hidden))return;busy=true;
 try{const now=Date.now(),jobs=[any(USDT).then(v=>{last.usdt=v;last.at=now},()=>{})];
  if(force||!last.try||!last.fxAt||now-last.fxAt>FX_EVERY)jobs.push(any(FX).then(v=>{last.try=v.try;last.eur=v.eur;last.fxAt=now},()=>{}));
  await Promise.all(jobs);save(last);apply();cb&&cb(R)}finally{busy=false}}
window.FIRATES={
 start(rates,onChange){R=rates;cb=onChange||null;apply();clearInterval(timer);timer=setInterval(()=>tick(),EVERY);tick(true);
  document.addEventListener("visibilitychange",()=>{if(!document.hidden&&Date.now()-(last.at||0)>EVERY)tick()})},
 async read(){const o={};await Promise.all([any(USDT).then(v=>o.irt=Math.round(v/10)*10,()=>{}),any(FX).then(v=>{o.try=v.try;o.eur=v.eur},()=>{})]);return o}
};
})();
