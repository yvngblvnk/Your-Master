-- Run this once in Supabase: SQL Editor > New query > paste > Run
create table public.sessions (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  side       text not null check (side in ('god', 'world')),
  started_at timestamptz not null default now(),
  ended_at   timestamptz            -- null = timer is still running
);

create index sessions_user_time on public.sessions (user_id, started_at);

alter table public.sessions enable row level security;

create policy "Users manage their own sessions"
  on public.sessions for all
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- Lets signed-in users reach the table (row-level security still limits them to their own rows)
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.sessions to authenticated;

-- One device in control at a time
create table public.device_focus (
  user_id    uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  device_id  text not null,
  updated_at timestamptz not null default now()
);
alter table public.device_focus enable row level security;
create policy "Users manage their own focus"
  on public.device_focus for all
  using (user_id = auth.uid())
  with check (user_id = auth.uid());
grant select, insert, update on public.device_focus to authenticated;
