-- Forsat Istanbul database (Supabase): the whole database in one file (includes updates 2 and 3).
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
alter table public.admin_fails add column if not exists until timestamptz, add column if not exists at timestamptz default now();
-- update 3: new reviews appear on the site at once (the admin panel can still hide one); existing reviews keep their state
alter table public.reviews alter column approved set default true;
create index if not exists leads_t on public.leads(t desc);
create index if not exists leads_uid on public.leads(uid);
create index if not exists visits_t on public.visits(t desc);

-- ============ helpers ============
create or replace function public.req_ip() returns text language sql stable as $$
  select coalesce(split_part(current_setting('request.headers',true)::json->>'x-forwarded-for',',',1),'') $$;
create or replace function public.is_admin(perm text default null) returns boolean
language sql stable security definer set search_path=public as $$
  select exists(select 1 from admins a where a.uid=auth.uid() and (a.owner or perm is null or perm=any(a.perms))) $$;

-- ============ row level security ============
alter table public.profiles enable row level security;
alter table public.admins enable row level security;
alter table public.leads enable row level security;
alter table public.reviews enable row level security;
alter table public.visits enable row level security;
alter table public.site_kv enable row level security;
alter table public.admin_fails enable row level security;

drop policy if exists p_own_sel on public.profiles; create policy p_own_sel on public.profiles for select using (id=auth.uid() or is_admin('users'));
drop policy if exists p_own_ins on public.profiles; create policy p_own_ins on public.profiles for insert with check (id=auth.uid());
drop policy if exists p_own_upd on public.profiles; create policy p_own_upd on public.profiles for update using (id=auth.uid()) with check (id=auth.uid());
drop policy if exists p_adm_del on public.profiles; create policy p_adm_del on public.profiles for delete using (is_admin('users'));

drop policy if exists a_sel on public.admins; create policy a_sel on public.admins for select using (uid=auth.uid());

drop policy if exists l_sel on public.leads; create policy l_sel on public.leads for select using (is_admin('leads'));
drop policy if exists l_upd on public.leads; create policy l_upd on public.leads for update using (is_admin('leads'));
drop policy if exists l_del on public.leads; create policy l_del on public.leads for delete using (is_admin('leads'));

drop policy if exists r_pub on public.reviews; create policy r_pub on public.reviews for select using (approved or is_admin('reviews'));
drop policy if exists r_upd on public.reviews; create policy r_upd on public.reviews for update using (is_admin('reviews'));
drop policy if exists r_del on public.reviews; create policy r_del on public.reviews for delete using (is_admin('reviews'));

drop policy if exists v_sel on public.visits; create policy v_sel on public.visits for select using (is_admin(null));

drop policy if exists kv_pub on public.site_kv; create policy kv_pub on public.site_kv for select using (true);
drop policy if exists kv_ins on public.site_kv; create policy kv_ins on public.site_kv for insert with check (is_admin(case when k='projects' then 'projects' else 'settings' end));
drop policy if exists kv_upd on public.site_kv; create policy kv_upd on public.site_kv for update using (is_admin(case when k='projects' then 'projects' else 'settings' end));

-- ============ visitor functions (anyone may call; inputs are trimmed and rate limited) ============
create or replace function public.add_lead(p jsonb) returns void language plpgsql security definer set search_path=public as $$
declare v_ip text:=req_ip();
begin
  if (select count(*) from leads l where l.ip=v_ip and t>now()-interval '1 hour')>=40 then raise exception 'rate'; end if;
  if coalesce(p->>'src','') not in ('request','call','wa','ai','ticket','guide') then raise exception 'bad src'; end if;
  insert into leads(src,vid,dev,text,uid,ip) values(p->>'src',left(p->>'vid',20),left(p->>'dev',20),left(p->>'text',3000),auth.uid(),v_ip);
