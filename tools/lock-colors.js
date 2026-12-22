/* Some browsers and add-ons paint links blue/purple (a:link / a:visited) over the site's own colours.
   lockCss() copies every text colour into the --lk variable and adds one stronger rule that paints
   links with it, so a link keeps exactly the colour the site gave it (or inherits it, as before).
   Safe to run more than once. Used by tools/light.py (css/*.css) and tools/build-pages.js (inline <style>). */
const LOCK="html body a:is(:link,:visited){color:var(--lk,inherit)}";
function lockCss(css){
  css=css.replace(/\n?\/\* links keep the site's colours[^*]*\*\/\nhtml body a:is\(:link,:visited\)\{[^}]*\}\n?/g,"\n");
  css=css.replace(/(^|[{;\s])color:([^;}]+?)(\s*!important)?(?=[;}])(?!;--lk:)/g,(m,pre,val,imp)=>{
    const v=val.trim();
    return `${pre}color:${v}${imp||""};--lk:${v==="inherit"?"inherit":v}${imp||""}`});
  if(!css.includes(LOCK))css+="\n/* links keep the site's colours even when the browser recolours links */\n"+LOCK+"\n";
  return css}
function lockHtml(html){return html.replace(/<style([^>]*)>([\s\S]*?)<\/style>/g,(m,a,c)=>`<style${a}>${lockCss(c)}</style>`)}
if(typeof module!=="undefined")module.exports={lockCss,lockHtml,LOCK};
if(require.main===module){const fs=require("fs");for(const f of process.argv.slice(2)){const s=fs.readFileSync(f,"utf8");const o=f.endsWith(".css")?lockCss(s):lockHtml(s);if(o!==s)fs.writeFileSync(f,o)}}
