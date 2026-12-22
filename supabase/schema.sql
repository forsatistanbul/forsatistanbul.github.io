-- Forsat Istanbul database (Supabase): the whole database in one file (includes updates 2 to 5).
-- Run in: Supabase → SQL Editor → New query → paste all → Run.
-- Safe to run again and again: it only creates what is missing and replaces functions and policies.
-- It never deletes or resets users, admins, reviews, requests, visits or settings.

-- ============ tables ============
create table if not exists public.profiles(
  id uuid primary key references auth.users on delete cascade,
  username text unique, name text, phone text, gender text,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(), last_seen timestamptz);
create table if not exists public.admins(
  uid uuid primary key references auth.users on delete cascade,
  owner boolean not null default false, perms text[] not null default '{}');
create table if not exists public.leads(
  id bigserial primary key, t timestamptz not null default now(),
  src text not null, vid text, dev text, text text, st text not null default 'new', reply text,
  uid uuid references auth.users on delete set null, ip text);
create table if not exists public.reviews(
  id bigserial primary key, t timestamptz not null default now(),
  name text, text text not null, stars int not null default 5, project text,
  approved boolean not null default true, uid uuid references auth.users on delete set null, ip text);
create table if not exists public.visits(
  id bigserial primary key, t timestamptz not null default now(),
  vid text, dev text, ref text, page text, w int, lang text, ip text);
create table if not exists public.site_kv(k text primary key, v jsonb, updated_at timestamptz default now());
create table if not exists public.admin_fails(ip text primary key, n int not null default 0, until timestamptz, at timestamptz default now());
-- columns that older copies of these tables may lack (nothing happens if they exist)
alter table public.profiles add column if not exists username text, add column if not exists name text, add column if not exists phone text, add column if not exists gender text,
  add column if not exists data jsonb not null default '{}'::jsonb, add column if not exists created_at timestamptz not null default now(), add column if not exists last_seen timestamptz;
alter table public.admins add column if not exists owner boolean not null default false, add column if not exists perms text[] not null default '{}';
alter table public.leads add column if not exists vid text, add column if not exists dev text, add column if not exists text text, add column if not exists st text not null default 'new',
  add column if not exists reply text, add column if not exists uid uuid references auth.users on delete set null, add column if not exists ip text;
alter table public.reviews add column if not exists project text, add column if not exists approved boolean not null default true,
  add column if not exists uid uuid references auth.users on delete set null, add column if not exists ip text;
alter table public.visits add column if not exists ref text, add column if not exists page text, add column if not exists w int, add column if not exists lang text, add column if not exists ip text;
alter table public.site_kv add column if not exists updated_at timestamptz default now();
alter table public.admin_fails add column if not exists until timestamptz, add column if not exists at timestamptz default now(), add column if not exists who text;
-- update 5: more visit details, a private note on requests, last address and device of a user, when an admin was added
alter table public.visits add column if not exists br text, add column if not exists os text, add column if not exists country text, add column if not exists usr text;
alter table public.leads add column if not exists note text;
alter table public.profiles add column if not exists last_ip text, add column if not exists dev text;
alter table public.admins add column if not exists added_at timestamptz default now();
-- update 5 (replaces update 3): every new review waits until an admin approves it in the panel; reviews already on the site stay there
alter table public.reviews alter column approved set default false;
create index if not exists leads_t on public.leads(t desc);
create index if not exists leads_uid on public.leads(uid);
create index if not exists visits_t on public.visits(t desc);

-- ============ helpers ============
create or replace function public.req_ip() returns text language sql stable as $$
  select coalesce(split_part(current_setting('request.headers',true)::json->>'x-forwarded-for',',',1),'') $$;
-- update 5: permissions are now per action (leads_view, leads_edit, leads_del, ...). The older whole-section permissions
-- (leads, users, projects, reviews, settings) keep working: each one still means everything in its section.
create or replace function public.perm_group(perm text) returns text language sql immutable as $$
  select case
    when perm in ('leads_view','leads_edit','leads_del') then 'leads'
    when perm in ('users_view','users_del') then 'users'
    when perm in ('proj_edit','proj_del') then 'projects'
    when perm in ('rev_view','rev_ok','rev_del') then 'reviews'
    when perm in ('texts','set_edit','media','kb') then 'settings' end $$;
