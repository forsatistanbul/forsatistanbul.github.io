/* Day and night for the standalone pages (services, projects, faq, articles, guide …).
   Day is the default; the choice is shared with the main site through localStorage "fi_theme".
   themeHtml() adds the theme styles, the early script and the round day/night button. Safe to run again. */
const CSS=`:root{--bg:#f6f1e8;--ink:#0b2433;--mut:#56707e;--card:#fff;--line:rgba(11,36,51,.1);--acc:#0a7a70;--ans:#33505c;--anb:rgba(11,148,136,.06);--hd:rgba(255,255,255,.86)}
html.dark{--bg:#04121b;--ink:#f4efe4;--mut:#a9b8bd;--card:#0b2430;--line:rgba(255,255,255,.1);--acc:#2cc4b6;--ans:#c9d4d8;--anb:rgba(44,196,182,.07);--hd:rgba(4,18,27,.86)}
html body{background:var(--bg);color:var(--ink)}
html body h1,html body h2,html body h3{color:var(--ink)}
html body .m,html body footer{color:var(--mut)}
html body main a,html body footer a{color:var(--acc)}
html body header{background:var(--hd);border-bottom-color:var(--line)}
html body header .lg,html body header nav a{color:var(--ink)}
html body main.projects li{background:var(--card);border-color:var(--line)}
html body td,html body th{border-color:var(--line)}html body th{background:var(--card)}
html body a.btn{background:#0a7a70;color:#fff}html.dark body a.btn{background:#2cc4b6;color:#02201c}
html body main>nav:first-child{display:flex;flex-wrap:wrap;gap:6px;padding:8px;margin-bottom:18px;border-radius:999px;background:var(--card);border:1px solid var(--line)}
html body main>nav:first-child a{padding:5px 12px;border-radius:20px;color:var(--ink);text-decoration:none;font-weight:600}
html body main>nav:first-child a:first-child{color:var(--acc);font-weight:900}
main.faq{counter-reset:q}
main.faq h2.q{counter-increment:q;display:flex;gap:12px;align-items:flex-start;margin:22px 0 0;padding:14px 16px;background:var(--card);border:1px solid var(--line);border-radius:16px 16px 0 0;font-size:17px;line-height:1.7}
main.faq h2.q::before{content:counter(q);flex:none;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:var(--acc);color:#fff;font-size:14px;line-height:1}
html[lang^=fa] main.faq h2.q::before{content:counter(q,persian)}html[lang^=ar] main.faq h2.q::before{content:counter(q,arabic-indic)}
html.dark main.faq h2.q::before{color:#02201c}
main.faq p.a{margin:0 0 6px;padding:12px 16px 14px;padding-inline-start:58px;border:1px solid var(--line);border-top:0;border-radius:0 0 16px 16px;background:var(--anb);color:var(--ans)}
main.faq>h2:not(.q){margin-top:34px}
#thm{position:fixed;inset-inline-start:14px;bottom:14px;z-index:20;width:46px;height:46px;border-radius:50%;border:1px solid var(--line);background:var(--card);color:var(--ink);font-size:20px;line-height:1;cursor:pointer;box-shadow:0 10px 24px -12px rgba(0,0,0,.45)}
#thm .d{display:none}html.dark #thm .d{display:inline}html.dark #thm .n{display:none}`;
const HEAD=`<script id="fith">try{if(localStorage.getItem("fi_theme")==="dark")document.documentElement.classList.add("dark")}catch(e){}</script><style id="fithc">${CSS}</style>`;
const BTN=`<button id="thm" type="button" aria-label="Day / night" title="Day / night"><span class="n">🌙</span><span class="d">☀️</span></button><script src="/js/theme-fx.js" defer></script><script>(function(){var b=document.getElementById("thm"),h=document.documentElement;function flip(){var d=h.classList.toggle("dark");try{localStorage.setItem("fi_theme",d?"dark":"light")}catch(e){}}b.onclick=function(){var toDay=h.classList.contains("dark");if(window.fiThemeSwap)fiThemeSwap(b,flip,toDay);else flip()}})()</script>`;
function themeHtml(h){
  h=h.replace(/<script id="fith">[\s\S]*?<\/script><style id="fithc">[\s\S]*?<\/style>/,"").replace(/<button id="thm"[\s\S]*?<\/button>(?:<script src="\/js\/theme-fx\.js" defer><\/script>)?<script>(?:document\.getElementById\("thm"\)|\(function\(\)\{var b=document\.getElementById\("thm"\))[\s\S]*?<\/script>/,"");
  if(/id="hero"|src="js\/app\.js|js\/app\.js\?v=/.test(h))return h;/* the main site has its own day/night */
  h=h.replace("</head>",HEAD+"</head>");
  h=h.replace(/<\/body>/,BTN+"</body>");
  return h}
module.exports={themeHtml};
if(require.main===module){const fs=require("fs");for(const f of process.argv.slice(2)){const s=fs.readFileSync(f,"utf8"),o=themeHtml(s);if(o!==s)fs.writeFileSync(f,o)}}
