-- Forsat Istanbul update 3 (2026-12-22): reviews appear on the site right away, without admin approval.
-- The admin panel can still hide a review. A review stays when its writer's account is deleted.
alter table public.reviews alter column approved set default true;
create or replace function public.add_review(p jsonb) returns void language plpgsql security definer set search_path=public as $$
begin
  if (select count(*) from reviews r where r.ip=req_ip() and t>now()-interval '1 day')>=5 then raise exception 'rate'; end if;
  insert into reviews(name,text,stars,project,uid,ip,approved) values(left(p->>'name',40),left(p->>'text',800),greatest(1,least(5,coalesce((p->>'stars')::int,5))),left(p->>'project',12),auth.uid(),req_ip(),true);
end $$;