create or replace function public.is_admin(perm text default null) returns boolean
language sql stable security definer set search_path=public as $$
  select exists(select 1 from admins a where a.uid=auth.uid() and (a.owner or perm is null or perm=any(a.perms)
    or perm_group(perm)=any(a.perms)
    or (perm='stats' and a.perms && array['leads','users','projects','reviews','settings']))) $$;
-- which permission a row of site_kv needs for writing
create or replace function public.kv_can(k text) returns boolean language sql stable security definer set search_path=public as $$
  select case k
    when 'projects' then is_admin('proj_edit') when 'adm_inbox' then is_admin('proj_edit') when 'adm_drv' then is_admin('proj_edit')
    when 'news' then is_admin('texts') or is_admin('set_edit')
    when 'texts' then is_admin('texts') when 'kb' then is_admin('kb')
    when 'settings' then is_admin('set_edit') or is_admin('media')
    else is_admin('set_edit') end $$;

-- ============ row level security ============
alter table public.profiles enable row level security;
alter table public.admins enable row level security;
alter table public.leads enable row level security;
alter table public.reviews enable row level security;
alter table public.visits enable row level security;
alter table public.site_kv enable row level security;
alter table public.admin_fails enable row level security;

drop policy if exists p_own_sel on public.profiles; create policy p_own_sel on public.profiles for select using (id=auth.uid() or is_admin('users_view'));
drop policy if exists p_own_ins on public.profiles; create policy p_own_ins on public.profiles for insert with check (id=auth.uid());
drop policy if exists p_own_upd on public.profiles; create policy p_own_upd on public.profiles for update using (id=auth.uid()) with check (id=auth.uid());
drop policy if exists p_adm_del on public.profiles; create policy p_adm_del on public.profiles for delete using (is_admin('users_del'));

drop policy if exists a_sel on public.admins; create policy a_sel on public.admins for select using (uid=auth.uid());

drop policy if exists l_sel on public.leads; create policy l_sel on public.leads for select using (is_admin('leads_view'));
drop policy if exists l_upd on public.leads; create policy l_upd on public.leads for update using (is_admin('leads_edit'));
drop policy if exists l_del on public.leads; create policy l_del on public.leads for delete using (is_admin('leads_del'));

drop policy if exists r_pub on public.reviews; create policy r_pub on public.reviews for select using (approved or is_admin('rev_view'));
drop policy if exists r_upd on public.reviews; create policy r_upd on public.reviews for update using (is_admin('rev_ok'));
drop policy if exists r_del on public.reviews; create policy r_del on public.reviews for delete using (is_admin('rev_del'));

drop policy if exists v_sel on public.visits; create policy v_sel on public.visits for select using (is_admin('stats'));
drop policy if exists v_del on public.visits; create policy v_del on public.visits for delete using (is_admin('stats_del'));

-- rows whose name starts with adm_ (new projects waiting for approval, Google client id) are for admins only
drop policy if exists kv_pub on public.site_kv; create policy kv_pub on public.site_kv for select using (k not like 'adm\_%' or is_admin('proj_edit') or is_admin('set_edit'));
drop policy if exists kv_ins on public.site_kv; create policy kv_ins on public.site_kv for insert with check (kv_can(k));
drop policy if exists kv_upd on public.site_kv; create policy kv_upd on public.site_kv for update using (kv_can(k)) with check (kv_can(k));
-- finer checks inside a row: removing or restoring projects needs proj_del; an admin who may only change photos cannot change other settings
create or replace function public.kv_live(v jsonb) returns text[] language sql immutable as $$
  select coalesce(array_agg(e->>'code' order by e->>'code'),'{}') from jsonb_array_elements(case when jsonb_typeof(v)='array' then v else '[]'::jsonb end) e
  where coalesce(e->>'gone','false')<>'true' $$;
