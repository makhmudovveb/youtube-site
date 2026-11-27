-- Free Supabase backend for study sections. Set app_metadata.role='admin' on the owner's Auth user.
create table if not exists public.study_topics (
  id text primary key, kind text not null check (kind in ('article','grammar')), day integer not null,
  content jsonb not null, created_at timestamptz not null default now()
);
create table if not exists public.study_progress (
  key text primary key, value jsonb not null, updated_at timestamptz not null default now()
);
create table if not exists public.study_cards (
  id text primary key, content jsonb not null, created_at timestamptz not null default now()
);
create table if not exists public.spin_topics (
  id text primary key, kind text not null check (kind in ('article','grammar')),
  day integer not null check(day >= 1), title text not null, info text not null default ''
);
create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade, first_name text not null default '',
  last_name text not null default '', birth_year integer not null default 0, telegram text not null default '', role text not null default 'user' check(role in ('user','admin'))
);
create table if not exists public.lessons (id text primary key, payload jsonb not null);
create table if not exists public.articles (id text primary key, payload jsonb not null);
create table if not exists public.contact_messages (id text primary key, payload jsonb not null);
create table if not exists public.chat_threads (user_id uuid primary key references auth.users(id) on delete cascade, participant_name text, participant_email text, updated_at timestamptz not null default now());
create table if not exists public.chat_messages (id text primary key, user_id uuid not null references auth.users(id) on delete cascade, created_at timestamptz not null default now(), payload jsonb not null);
create or replace function public.increment_lesson_views(lesson_id text) returns void language sql security definer set search_path=public as $$
  update public.lessons set payload=jsonb_set(payload,'{views}',to_jsonb(coalesce((payload->>'views')::integer,0)+1),true) where id=lesson_id;
$$;
grant execute on function public.increment_lesson_views(text) to anon, authenticated;
alter table public.profiles enable row level security;
alter table public.lessons enable row level security;
alter table public.articles enable row level security;
alter table public.contact_messages enable row level security;
alter table public.chat_threads enable row level security;
alter table public.chat_messages enable row level security;
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.study_topics, public.study_progress, public.study_cards, public.spin_topics, public.profiles, public.lessons, public.articles, public.contact_messages, public.chat_threads, public.chat_messages to anon, authenticated;
create policy "Users read own profile" on public.profiles for select to authenticated using (user_id=auth.uid() or (auth.jwt()->'app_metadata'->>'role')='admin');
create policy "Users insert own profile" on public.profiles for insert to authenticated with check(user_id=auth.uid() and role='user');
create policy "Users update own profile" on public.profiles for update to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid() and role='user');
create policy "Admin manages profiles" on public.profiles for all to authenticated using((auth.jwt()->'app_metadata'->>'role')='admin') with check((auth.jwt()->'app_metadata'->>'role')='admin');
create policy "Public reads lessons" on public.lessons for select using(true);
create policy "Admin manages lessons" on public.lessons for all to authenticated using((auth.jwt()->'app_metadata'->>'role')='admin') with check((auth.jwt()->'app_metadata'->>'role')='admin');
create policy "Public reads articles" on public.articles for select using(true);
create policy "Admin manages articles" on public.articles for all to authenticated using((auth.jwt()->'app_metadata'->>'role')='admin') with check((auth.jwt()->'app_metadata'->>'role')='admin');
create policy "Public submits contacts" on public.contact_messages for insert with check(true);
create policy "Admin manages contacts" on public.contact_messages for all to authenticated using((auth.jwt()->'app_metadata'->>'role')='admin') with check((auth.jwt()->'app_metadata'->>'role')='admin');
create policy "Participants read chats" on public.chat_threads for select to authenticated using(user_id=auth.uid() or (auth.jwt()->'app_metadata'->>'role')='admin');
create policy "Participants manage chats" on public.chat_threads for all to authenticated using(user_id=auth.uid() or (auth.jwt()->'app_metadata'->>'role')='admin') with check(user_id=auth.uid() or (auth.jwt()->'app_metadata'->>'role')='admin');
create policy "Participants read chat messages" on public.chat_messages for select to authenticated using(user_id=auth.uid() or (auth.jwt()->'app_metadata'->>'role')='admin');
create policy "Participants create chat messages" on public.chat_messages for insert to authenticated with check(user_id=auth.uid() or (auth.jwt()->'app_metadata'->>'role')='admin');
alter table public.study_topics enable row level security;
alter table public.study_progress enable row level security;
alter table public.study_cards enable row level security;
create policy "Public read study topics" on public.study_topics for select using (true);
create policy "Admin manage study topics" on public.study_topics for all to authenticated using ((auth.jwt()->'app_metadata'->>'role')='admin') with check ((auth.jwt()->'app_metadata'->>'role')='admin');
create policy "Public read progress" on public.study_progress for select using (true);
create policy "Admin manage progress" on public.study_progress for all to authenticated using ((auth.jwt()->'app_metadata'->>'role')='admin') with check ((auth.jwt()->'app_metadata'->>'role')='admin');
create policy "Public read cards" on public.study_cards for select using (true);
create policy "Admin manage cards" on public.study_cards for all to authenticated using ((auth.jwt()->'app_metadata'->>'role')='admin') with check ((auth.jwt()->'app_metadata'->>'role')='admin');
alter table public.spin_topics enable row level security;
drop policy if exists "Public read spin topics" on public.spin_topics;
create policy "Public read spin topics" on public.spin_topics for select using (true);
drop policy if exists "Admin manage spin topics" on public.spin_topics;
create policy "Admin manage spin topics" on public.spin_topics for all to authenticated using ((auth.jwt()->'app_metadata'->>'role')='admin') with check ((auth.jwt()->'app_metadata'->>'role')='admin');
