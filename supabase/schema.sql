create extension if not exists vector;
create table public.members (id uuid primary key default gen_random_uuid(), email text unique not null, created_at timestamptz default now());
create table public.otp (email text primary key, hash text not null, expires timestamptz not null, sent timestamptz not null default now(), attempts integer not null default 0);
create table public.profiles (id uuid primary key references public.members(id), name text not null, answers jsonb not null, embedding vector(384), updated_at timestamptz default now());
create table public.swipes (actor uuid references public.members(id), target uuid references public.members(id), accepted boolean not null, primary key(actor,target), check(actor<>target));
create table public.matches (id uuid primary key default gen_random_uuid(), first_user uuid references public.members(id), second_user uuid references public.members(id), first_consent boolean default false, second_consent boolean default false, created_at timestamptz default now(), unique(first_user,second_user), check(first_user<second_user));
create table public.blocks (actor uuid references public.members(id), target uuid references public.members(id), primary key(actor,target));
create table public.reports (id uuid primary key default gen_random_uuid(), actor uuid references public.members(id), target uuid references public.members(id), reason text not null, created_at timestamptz default now());
create table public.notifications (id uuid primary key default gen_random_uuid(), member uuid references public.members(id), message text not null, seen boolean default false, created_at timestamptz default now());
alter table public.members enable row level security;
alter table public.otp enable row level security;
alter table public.profiles enable row level security;
alter table public.swipes enable row level security;
alter table public.matches enable row level security;
alter table public.blocks enable row level security;
alter table public.reports enable row level security;
alter table public.notifications enable row level security;
create or replace function public.issue_otp(p_email text,p_hash text) returns boolean language plpgsql security definer set search_path=public as $$
begin
insert into otp(email,hash,expires) values(p_email,p_hash,now()+interval '10 minutes') on conflict(email) do update set hash=excluded.hash,expires=excluded.expires,sent=now(),attempts=0 where otp.sent<now()-interval '1 minute';
return found;
end $$;
create or replace function public.verify_otp(p_email text,p_hash text) returns uuid language plpgsql security definer set search_path=public as $$
declare entry otp; result uuid;
begin
select * into entry from otp where email=p_email for update;
if not found or entry.expires<now() or entry.attempts>=5 then return null; end if;
update otp set attempts=attempts+1 where email=p_email;
if entry.hash<>p_hash then return null; end if;
delete from otp where email=p_email;
insert into members(email) values(p_email) on conflict(email) do update set email=excluded.email returning id into result;
return result;
end $$;
revoke all on function public.issue_otp(text,text) from public,anon,authenticated;
revoke all on function public.verify_otp(text,text) from public,anon,authenticated;
grant execute on function public.issue_otp(text,text) to service_role;
grant execute on function public.verify_otp(text,text) to service_role;
create or replace function public.connect_members(p_actor uuid,p_target uuid,p_accept boolean) returns boolean language plpgsql security definer set search_path=public as $$
declare paired boolean:=false;
begin
perform pg_advisory_xact_lock(hashtextextended(least(p_actor,p_target)::text||greatest(p_actor,p_target)::text,0));
if p_actor=p_target or exists(select 1 from blocks where (actor=p_actor and target=p_target) or (actor=p_target and target=p_actor)) then raise exception 'Connection unavailable'; end if;
insert into swipes values(p_actor,p_target,p_accept) on conflict(actor,target) do update set accepted=excluded.accepted;
if p_accept and exists(select 1 from swipes where actor=p_target and target=p_actor and accepted) then
insert into matches(first_user,second_user) values(least(p_actor,p_target),greatest(p_actor,p_target)) on conflict do nothing;
if found then insert into notifications(member,message) values(p_actor,'You have a new mutual match.'),(p_target,'You have a new mutual match.'); end if;
paired:=true;
end if;
return paired;
end $$;
revoke all on function public.connect_members(uuid,uuid,boolean) from public,anon,authenticated;
grant execute on function public.connect_members(uuid,uuid,boolean) to service_role;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('resumes','resumes',false,5242880,array['application/pdf']) on conflict(id) do nothing;
create or replace function public.candidate_profiles(p_actor uuid) returns table(id uuid,name text,answers jsonb) language sql security definer set search_path=public as $$
select p.id,p.name,p.answers from profiles p
where p.id<>p_actor and not exists(select 1 from swipes s where s.actor=p_actor and s.target=p.id)
and not exists(select 1 from blocks b where (b.actor=p_actor and b.target=p.id) or (b.actor=p.id and b.target=p_actor))
order by p.embedding <=> (select me.embedding from profiles me where me.id=p_actor) nulls last,p.updated_at desc limit 30;
$$;
revoke all on function public.candidate_profiles(uuid) from public,anon,authenticated;
grant execute on function public.candidate_profiles(uuid) to service_role;