create or replace function public.kv_gone(v jsonb) returns text[] language sql immutable as $$
  select coalesce(array_agg(e->>'code'),'{}') from jsonb_array_elements(case when jsonb_typeof(v)='array' then v else '[]'::jsonb end) e where e->>'gone'='true' $$;
create or replace function public.kv_guard() returns trigger language plpgsql security definer set search_path=public as $$
begin
  if auth.uid() is null then return new; end if;
  if new.k='projects' and not is_admin('proj_del') and
     (not kv_live(old.v) <@ kv_live(new.v) or kv_gone(old.v) && kv_live(new.v) or not kv_gone(old.v) <@ kv_gone(new.v)) then raise exception 'no permission: proj_del'; end if;
  if new.k='settings' and not is_admin('set_edit') and
     (coalesce(new.v,'{}')-'hero'-'heroAuto') is distinct from (coalesce(old.v,'{}')-'hero'-'heroAuto') then raise exception 'no permission: set_edit'; end if;
  return new;
end $$;
drop trigger if exists kv_guard_t on public.site_kv;
create trigger kv_guard_t before update on public.site_kv for each row execute function public.kv_guard();

-- ============ visitor functions (anyone may call; inputs are trimmed and rate limited) ============
create or replace function public.add_lead(p jsonb) returns void language plpgsql security definer set search_path=public as $$
declare v_ip text:=req_ip();
begin
  if (select count(*) from leads l where l.ip=v_ip and t>now()-interval '1 hour')>=40 then raise exception 'rate'; end if;
  if coalesce(p->>'src','') not in ('request','call','wa','ai','ticket','guide') then raise exception 'bad src'; end if;
  insert into leads(src,vid,dev,text,uid,ip) values(p->>'src',left(p->>'vid',20),left(p->>'dev',20),left(p->>'text',3000),auth.uid(),v_ip);
end $$;
-- update 4: swear words in reviews and names are masked (f***), the review itself is kept. Ordinary words are left alone:
-- only whole words (or a stem with its endings) are matched, after undoing the usual tricks (spaces or dots between letters,
-- repeated letters, half-spaces, Arabic letter forms, digits for letters).
create or replace function public.rv_norm(w text,fold boolean) returns text language sql immutable as $$
  select regexp_replace(
    case when fold then translate(translate(x,'çşğıöüâîû','csgiouaiu'),'013457@$','oieastas') else x end,
    '(.)\1+','\1','g')
  from (select regexp_replace(translate(lower(w),'يكةأإآؤۀئىٱ','یکهاااوهییا'),'[ًٌٍَُِّْـ‌‍‎‏]','','g') x) s
