-- Run once on a dedicated clinic Supabase project. No public database access.
begin;
create table if not exists public.admin_users (
 user_id uuid primary key references auth.users(id) on delete cascade,
 role text not null default 'editor' check(role in ('owner','editor')),
 created_at timestamptz not null default now()
);
create table if not exists public.cms_entries (
 id uuid primary key default gen_random_uuid(),
 kind text not null check(kind in ('banners','products','conditions','benefits','testimonials','company','contact','seo','media')),
 title text not null check(char_length(title) between 1 and 200),
 description text not null default '' check(char_length(description)<=10000),
 image_url text not null default '',
 data jsonb not null default '{}'::jsonb check(jsonb_typeof(data)='object'),
 published boolean not null default false,
 sort_order integer not null default 0,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create index if not exists cms_public_idx on public.cms_entries(kind,published,sort_order);
create table if not exists public.enquiries (
 id uuid primary key default gen_random_uuid(),
 name text not null, email text, phone text, subject text not null, message text not null,
 status text not null default 'new' check(status in ('new','contacted','closed')),
 created_at timestamptz not null default now()
);
create table if not exists public.subscribers (
 id uuid primary key default gen_random_uuid(),
 email text not null unique, active boolean not null default true,
 created_at timestamptz not null default now()
);
create table if not exists public.request_limits (
 bucket text primary key, hits integer not null, expires_at timestamptz not null
);
alter table public.admin_users enable row level security;
alter table public.cms_entries enable row level security;
alter table public.enquiries enable row level security;
alter table public.subscribers enable row level security;
alter table public.request_limits enable row level security;
revoke all on public.admin_users,public.cms_entries,public.enquiries,public.subscribers,public.request_limits from anon,authenticated;
grant all on public.admin_users,public.cms_entries,public.enquiries,public.subscribers,public.request_limits to service_role;
create or replace function public.consume_rate_limit(p_bucket text,p_max integer)
returns boolean language plpgsql security invoker set search_path=public as $$
declare n integer;
begin
 insert into public.request_limits(bucket,hits,expires_at) values(p_bucket,1,now()+interval '1 hour')
 on conflict(bucket) do update set hits=case when request_limits.expires_at<now() then 1 else request_limits.hits+1 end,
 expires_at=case when request_limits.expires_at<now() then now()+interval '1 hour' else request_limits.expires_at end
 returning hits into n;
 return n<=p_max;
end; $$;
revoke all on function public.consume_rate_limit(text,integer) from public,anon,authenticated;
grant execute on function public.consume_rate_limit(text,integer) to service_role;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('clinic-media','clinic-media',true,4194304,array['image/jpeg','image/png','image/webp','image/gif'])
on conflict(id) do nothing;
commit;
-- After creating the first real user via Supabase Auth dashboard:
-- insert into public.admin_users(user_id,role) values ('AUTH_USER_UUID','owner');
