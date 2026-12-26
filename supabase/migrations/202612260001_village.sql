begin;

-- Only the Next.js server uses this schema.
create schema if not exists village;
revoke all on schema village from public, anon, authenticated;
create table village.rooms (
  code text primary key,
  snapshot jsonb not null,
  seats integer not null check (seats between 1 and 29),
  expires bigint not null
);

-- One private projection per seat. Removed players receive a null view.
create table public.village_views (
  id bigint generated always as identity primary key,
  code text not null,
  player text not null,
  project text not null,
  payload text,
  expires bigint not null,
  unique (code, player)
);
alter table public.village_views enable row level security;
revoke all on public.village_views from public, anon, authenticated;
grant select on public.village_views to authenticated;
create policy own_village_view on public.village_views for select to authenticated
using (
  player = (select auth.jwt() ->> 'sub')
  and project = (select auth.jwt() ->> 'aud')
  and 'https://securetoken.google.com/' || project = (select auth.jwt() ->> 'iss')
  and expires > extract(epoch from now()) * 1000
);
alter publication supabase_realtime add table public.village_views;
commit;