$$;
create or replace function public.rv_bad(n text,raw text) returns boolean language plpgsql immutable as $$
declare
  -- exact words (an ending such as -ha, -i, -s, -ler is allowed after them)
  ex text[]:=array['جنده','جندگی','مادرجنده','ننهجنده','جاکش','جاکشی','کسکش','کصکش','کسخل','کصخل','کسشر','کصشر','کسشعر','کصشعر','کسننه','کصننه','کصکلک','کسکلک','کسده','کصده','خارکسده','خارکصده','خوارکسده','خوارکصده','کسامک','کصامک',
    'کیر','کیری','کیرم','کیرت','کیرخر','کیرمو','کونی','کونکش','کونده','کونیه','حرومزاده','حرامزاده','بیناموس','بیشرف','گوه','گهخور','گوهخور','رید','ریدم','ریدی','رینی','لاشی','قرمساق','دیوث','دیوس','پفیوز','ننتو','پدرسگ','پدرسوخته','تخمی','تخمسگ','سگپدر','بیپدر','بیپدرمادر','الدنگ',
    'شرموطه','عرص','منیوک','زب','طیز','قحبه','خول','متناک','کسختک','کسخت',
    'jende','jendeh','jendegi','madarjende','madarjendeh','nanejende','jakesh','jaakesh','kaskesh','koskesh','kosekesh','koskhol','kosshe','koskholi','kosnane','kiram','kiri','kiret','kirkhar','kirmo','kooni','kuni','koonkesh','haroomzade','haramzade','haromzade','binamoos','binamus','bisharaf','gooh','gooz','ridam','ridi','lashi','ghoromsagh','dayus','dayoos','pofyooz','pedarsag','pedarsookhte','tokhmi','sharmouta','sharmuta','manyok','kahba',
    'fuck','fucker','fuckers','fucking','fuckin','fucked','motherfucker','mf','wtf','stfu','shit','bullshit','shitty','bitch','bitches','bastard','asshole','cunt','whore','slut','wanker','twat','retard','faggot','fag','dickhead','douchebag','jackass','scumbag',
    'amk','aq','amq','aminakoyim','aminakoyayim','aminakoydugum','amcik','orospu','orosbu','siktir','sikerim','sikeyim','siktim','yarrak','yarak','yarram','ibne','kahpe','pezevenk','gavat','serefsiz','pust','dalyarak','gotveren'];
  -- stems that may start a longer word (four letters or more)
  st text[]:=array['fuck','motherf','bullsh','bitch','asshol','cunt','whore','slut','wank','faggot','orospu','siktir','sikerim','sikey','yarrak','pezeven','serefsiz','aminako','amcik','gotver','dalyar',
    'جنده','مادرجند','جاکش','کسکش','کصکش','کسخل','کصخل','کسشر','کصشر','کسشعر','کصشعر','حرومزاد','حرامزاد','بیناموس','قرمساق','شرموط','منیوک','متناک','قحبه','کیرخر','کونکش',
    'jende','madarjend','jakesh','kaskesh','koskesh','koskhol','haroomzad','haramzad','binamoo','ghoromsag','sharmout'];
  -- checked before folding, so that ordinary words they would fold into stay untouched (göt → got, piç → pic)
  rw text[]:=array['sik','sikik','göt','götü','götün','götveren','piç','piçler','şerefsiz','puşt'];
  sfx text[]:=array['','ها','های','هایی','ای','ی','یی','ه','ا','ان','ات','ت','ش','م','تون','شون','مون','s','es','ed','er','ers','y','ler','lar','i','e','a','in','un','u','ı'];
  x text; s text;
begin
  if n is null or n='' then return false; end if;
  if rv_norm(raw,false)=any(select rv_norm(r,false) from unnest(rw) r) then return true; end if;
  if n=any(select rv_norm(q,true) from unnest(ex) q) then return true; end if;
  foreach s in array sfx loop
    if s<>'' and right(n,char_length(s))=s and char_length(n)-char_length(s)>=2 then
      x:=left(n,char_length(n)-char_length(s));
      if x=any(select rv_norm(q,true) from unnest(ex) q) then return true; end if;
    end if;
  end loop;
  foreach s in array st loop
    if char_length(rv_norm(s,true))>=4 and left(n,char_length(rv_norm(s,true)))=rv_norm(s,true) then return true; end if;
  end loop;
  return false;
end $$;
create or replace function public.rv_clean(t text) returns text language plpgsql immutable as $$
declare
  sep text:='[][[:space:].,!?؟،؛:;"''(){}«»_*/\\|~^+=<>#%&…٬٫-]';
  tok text[]:='{}'; isw boolean[]:='{}'; m text[]; i int; j int; k int; run text; w text; out text:='';
  zh text[]:=array['傻逼','煞笔','傻b','操你','肏','他妈的','你妈的','婊子','贱人','王八蛋','狗日','屌','鸡巴','尼玛','草泥马','去死吧','滚蛋','混蛋','妈逼','傻屌'];