end $$;
create or replace function public.add_review(p jsonb) returns void language plpgsql security definer set search_path=public as $$
begin
  if (select count(*) from reviews r where r.ip=req_ip() and t>now()-interval '1 day')>=5 then raise exception 'rate'; end if;
  insert into reviews(name,text,stars,project,uid,ip,approved) values(left(p->>'name',40),left(p->>'text',800),greatest(1,least(5,coalesce((p->>'stars')::int,5))),left(p->>'project',12),auth.uid(),req_ip(),true);
end $$;
create or replace function public.log_visit(p jsonb) returns void language plpgsql security definer set search_path=public as $$
begin
  if (select count(*) from visits v where v.ip=req_ip() and t>now()-interval '1 hour')>=60 then return; end if;
  insert into visits(vid,dev,ref,page,w,lang,ip) values(left(p->>'vid',20),left(p->>'dev',20),left(p->>'ref',60),left(p->>'page',120),nullif(p->>'w','')::int,left(p->>'lang',20),req_ip());
end $$;

-- ============ signed-in user functions ============
create or replace function public.touch_profile(p jsonb) returns void language sql security definer set search_path=public as $$
  update profiles set last_seen=now() where id=auth.uid() $$;
create or replace function public.my_leads(p jsonb) returns setof leads language sql stable security definer set search_path=public as $$
  select id,t,src,null::text,null::text,text,st,reply,uid,null::text from leads where uid=auth.uid() and auth.uid() is not null and src in ('request','call','ticket') order by t desc limit 50 $$;

-- ============ admin login protection (5 wrong tries per IP → blocked, doubling up to 1 hour) ============
create or replace function public.admin_gate(p jsonb) returns jsonb language sql stable security definer set search_path=public as $$
  select jsonb_build_object('blocked',coalesce(until>now(),false),'until',until) from (select (select until from admin_fails where ip=req_ip()) as until) s $$;
create or replace function public.admin_fail(p jsonb) returns jsonb language plpgsql security definer set search_path=public as $$
declare r admin_fails; begin
  insert into admin_fails(ip,n) values(req_ip(),1) on conflict(ip) do update set n=admin_fails.n+1,at=now() returning * into r;
  if r.n>=5 then update admin_fails set until=now()+least(interval '60 min',interval '2 min'*power(2,least(5,r.n-5))) where ip=r.ip returning * into r; end if;
  return jsonb_build_object('blocked',coalesce(r.until>now(),false),'until',r.until,'left',greatest(0,5-r.n));
end $$;

-- ============ owner: manage admins ============
create or replace function public.list_admins(p jsonb) returns table(uid uuid,email text,owner boolean,perms text[]) language sql stable security definer set search_path=public as $$
  select a.uid,u.email::text,a.owner,a.perms from admins a join auth.users u on u.id=a.uid
  where exists(select 1 from admins o where o.uid=auth.uid() and o.owner) $$;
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
create or replace function public.list_fails(p jsonb) returns table(ip text,n int,until timestamptz,at timestamptz) language sql stable security definer set search_path=public as $$
  select f.ip,f.n,f.until,f.at from admin_fails f where exists(select 1 from admins o where o.uid=auth.uid() and o.owner) order by f.at desc limit 200 $$;
create or replace function public.clear_fail(p jsonb) returns void language plpgsql security definer set search_path=public as $$
begin
  if not exists(select 1 from admins o where o.uid=auth.uid() and o.owner) then raise exception 'owner only'; end if;
  delete from admin_fails where ip=p->>'ip';
end $$;

-- ============ photo storage ============
insert into storage.buckets(id,name,public) values('media','media',true) on conflict(id) do nothing;
drop policy if exists m_read on storage.objects; create policy m_read on storage.objects for select using (bucket_id='media');
drop policy if exists m_ins on storage.objects; create policy m_ins on storage.objects for insert with check (bucket_id='media' and public.is_admin('projects'));
drop policy if exists m_upd on storage.objects; create policy m_upd on storage.objects for update using (bucket_id='media' and public.is_admin('projects'));
drop policy if exists m_del on storage.objects; create policy m_del on storage.objects for delete using (bucket_id='media' and public.is_admin('projects'));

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
