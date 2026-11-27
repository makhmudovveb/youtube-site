-- Run once on an existing Supabase project to add independent roulette pools.
create table if not exists public.spin_topics (
  id text primary key,
  kind text not null check (kind in ('article','grammar')),
  day integer not null check (day >= 1),
  title text not null,
  info text not null default ''
);
alter table public.spin_topics enable row level security;
grant select, insert, update, delete on public.spin_topics to anon, authenticated;
drop policy if exists "Public read spin topics" on public.spin_topics;
create policy "Public read spin topics" on public.spin_topics for select using (true);
drop policy if exists "Admin manage spin topics" on public.spin_topics;
create policy "Admin manage spin topics" on public.spin_topics for all to authenticated
  using ((auth.jwt()->'app_metadata'->>'role')='admin')
  with check ((auth.jwt()->'app_metadata'->>'role')='admin');