begin
  if t is null then return null; end if;
  for m in select regexp_matches(t,'('||sep||'+)|((?:(?!'||sep||').)+)','g') loop
    if m[1] is not null then tok:=tok||m[1]; isw:=isw||false; else tok:=tok||m[2]; isw:=isw||true; end if;
  end loop;
  -- whole words
  for i in 1..coalesce(array_length(tok,1),0) loop
    if isw[i] and rv_bad(rv_norm(tok[i],true),tok[i]) then tok[i]:=left(tok[i],1)||repeat('*',greatest(2,char_length(tok[i])-1)); isw[i]:=false; end if;
  end loop;
  -- letters split by spaces or dots ("f u c k", "ک.ی.ر"): join runs of single letters
  i:=1;
  while i<=coalesce(array_length(tok,1),0) loop
    if isw[i] and char_length(tok[i])=1 then
      j:=i; run:=tok[i];
      while j+2<=array_length(tok,1) and not isw[j+1] and char_length(tok[j+1])<=2 and position(E'\n' in tok[j+1])=0 and isw[j+2] and char_length(tok[j+2])=1 loop
        j:=j+2; run:=run||tok[j];
      end loop;
      if j>i and rv_bad(rv_norm(run,true),run) then
        for k in i..j loop if isw[k] then tok[k]:='*'; end if; end loop;
        tok[i]:=left(run,1);
      end if;
      i:=j+1;
    else i:=i+1; end if;
  end loop;
  for i in 1..coalesce(array_length(tok,1),0) loop out:=out||tok[i]; end loop;
  -- Chinese has no spaces between words: mask the known phrases wherever they are
  foreach w in array zh loop out:=replace(out,w,repeat('*',char_length(w))); end loop;
  return out;
end $$;
-- update 4 (22 Dec): only signed-in visitors can review; the name comes from their account, the stars must be chosen (1 to 5)
create or replace function public.add_review(p jsonb) returns void language plpgsql security definer set search_path=public as $$
declare v_uid uuid:=auth.uid(); v_name text; v_st int; v_txt text:=trim(coalesce(p->>'text',''));
begin
  if v_uid is null then raise exception 'auth'; end if;
  select coalesce(nullif(trim(pr.name),''),pr.username) into v_name from profiles pr where pr.id=v_uid;
  if v_name is null then raise exception 'auth'; end if;
  if coalesce(p->>'stars','') !~ '^[1-5]$' then raise exception 'stars'; end if;
  v_st:=(p->>'stars')::int;
  if length(v_txt)<3 then raise exception 'text'; end if;
  if (select count(*) from reviews r where (r.uid=v_uid or r.ip=req_ip()) and r.t>now()-interval '1 day')>=5 then raise exception 'rate'; end if;
  insert into reviews(name,text,stars,project,uid,ip,approved) values(left(rv_clean(v_name),40),left(rv_clean(v_txt),800),v_st,left(p->>'project',12),v_uid,req_ip(),false);
end $$;
-- update 4: deleting a user in the panel removes the account itself (it can no longer sign in);
-- their reviews and requests stay on the site with the name they had (uid becomes empty). Admins cannot be deleted this way.
create or replace function public.delete_user(target uuid) returns void language plpgsql security definer set search_path=public,auth as $$
begin
  if not is_admin('users_del') then raise exception 'denied'; end if;
  if exists(select 1 from admins a where a.uid=target) then raise exception 'admin'; end if;
  update reviews set uid=null where uid=target;
  update leads set uid=null where uid=target;
  delete from profiles where id=target;
  delete from auth.users where id=target;
end $$;
revoke all on function public.delete_user(uuid) from public, anon;
grant execute on function public.delete_user(uuid) to authenticated;
create or replace function public.log_visit(p jsonb) returns void language plpgsql security definer set search_path=public as $$
begin
  if (select count(*) from visits v where v.ip=req_ip() and t>now()-interval '1 hour')>=60 then return; end if;
  insert into visits(vid,dev,ref,page,w,lang,ip,br,os,country,usr) values(left(p->>'vid',20),left(p->>'dev',20),left(p->>'ref',60),left(p->>'page',120),
    case when p->>'w' ~ '^[0-9]{1,5}$' then (p->>'w')::int end,left(p->>'lang',20),req_ip(),left(p->>'br',30),left(p->>'os',30),
    left(nullif(current_setting('request.headers',true)::json->>'cf-ipcountry',''),4),(select left(pr.username,60) from profiles pr where pr.id=auth.uid()));
