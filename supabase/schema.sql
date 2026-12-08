-- =============================================================
-- Weightly — Supabase Schema
-- Run this in the Supabase SQL Editor (project → SQL Editor → New query)
-- =============================================================

-- ── Profiles ──────────────────────────────────────────────────
-- One row per auth user, created automatically on sign-up via trigger.
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  username    text not null default 'User',
  height_cm   numeric(5,1),
  preferred_unit text not null default 'kg' check (preferred_unit in ('kg', 'lbs')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Auto-create a profile row when a new user signs up
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, username)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1))
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();


-- ── Weight entries ─────────────────────────────────────────────
create table if not exists public.weight_entries (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  date        date not null,
  weight_kg   numeric(6,2) not null check (weight_kg > 0),
  notes       text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (user_id, date)
);

alter table public.weight_entries enable row level security;

create policy "Users can view own entries"
  on public.weight_entries for select
  using (auth.uid() = user_id);

create policy "Users can insert own entries"
  on public.weight_entries for insert
  with check (auth.uid() = user_id);

create policy "Users can update own entries"
  on public.weight_entries for update
  using (auth.uid() = user_id);

create policy "Users can delete own entries"
  on public.weight_entries for delete
  using (auth.uid() = user_id);

create index if not exists weight_entries_user_date
  on public.weight_entries (user_id, date desc);


-- ── Goals ──────────────────────────────────────────────────────
create table if not exists public.goals (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references auth.users(id) on delete cascade,
  goal_type        text not null check (goal_type in ('cutting', 'bulking', 'maintenance')),
  start_weight_kg  numeric(6,2) not null,
  target_weight_kg numeric(6,2) not null,
  start_date       date not null default current_date,
  target_date      date,
  status           text not null default 'active' check (status in ('active', 'completed', 'abandoned')),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

alter table public.goals enable row level security;

create policy "Users can view own goals"
  on public.goals for select
  using (auth.uid() = user_id);

create policy "Users can insert own goals"
  on public.goals for insert
  with check (auth.uid() = user_id);

create policy "Users can update own goals"
  on public.goals for update
  using (auth.uid() = user_id);

create policy "Users can delete own goals"
  on public.goals for delete
  using (auth.uid() = user_id);


-- ── updated_at trigger (shared) ────────────────────────────────
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger set_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create trigger set_weight_entries_updated_at
  before update on public.weight_entries
  for each row execute function public.set_updated_at();

create trigger set_goals_updated_at
  before update on public.goals
  for each row execute function public.set_updated_at();
