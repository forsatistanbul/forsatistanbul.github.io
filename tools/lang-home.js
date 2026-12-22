#!/usr/bin/env node
/* Makes the language addresses /en/ /tr/ /ar/ /zh/: copies of index.html with the right lang and direction from the first byte,
   a <base href="/"> so every file still loads from the site root, and the title, description and link preview
   (WhatsApp, Telegram) in that language. Run by tools/stamp.js, so the copies always follow index.html. */
const fs=require("fs"),path=require("path"),root=path.join(__dirname,".."),BASE="https://forsatistanbul.github.io/";
const L={
 en:{dir:"ltr",loc:"en_GB",title:"Forsat Istanbul | Property, residence and citizenship in Türkiye",
  desc:"Forsat Istanbul: buy an apartment in Istanbul directly from the developer, Turkish citizenship by property from $400K, property residence, a cost calculator and free advice.",
  og:"Forsat Istanbul | A home between two continents",ogd:"Selected Istanbul projects, Turkish citizenship and residence, clear and step by step.",app:"Forsat Istanbul",appd:"Property, citizenship and residence in Türkiye"},
 tr:{dir:"ltr",loc:"tr_TR",title:"Forsat İstanbul | Türkiye'de mülk, oturum ve vatandaşlık",
  desc:"Forsat İstanbul: İstanbul'da müteahhitten doğrudan daire, 400 bin dolardan mülkle Türk vatandaşlığı, mülkle oturum, maliyet hesaplayıcı ve ücretsiz danışmanlık.",
  og:"Forsat İstanbul | İki kıta arasında bir ev",ogd:"Seçilmiş İstanbul projeleri, Türk vatandaşlığı ve oturum; şeffaf ve adım adım.",app:"Forsat İstanbul",appd:"Türkiye'de mülk, vatandaşlık ve oturum"},
 ar:{dir:"rtl",loc:"ar_AR",title:"فرصت إسطنبول | العقار والإقامة والجنسية في تركيا",
  desc:"فرصت إسطنبول: شراء شقة في إسطنبول مباشرة من المطوّر، الجنسية التركية بشراء عقار من 400 ألف دولار، الإقامة العقارية، حاسبة التكاليف واستشارة مجانية.",
  og:"فرصت إسطنبول | بيت بين قارتين",ogd:"مشاريع مختارة في إسطنبول، الجنسية والإقامة التركية، بوضوح وخطوة بخطوة.",app:"فرصت إسطنبول",appd:"العقار والجنسية والإقامة في تركيا"},
 zh:{dir:"ltr",loc:"zh_CN",title:"Forsat Istanbul | 土耳其房产、居留与入籍",
  desc:"Forsat Istanbul：直接向开发商购买伊斯坦布尔公寓，购房40万美元起获土耳其国籍，购房居留，费用计算器和免费咨询。",
  og:"Forsat Istanbul | 两大洲之间的家",ogd:"精选伊斯坦布尔项目，土耳其国籍与居留，清晰透明，一步一步。",app:"Forsat Istanbul",appd:"土耳其房产、入籍与居留"}};
const esc=s=>s.replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;");
const src=fs.readFileSync(path.join(root,"index.html"),"utf8"),man=JSON.parse(fs.readFileSync(path.join(root,"manifest.webmanifest"),"utf8"));
const must=(s,re,to)=>{if(!re.test(s))throw Error("lang-home: not found "+re);return s.replace(re,to)};
for(const [l,x] of Object.entries(L)){
 let h=src;
 h=must(h,/<html lang="fa" dir="rtl">/,`<html lang="${l}" dir="${x.dir}">`);
 h=must(h,/<meta charset="utf-8">/,'<meta charset="utf-8">\n<base href="/">');
 h=must(h,/<title>[^<]*<\/title>/,`<title>${esc(x.title)}</title>`);
 h=must(h,/<meta name="description" content="[^"]*">/,`<meta name="description" content="${esc(x.desc)}">`);
 h=must(h,/<meta property="og:title" content="[^"]*">/,`<meta property="og:title" content="${esc(x.og)}"><meta property="og:url" content="${BASE}${l}/"><meta property="og:site_name" content="${esc(x.app)}">`);
 h=must(h,/<meta property="og:description" content="[^"]*">/,`<meta property="og:description" content="${esc(x.ogd)}">`);
 h=must(h,/<meta property="og:locale" content="[^"]*">/,`<meta property="og:locale" content="${x.loc}">`);
 h=must(h,/<link rel="canonical" id="canon" href="[^"]*">/,`<link rel="canonical" id="canon" href="${BASE}${l}/">`);
 h=must(h,/<link rel="manifest" href="manifest.webmanifest">/,`<link rel="manifest" href="${l}/manifest.webmanifest">`);
 const d=path.join(root,l);fs.mkdirSync(d,{recursive:true});
 fs.writeFileSync(path.join(d,"index.html"),h);
 fs.writeFileSync(path.join(d,"manifest.webmanifest"),JSON.stringify({...man,name:x.app,short_name:x.app,description:x.appd,start_url:"/"+l+"/",scope:"/",dir:x.dir,lang:l,
  icons:man.icons.map(i=>({...i,src:"/"+i.src.replace(/^\.?\//,"")}))}));
}
console.log("language homes: /"+Object.keys(L).join("/ /")+"/");