end $$;

-- ============ signed-in user functions ============
create or replace function public.touch_profile(p jsonb) returns void language sql security definer set search_path=public as $$
  update profiles set last_seen=now(),last_ip=req_ip(),dev=coalesce(left(p->>'dev',20),dev) where id=auth.uid() $$;
create or replace function public.my_leads(p jsonb) returns setof leads language sql stable security definer set search_path=public as $$
  select id,t,src,null::text,null::text,text,st,reply,uid,null::text,null::text from leads where uid=auth.uid() and auth.uid() is not null and src in ('request','call','ticket') order by t desc limit 50 $$;

-- ============ admin login protection (5 wrong tries per IP → blocked, doubling up to 1 hour) ============
create or replace function public.admin_gate(p jsonb) returns jsonb language sql stable security definer set search_path=public as $$
  select jsonb_build_object('blocked',coalesce(until>now(),false),'until',until) from (select (select until from admin_fails where ip=req_ip()) as until) s $$;
create or replace function public.admin_fail(p jsonb) returns jsonb language plpgsql security definer set search_path=public as $$
declare r admin_fails; begin
  insert into admin_fails(ip,n,who) values(req_ip(),1,left(p->>'who',80)) on conflict(ip) do update set n=admin_fails.n+1,at=now(),who=excluded.who returning * into r;
  if r.n>=5 then update admin_fails set until=now()+least(interval '60 min',interval '2 min'*power(2,least(5,r.n-5))) where ip=r.ip returning * into r; end if;
  return jsonb_build_object('blocked',coalesce(r.until>now(),false),'until',r.until,'left',greatest(0,5-r.n));
end $$;

-- ============ owner: manage admins ============
drop function if exists public.list_admins(jsonb);
create function public.list_admins(p jsonb) returns table(uid uuid,email text,owner boolean,perms text[],last_sign_in timestamptz,added_at timestamptz,me boolean) language sql stable security definer set search_path=public as $$
  select a.uid,u.email::text,a.owner,a.perms,u.last_sign_in_at,a.added_at,a.uid=auth.uid() from admins a join auth.users u on u.id=a.uid
  where exists(select 1 from admins o where o.uid=auth.uid() and o.owner) order by a.owner desc,a.added_at $$;
create or replace function public.set_admin_perms(p jsonb) returns void language plpgsql security definer set search_path=public as $$
begin
  if not exists(select 1 from admins o where o.uid=auth.uid() and o.owner) then raise exception 'owner only'; end if;
  update admins set perms=coalesce(array(select jsonb_array_elements_text(p->'perms')),'{}') where uid=(p->>'uid')::uuid and not owner;
end $$;
create or replace function public.add_admin(p jsonb) returns void language plpgsql security definer set search_path=public as $$
declare id uuid; begin
  if not exists(select 1 from admins o where o.uid=auth.uid() and o.owner) then raise exception 'owner only'; end if;
  select u.id into id from auth.users u where lower(u.email)=lower(p->>'email');
  if id is null then raise exception 'این کاربر پیدا نشد؛ اول باید در سایت ثبت‌نام کند'; end if;
  insert into admins(uid,owner,perms) values(id,false,coalesce(array(select jsonb_array_elements_text(p->'perms')),'{}'))
  on conflict(uid) do update set perms=excluded.perms;
end $$;
create or replace function public.remove_admin(p jsonb) returns void language plpgsql security definer set search_path=public as $$
begin
  if not exists(select 1 from admins o where o.uid=auth.uid() and o.owner) then raise exception 'owner only'; end if;
  delete from admins where uid=(p->>'uid')::uuid and not owner;
end $$;

