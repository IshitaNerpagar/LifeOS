-- ============================================================================
-- LifeOS Supabase Database Schema & Row Level Security (RLS) Migration
-- Run this script in your Supabase Dashboard -> SQL Editor.
-- ============================================================================

-- Enable UUID generation extension if not already enabled
create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- Reusable updated_at trigger function
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- 1. User Profiles
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  daily_available_minutes integer not null default 240 check (daily_available_minutes between 30 and 960),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Automatically create a profile row when a new user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    coalesce(new.email, ''),
    nullif(trim(coalesce(new.raw_user_meta_data ->> 'full_name', '')), '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;

create policy "Users can view their own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can insert their own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- ----------------------------------------------------------------------------
-- 2. Tasks
-- ----------------------------------------------------------------------------
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  client_id text,
  title text not null check (char_length(trim(title)) >= 1),
  description text not null default '',
  priority text not null default 'medium' check (priority in ('high', 'medium', 'low')),
  category text not null default 'Other' check (category in ('Study', 'Personal', 'Work', 'Other')),
  due_date date not null,
  due_time text,
  estimated_minutes integer not null default 30 check (estimated_minutes between 5 and 480),
  completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint tasks_user_client_id_unique unique (user_id, client_id)
);

create index if not exists idx_tasks_user_id on public.tasks (user_id);
create index if not exists idx_tasks_user_due_date on public.tasks (user_id, due_date);

drop trigger if exists trg_tasks_updated_at on public.tasks;
create trigger trg_tasks_updated_at
  before update on public.tasks
  for each row execute function public.set_updated_at();

alter table public.tasks enable row level security;

create policy "Users can read own tasks"
  on public.tasks for select
  using (auth.uid() = user_id);

create policy "Users can create own tasks"
  on public.tasks for insert
  with check (auth.uid() = user_id);

create policy "Users can update own tasks"
  on public.tasks for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete own tasks"
  on public.tasks for delete
  using (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 3. Habits
-- ----------------------------------------------------------------------------
create table if not exists public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  client_id text,
  name text not null check (char_length(trim(name)) >= 1),
  description text not null default '',
  category text not null default 'Health' check (category in ('Health', 'Fitness', 'Study', 'Personal', 'Productivity')),
  target_days_per_week integer not null default 7 check (target_days_per_week between 1 and 7),
  goal_target text,
  accent text not null default 'lavender' check (accent in ('lavender', 'mint', 'peach', 'blue')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint habits_user_client_id_unique unique (user_id, client_id)
);

create index if not exists idx_habits_user_id on public.habits (user_id);

drop trigger if exists trg_habits_updated_at on public.habits;
create trigger trg_habits_updated_at
  before update on public.habits
  for each row execute function public.set_updated_at();

alter table public.habits enable row level security;

create policy "Users can read own habits"
  on public.habits for select
  using (auth.uid() = user_id);

create policy "Users can create own habits"
  on public.habits for insert
  with check (auth.uid() = user_id);

create policy "Users can update own habits"
  on public.habits for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete own habits"
  on public.habits for delete
  using (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 4. Habit Completion Records (Date-based, duplicate-safe)
-- ----------------------------------------------------------------------------
create table if not exists public.habit_completions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  habit_id uuid not null references public.habits(id) on delete cascade,
  completed_date date not null,
  created_at timestamptz not null default now(),
  constraint habit_completions_unique_day unique (habit_id, completed_date)
);

create index if not exists idx_habit_completions_user_date
  on public.habit_completions (user_id, completed_date);
create index if not exists idx_habit_completions_habit_date
  on public.habit_completions (habit_id, completed_date);

alter table public.habit_completions enable row level security;

create policy "Users can read own habit completions"
  on public.habit_completions for select
  using (auth.uid() = user_id);

create policy "Users can create own habit completions"
  on public.habit_completions for insert
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.habits h
      where h.id = habit_id and h.user_id = auth.uid()
    )
  );

create policy "Users can delete own habit completions"
  on public.habit_completions for delete
  using (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 5. Calendar Events
-- ----------------------------------------------------------------------------
create table if not exists public.calendar_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  client_id text,
  title text not null check (char_length(trim(title)) >= 1),
  description text not null default '',
  event_date date not null,
  start_time text,
  end_time text,
  category text not null default 'Work' check (category in ('Work', 'Personal', 'Study', 'Health', 'Deadline', 'Other')),
  location text,
  accent text not null default 'blue' check (accent in ('lavender', 'mint', 'peach', 'blue')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint calendar_events_user_client_id_unique unique (user_id, client_id)
);

create index if not exists idx_calendar_events_user_id on public.calendar_events (user_id);
create index if not exists idx_calendar_events_user_date on public.calendar_events (user_id, event_date);

drop trigger if exists trg_calendar_events_updated_at on public.calendar_events;
create trigger trg_calendar_events_updated_at
  before update on public.calendar_events
  for each row execute function public.set_updated_at();

alter table public.calendar_events enable row level security;

create policy "Users can read own calendar events"
  on public.calendar_events for select
  using (auth.uid() = user_id);

create policy "Users can create own calendar events"
  on public.calendar_events for insert
  with check (auth.uid() = user_id);

create policy "Users can update own calendar events"
  on public.calendar_events for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete own calendar events"
  on public.calendar_events for delete
  using (auth.uid() = user_id);
