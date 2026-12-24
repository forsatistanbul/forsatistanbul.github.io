/* Forsat Istanbul data layer.
   Online: its own Supabase project (js/cfg.js). Empty url = preview mode: everything stays on this device. */
(function(){
"use strict";
const C=window.FI_CFG||{};
const cloud=!!(C.url&&C.key&&location.protocol.startsWith("http"));
const LS={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
const SS={get(k,d){try{const v=sessionStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{sessionStorage.setItem(k,JSON.stringify(v))}catch(e){}},del(k){try{sessionStorage.removeItem(k)}catch(e){}}};
const mail=u=>{u=String(u).trim().toLowerCase();return u.includes("@")?u:u+"@"+(C.domain||"forsatistanbul.github.io")};
/* sessions: admin in sessionStorage (ends with the tab), users in localStorage */
const SK={adm:"fi_sb_adm",usr:"fi_sb_usr"};
const store=k=>k==="adm"?SS:LS;
const sess=k=>store(k).get(SK[k],null);
function setSess(k,s){s?store(k).set(SK[k],{at:s.access_token,rt:s.refresh_token,exp:Date.now()+(s.expires_in||3600)*1000-60000,uid:s.user&&s.user.id}):store(k).del(SK[k])}
const refreshing=new Map();
async function token(kind){
 const s=sess(kind);
 if(!s?.uid||!s.at||(kind==="adm"&&!window.FISEC?.adminOn()))return null;
 if(Date.now()<s.exp)return s.at;
 if(!s.rt)return null;
 if(refreshing.has(s.rt))return refreshing.get(s.rt);
 const p=(async()=>{try{
  const r=await fetch(C.url+"/auth/v1/token?grant_type=refresh_token",{method:"POST",headers:{apikey:C.key,"Content-Type":"application/json"},body:JSON.stringify({refresh_token:s.rt})});
  const j=await r.json();
  if(sess(kind)?.rt!==s.rt)return null;
  if(!r.ok||j.user?.id!==s.uid||!j.access_token){kind==="adm"?adminLogout():setSess(kind,null);return null}
  setSess(kind,j);return j.access_token}catch(e){return null}})();
 refreshing.set(s.rt,p);try{return await p}finally{refreshing.delete(s.rt)}
}
async function req(path,{method="GET",body,kind,headers={},raw}={}){
 const h={apikey:C.key,...headers};const tk=kind?await token(kind):null;
 if(kind&&!tk)throw Object.assign(new Error("Session unavailable"),{status:401});
 if(tk)h.Authorization="Bearer "+tk;
 if(body!==undefined&&!raw)h["Content-Type"]="application/json";
 const r=await fetch(C.url+path,{method,headers:h,cache:"no-store",redirect:"error",body:raw?body:body!==undefined?JSON.stringify(body):undefined});
 const t=await r.text();let j=null;try{j=t?JSON.parse(t):null}catch(e){j=t}
 if(!r.ok){const e=new Error((j&&(j.msg||j.message||j.error_description||j.error))||("HTTP "+r.status));e.status=r.status;throw e}
 return j}
const rpc=(fn,p,kind)=>req("/rest/v1/rpc/"+fn,{method:"POST",body:{p},kind});
const push=(k,row,cap)=>{const a=LS.get(k,[]);a.push(row);LS.set(k,a.slice(-cap))};
let nid=Date.now();

/* ---------- site content (key/value) ---------- */
async function kvAll(){if(!cloud)return LS.get("fi_kv",{});const rows=await req("/rest/v1/site_kv?select=k,v");const o={};(rows||[]).forEach(r=>o[r.k]=r.v);LS.set("fi_kvc",o);return o}
/* before the first answer from the database: the copy made at the last release (data/kv0.js, tools/stamp.js) */
const kvCache=()=>cloud?LS.get("fi_kvc",null)||JSON.parse(JSON.stringify(window.FI_KV0||{})):LS.get("fi_kv",{});
async function kvSet(k,v){if(!cloud){const o=LS.get("fi_kv",{});o[k]=v;LS.set("fi_kv",o);return}
 await req("/rest/v1/site_kv?on_conflict=k",{method:"POST",kind:"adm",headers:{Prefer:"resolution=merge-duplicates,return=minimal"},body:[{k,v,updated_at:new Date().toISOString()}]});if(!k.startsWith("adm_"))LS.set("fi_kvc",{...kvCache(),[k]:v})}

/* ---------- visitor writes ---------- */
async function logVisit(p){if(cloud){const k=sess("usr")?"usr":undefined;try{await rpc("log_visit",p,k)}catch(e){if(k)try{await rpc("log_visit",p)}catch(x){}}}else push("fi_visits",{id:++nid,t:new Date().toISOString(),...p},3000)}
/* src: request | call | wa | ai | alert */
async function addLead(p){if(cloud){const k=sess("usr")?"usr":undefined;try{await rpc("add_lead",p,k)}catch(e){if(k)await rpc("add_lead",p);else throw e}}else push("fi_leads",{id:++nid,t:new Date().toISOString(),...p,st:"new",uid:LS.get("fi_local_sess",null)},2000)}
async function addReview(p){if(cloud)await rpc("add_review",p,sess("usr")?"usr":undefined);else push("fi_reviews",{id:++nid,t:new Date().toISOString(),...p,approved:false},500)}
async function reviews(){if(cloud){try{return await req("/rest/v1/reviews?select=id,t,name,text,stars,project&approved=eq.true&order=t.desc&limit=40")}catch(e){return[]}}return LS.get("fi_reviews",[]).filter(r=>r.approved).reverse()}

/* ---------- users ---------- */
async function userSignup(un,pw,profile){
 const r=await fetch(C.url+"/auth/v1/signup",{method:"POST",headers:{apikey:C.key,"Content-Type":"application/json"},body:JSON.stringify({email:mail(un),password:pw,data:{username:un,name:profile.name}})});
 const j=await r.json();
 if(!r.ok){const m=(j.msg||j.message||j.error_description||"")+"";return {err:/already|registered|exists/i.test(m)?"taken":r.status===429?"rate":/password/i.test(m)?"weak":"net"}}
 if(!j.access_token)return {err:"confirm"};
 setSess("usr",j);
 try{await req("/rest/v1/profiles",{method:"POST",kind:"usr",headers:{Prefer:"return=minimal"},body:{id:j.user.id,username:un,name:profile.name,phone:profile.phone,gender:profile.g||null,data:{user:profile}}})}catch(e){}
 return {ok:true}}
async function userLogin(un,pw){
 const r=await fetch(C.url+"/auth/v1/token?grant_type=password",{method:"POST",headers:{apikey:C.key,"Content-Type":"application/json"},body:JSON.stringify({email:mail(un),password:pw})});
 const j=await r.json();if(!r.ok)return {err:r.status===429?"rate":"bad"};
 setSess("usr",j);
 let p=null;try{p=(await req("/rest/v1/profiles?select=*&id=eq."+j.user.id,{kind:"usr"}))[0]||null}catch(e){}
 if(!p){try{await req("/rest/v1/profiles",{method:"POST",kind:"usr",headers:{Prefer:"return=minimal"},body:{id:j.user.id,username:un,name:(j.user.user_metadata||{}).name||un}})}catch(e){}}
 let adm=null;try{adm=await readRole(j.user.id,j.access_token)}catch(e){}
 if(adm){try{const r2=await fetch(C.url+"/auth/v1/token?grant_type=password",{method:"POST",headers:{apikey:C.key,"Content-Type":"application/json"},body:JSON.stringify({email:mail(un),password:pw})});const j2=await r2.json();
  if(r2.ok&&j2.access_token){setSess("adm",j2);const now=Date.now();SS.set("fi_adm",{tok:"sb",uid:j2.user.id,start:now,last:now});SS.set("fi_admmail",mail(un));SS.set("fi_admrole",adm);SS.set("fi_welcome",1)}}catch(e){}}
 touch();return {ok:true,profile:p,admin:adm}}
let saveT=null;
function userSave(data){const uid=sess("usr")?.uid;if(!cloud||!uid)return;clearTimeout(saveT);
 saveT=setTimeout(async()=>{if(sess("usr")?.uid!==uid)return;const u=data.user||{};
  try{await req("/rest/v1/profiles?id=eq."+encodeURIComponent(uid),{method:"PATCH",kind:"usr",headers:{Prefer:"return=minimal"},body:{data,name:u.name||null,phone:u.phone||null,gender:u.g||null}})}catch(e){}},800)}
async function touch(){if(cloud&&sess("usr")){try{await rpc("touch_profile",{dev:/iPad|Tablet/i.test(navigator.userAgent)?"tablet":/Mobi|Android|iPhone/i.test(navigator.userAgent)?"mobile":"desktop"},"usr")}catch(e){}}}
async function revoke(s){if(!cloud||!s?.at)return;try{await fetch(C.url+"/auth/v1/logout?scope=local",{method:"POST",headers:{apikey:C.key,Authorization:"Bearer "+s.at},keepalive:true})}catch(e){}}
function userLogout(){const o=sess("usr");setSess("usr",null);return revoke(o)}
async function myRequests(){if(!cloud||!sess("usr"))return null;try{const r=await rpc("my_leads",{},"usr");return Array.isArray(r)?r:null}catch(e){return null}}

/* ---------- admin ---------- */
async function adminLogin(user,pw){
 if(!cloud)return {err:"local"};
 try{const g=await rpc("admin_gate",{});if(g&&g.blocked)return {err:"blocked",until:g.until}}catch(e){}
 const fail=async()=>{try{return (await rpc("admin_fail",{who:String(user).slice(0,80)}))||{}}catch(e){return {}}};
 try{
  const r=await fetch(C.url+"/auth/v1/token?grant_type=password",{method:"POST",headers:{apikey:C.key,"Content-Type":"application/json"},body:JSON.stringify({email:mail(user),password:pw})});
  const j=await r.json();
  if(!r.ok){if(r.status===429)return {err:"rate"};const f=await fail();return f.blocked?{err:"blocked",until:f.until}:{err:"bad",left:f.left}}
  let role=null;try{role=await readRole(j.user?.id,j.access_token)}catch(e){return {err:"db",msg:e.message}}
  if(!role){revoke({at:j.access_token});const f=await fail();return f.blocked?{err:"blocked",until:f.until}:{err:"notadmin"}}
  setSess("adm",j);const now=Date.now();SS.set("fi_adm",{tok:"sb",uid:j.user.id,start:now,last:now});SS.set("fi_admmail",mail(user));SS.set("fi_admrole",role);
  return {ok:true}
 }catch(e){return {err:"net",msg:String(e.message||e)}}}
async function readRole(uid,at){if(!uid||!at)return null;
 const rows=await req("/rest/v1/admins?select=uid,owner,perms&uid=eq."+encodeURIComponent(uid),{headers:{Authorization:"Bearer "+at}});
 if(!Array.isArray(rows)||rows.length!==1)return null;return {uid,owner:rows[0].owner===true,perms:Array.isArray(rows[0].perms)?rows[0].perms:[]}}
function adminLogout(){const o=sess("adm");setSess("adm",null);SS.del("fi_admmail");SS.del("fi_admrole");window.FISEC?.adminOut();return revoke(o)}
function role(){const o=SS.get("fi_admrole",null);return o&&o.uid===sess("adm")?.uid&&window.FISEC?.adminOn()?o:null}
/* permissions are per action; an older whole-section permission (leads, users, projects, reviews, settings) covers its section. Same rules as is_admin() in supabase/schema.sql */
const PGROUP={leads_view:"leads",leads_edit:"leads",leads_del:"leads",users_view:"users",users_del:"users",proj_edit:"projects",proj_del:"projects",rev_view:"reviews",rev_ok:"reviews",rev_del:"reviews",texts:"settings",set_edit:"settings",media:"settings",kb:"settings"};
const covers=(perms,p)=>perms.includes(p)||perms.includes(PGROUP[p])||(p==="stats"&&["leads","users","projects","reviews","settings"].some(x=>perms.includes(x)));
function can(p){if(!cloud)return true;const o=role();return !!o&&(o.owner||covers(o.perms,p))}
/* re-read the signed-in admin's role, so that a change made by the owner applies without a new sign-in */
async function myRole(){if(!cloud)return true;const s=sess("adm"),t=await token("adm");if(!s||!t)return false;const o=await readRole(s.uid,t);if(!o)return false;SS.set("fi_admrole",o);return true}
/* what the panel reads: also the adm_ rows, which only admins may see and which are never kept for the public pages */
async function kvAdmin(){if(!cloud)return LS.get("fi_kv",{});const rows=await req("/rest/v1/site_kv?select=k,v",{kind:"adm"});const o={},pub={};(rows||[]).forEach(r=>{o[r.k]=r.v;if(!r.k.startsWith("adm_"))pub[r.k]=r.v});LS.set("fi_kvc",pub);return o}
let info={ver:0,ip:""};
async function panelInfo(){if(!cloud)return info={ver:5,ip:""};try{info=await rpc("panel_info",{},"adm")||info}catch(e){info={ver:0,ip:""}}return info}
async function clear(table){if(!cloud){LS.set(LOC[table],[]);return}return req(`/rest/v1/${table}?id=gte.0`,{method:"DELETE",kind:"adm",headers:{Prefer:"return=minimal"}})}
const LOC={leads:"fi_leads",reviews:"fi_reviews",visits:"fi_visits"};
async function list(table,{limit=1000,order="t.desc",since,offset=0}={}){
 if(!cloud){if(table==="profiles")return Object.entries(LS.get("fi_accts",{})).map(([u,v])=>({id:u,username:u,name:v.user?.name||"",phone:v.user?.phone||"",gender:v.user?.g||"",data:v,created_at:v.created||"",last_seen:v.at?new Date(v.at).toISOString():""}));
  let a=LS.get(LOC[table],[]).slice().reverse();if(since)a=a.filter(r=>r.t>=since);return a.slice(offset,offset+limit)}
 let q=`/rest/v1/${table}?select=*&order=${order}&limit=${limit}`;if(offset)q+="&offset="+offset;if(since)q+="&t=gte."+encodeURIComponent(since);return req(q,{kind:"adm"})}
async function update(table,id,patch){
 if(!cloud){LS.set(LOC[table],LS.get(LOC[table],[]).map(r=>r.id===id?{...r,...patch}:r));return}
 return req(`/rest/v1/${table}?id=eq.${encodeURIComponent(id)}`,{method:"PATCH",kind:"adm",headers:{Prefer:"return=minimal"},body:patch})}
async function remove(table,id){
 if(!cloud){if(table==="profiles"){const a=LS.get("fi_accts",{});delete a[id];LS.set("fi_accts",a);return}LS.set(LOC[table],LS.get(LOC[table],[]).filter(r=>r.id!==id));return}
 return req(`/rest/v1/${table}?id=eq.${encodeURIComponent(id)}`,{method:"DELETE",kind:"adm",headers:{Prefer:"return=minimal"}})}
async function upload(file,folder){
 if(!cloud)return await new Promise((ok,no)=>{const fr=new FileReader();fr.onload=()=>ok(fr.result);fr.onerror=no;fr.readAsDataURL(file)});
 const ext=(file.name.split(".").pop()||"jpg").toLowerCase().replace(/[^a-z0-9]/g,"");
 const path=(folder||"misc")+"/"+Date.now().toString(36)+Math.random().toString(36).slice(2,6)+"."+ext;
 await req("/storage/v1/object/media/"+path,{method:"POST",kind:"adm",raw:true,body:file,headers:{"Content-Type":file.type||"image/jpeg","x-upsert":"true","cache-control":"31536000"}});
 return C.url+"/storage/v1/object/public/media/"+path}
async function admins(){return rpc("list_admins",{},"adm")}
async function fails(){if(!cloud)return [];return rpc("list_fails",{},"adm")}
async function unfail(ip){return rpc("clear_fail",{ip},"adm")}
async function addAdmin(email,perms){return rpc("add_admin",{email:mail(email),perms},"adm")}
/* delete a user completely (needs update 4 of forsat-schema.sql); before that, only the profile row is removed. Their reviews stay. */
async function deleteUser(id){if(!cloud)return remove("profiles",id);try{return await req("/rest/v1/rpc/delete_user",{method:"POST",body:{target:id},kind:"adm"})}catch(e){if(e&&(e.status===404||/PGRST202|function/i.test(String(e.message||""))))return remove("profiles",id);throw e}}
async function setAdminPerms(uid,perms){return rpc("set_admin_perms",{uid,perms},"adm")}
async function removeAdmin(uid){return rpc("remove_admin",{uid},"adm")}
async function adminPassword(pw){if(!cloud)return {err:"local"};try{await req("/auth/v1/user",{method:"PUT",kind:"adm",body:{password:pw}});return {ok:true}}catch(e){return {err:e.message}}}

window.FIDB={deleteUser,cloud,kvAll,kvCache,kvSet,logVisit,addLead,addReview,reviews,userSignup,userLogin,userSave,userLogout,touch,myRequests,hasUserSess:()=>!!sess("usr"),
 adminLogin,adminLogout,can,isAdmin:()=>!!role(),isOwner:()=>!cloud||role()?.owner===true,adminEmail:()=>SS.get("fi_admmail",""),list,update,remove,upload,clear,myRole,kvAdmin,panelInfo,covers,setAdminPerms,admins,addAdmin,removeAdmin,adminPassword,fails,unfail};
})();