-- ============ owner: see and unlock IP addresses locked after wrong admin passwords ============
drop function if exists public.list_fails(jsonb);
create function public.list_fails(p jsonb) returns table(ip text,n int,until timestamptz,at timestamptz,who text) language sql stable security definer set search_path=public as $$
  select f.ip,f.n,f.until,f.at,f.who from admin_fails f where exists(select 1 from admins o where o.uid=auth.uid() and o.owner) order by f.at desc limit 200 $$;
-- the panel asks this to know which parts of the database are ready
create or replace function public.panel_info(p jsonb) returns jsonb language sql stable security definer set search_path=public as $$
  select case when is_admin(null) then jsonb_build_object('ver',5,'ip',req_ip()) else jsonb_build_object('ver',5) end $$;
create or replace function public.clear_fail(p jsonb) returns void language plpgsql security definer set search_path=public as $$
begin
  if not exists(select 1 from admins o where o.uid=auth.uid() and o.owner) then raise exception 'owner only'; end if;
  delete from admin_fails where ip=p->>'ip';
end $$;

-- ============ photo storage ============
insert into storage.buckets(id,name,public) values('media','media',true) on conflict(id) do nothing;
drop policy if exists m_read on storage.objects; create policy m_read on storage.objects for select using (bucket_id='media');
drop policy if exists m_ins on storage.objects; create policy m_ins on storage.objects for insert with check (bucket_id='media' and (public.is_admin('proj_edit') or public.is_admin('media')));
drop policy if exists m_upd on storage.objects; create policy m_upd on storage.objects for update using (bucket_id='media' and (public.is_admin('proj_edit') or public.is_admin('media')));
drop policy if exists m_del on storage.objects; create policy m_del on storage.objects for delete using (bucket_id='media' and (public.is_admin('proj_edit') or public.is_admin('media')));

-- ============ owner and admins ============
-- Owner: anliayda52@gmail.com (signs in to the admin panel with this email).
-- Admin: username "kianabarnak" (all sections except managing admins).
-- They are given their roles automatically, whether their user is created before or after this file runs.
create or replace function public.make_owner() returns trigger language plpgsql security definer set search_path=public as $$
begin
  if lower(new.email)='anliayda52@gmail.com' then
    insert into public.admins(uid,owner) values(new.id,true) on conflict(uid) do update set owner=true;
  elsif lower(new.email)='kianabarnak@forsatistanbul.github.io' then
    insert into public.admins(uid,owner,perms) values(new.id,false,'{leads,users,projects,reviews,settings}') on conflict(uid) do nothing;
  end if;
  return new;
end $$;
drop trigger if exists on_owner_created on auth.users;
create trigger on_owner_created after insert on auth.users for each row execute function public.make_owner();
insert into public.admins(uid,owner) select id,true from auth.users where lower(email)='anliayda52@gmail.com' on conflict(uid) do update set owner=true;
insert into public.admins(uid,owner,perms) select id,false,'{leads,users,projects,reviews,settings}' from auth.users where lower(email)='kianabarnak@forsatistanbul.github.io' on conflict(uid) do nothing;

-- ============ every account appears in the admin "users" list ============
-- A profile row is made for every sign-up (also users created by hand in Supabase), and for older users that have none.
create or replace function public.make_profile() returns trigger language plpgsql security definer set search_path=public as $$
begin
  insert into public.profiles(id,username,name)
  values(new.id, case when new.email like '%@forsatistanbul.github.io' then split_part(new.email,'@',1) else new.email end,
         coalesce(new.raw_user_meta_data->>'name', split_part(new.email,'@',1)))
  on conflict do nothing;
  return new;
end $$;
drop trigger if exists on_user_profile on auth.users;
create trigger on_user_profile after insert on auth.users for each row execute function public.make_profile();
insert into public.profiles(id,username,name)
select u.id, case when u.email like '%@forsatistanbul.github.io' then split_part(u.email,'@',1) else u.email end, split_part(u.email,'@',1)
from auth.users u where not exists(select 1 from public.profiles p where p.id=u.id)
on conflict do nothing;
