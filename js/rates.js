/* Forsat Istanbul live rates. The page itself reads them from public sources when it opens and every 10 minutes after that;
   no server, key, account or scheduled task of ours is involved, so nothing has to be renewed.
   Toman: free-market dollar (two public copies of tgju prices, about every 30 minutes), then USDT on Iranian exchanges.
   Lira and euro: public FX feeds, published once a day.
   If no source answers, the last good reading of this device is kept, then the last one the panel saved.
   A number typed in the panel is used only while "manual" is on there. */
(function(){
"use strict";
const EVERY=600000,OLD=6*3600000,TO=9000,K="fi_rates2";
const num=v=>{v=+String(v==null?"":v).replace(/,/g,"");return isFinite(v)?v:0};
const inR=(v,a,b)=>{v=num(v);if(v>a&&v<b)return v;throw new Error("range")};
function get(u){const c=new AbortController(),t=setTimeout(()=>c.abort(),TO);
 return fetch(u,{signal:c.signal,cache:"no-store",credentials:"omit"}).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).finally(()=>clearTimeout(t))}
const toman=v=>inR(v,20000,1e7);
/* free-market dollar with the time of the price; the unit is read from the record */
const market=u=>()=>get(u).then(j=>{const x=j.data.find(d=>d.symbol==="USD_IRR_FREE"),at=Date.parse(x.checked_at||x.timestamp);if(!at)throw new Error("time");
 return {v:toman(x.currency==="IRR"?x.price/10:x.price),at:Math.min(at,Date.now()),src:"بازار آزاد (tgju)"}});
const MARKET=[market("https://raw.githubusercontent.com/hidevs/tabloo/main/data/popular.json"),market("https://iran-market.github.io/data/popular.json")];
const now=src=>v=>({v,at:Date.now(),src});
const nob=h=>()=>get("https://"+h+"/market/stats?srcCurrency=usdt&dstCurrency=rls").then(j=>toman(j.stats["usdt-rls"].latest/10)).then(now("تتر نوبیتکس"));
const USDT=[nob("apiv2.nobitex.ir"),nob("api.nobitex.ir"),
 ()=>get("https://api.wallex.ir/v1/markets").then(j=>{const s=j.result.symbols.USDTTMN.stats;return toman(s.lastPrice||s.bidPrice)}).then(now("تتر والکس"))];
const FX=[
 ()=>get("https://open.er-api.com/v6/latest/USD").then(j=>({try:inR(j.rates.TRY,10,1000),eur:inR(j.rates.EUR,.5,1.5),src:"ExchangeRate-API"})),
 ()=>get("https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json").then(j=>({try:inR(j.usd.try,10,1000),eur:inR(j.usd.eur,.5,1.5),src:"currency-api"})),
 ()=>get("https://api.frankfurter.dev/v1/latest?base=USD&symbols=TRY,EUR").then(j=>({try:inR(j.rates.TRY,10,1000),eur:inR(j.rates.EUR,.5,1.5),src:"Frankfurter"}))
];
const all=L=>Promise.all(L.map(f=>f().catch(()=>null))).then(a=>a.filter(Boolean));
async function first(L){for(const f of L)try{return await f()}catch(e){}return null}
const near=(a,b,p)=>Math.abs(a-b)/b<=p;
/* the newest free-market price; when it is older than 6 hours, or far from the last known one, the exchanges are asked too */
async function readToman(last){let a=(await all(MARKET)).sort((x,y)=>y.at-x.at),b=a[0];
 const odd=x=>last&&last.irt&&Date.now()-last.irtAt<3*864e5&&!near(x.v,last.irt,.25);
 if(b&&Date.now()-b.at<OLD&&!odd(b))return b;
 const u=await all(USDT),ok=u[0];
 if(ok&&odd(ok)&&!(b&&near(b.v,ok.v,.15))&&u.length<2)return null;
 if(b&&odd(b)&&!(ok&&near(b.v,ok.v,.15)))b=null;
 return ok||b||null}
async function read(last){const o={...(last||{})};let t=null,f=null;await Promise.all([readToman(last).then(x=>t=x),first(FX).then(x=>f=x)]);
 if(t&&t.at>=(o.irtAt||0)-2*36e5){o.irt=Math.round(t.v/10)*10;o.irtAt=t.at;o.irtSrc=t.src}
 if(f){o.try=Math.round(f.try*100)/100;o.eur=Math.round(f.eur*10000)/10000;o.fxAt=Date.now();o.fxSrc=f.src}
 o.ok={irt:!!t,fx:!!f};return o}
const load=()=>{try{return JSON.parse(localStorage.getItem(K))||{}}catch(e){return{}}};
const keep=o=>{try{localStorage.setItem(K,JSON.stringify(o))}catch(e){}};
let R=null,set={},last=load(),cb=null,busy=false,timer=0,tried=0;
const newer=(a,b,k)=>((a&&a[k])||0)>=((b&&b[k])||0)?a:b;
function apply(){if(!R)return;const s=set.last||{},t=newer(last,s,"irtAt")||{},f=newer(last,s,"fxAt")||{};
 R.irt=t.irt||set.irt||0;R.at=t.irt?t.irtAt||0:0;R.try=f.try||set.try||0;R.eur=f.eur||set.eur||0;R.live=!!(R.at&&Date.now()-R.at<864e5);
 if(set.manual){R.irt=set.irt||R.irt;R.try=set.try||R.try;R.eur=set.eur||R.eur;if(set.irt){R.at=0;R.live=true}}}
async function tick(force){if(busy||(!force&&document.hidden))return;busy=true;tried=Date.now();
 try{last=await read(newer(last,set.last,"irtAt"));keep(last);apply();cb&&cb(R)}finally{busy=false}}
window.FIRATES={EVERY,read,
 start(rates,onChange,saved){R=rates;cb=onChange||null;set=saved||{};apply();clearInterval(timer);timer=setInterval(()=>tick(),EVERY);tick(true);
  document.addEventListener("visibilitychange",()=>{if(!document.hidden&&Date.now()-tried>=EVERY)tick()})},
 now:()=>R};
})();
