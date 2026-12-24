-- BurnoutRadar PostgreSQL Schema for Supabase
-- Run this script in your Supabase SQL Editor.
-- Every table enforces Row Level Security (RLS) so users can only access their own records.

create extension if not exists "pgcrypto";

-- 1. Users profile table (linked to auth.users)
create table if not exists public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  email text not null unique,
  job_role text,
  organization text,
  industry text,
  work_arrangement text check (work_arrangement in ('Remote', 'Hybrid', 'Office')),
  typical_working_hours text,
  preferred_checkin_day text default 'Sunday',
  notifications_enabled boolean default true,
  profile_completed boolean default false,
  created_at timestamptz not null default now()
);

-- 2. Weekly Assessments
create table if not exists public.assessments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  overall_score integer not null check (overall_score >= 0 and overall_score <= 100),
  risk_level text not null check (risk_level in ('low', 'moderate', 'high', 'very_high')),
  workload_score integer not null check (workload_score >= 0 and workload_score <= 100),
  sleep_score integer not null check (sleep_score >= 0 and sleep_score <= 100),
  control_score integer not null check (control_score >= 0 and control_score <= 100),
  recovery_score integer not null check (recovery_score >= 0 and recovery_score <= 100),
  highest_risk_category text not null check (highest_risk_category in ('workload', 'sleep', 'control', 'recovery')),
  strongest_category text not null check (strongest_category in ('workload', 'sleep', 'control', 'recovery')),
  reflection_note text,
  work_life_balance integer check (work_life_balance >= 1 and work_life_balance <= 5),
  assessment_date date not null default current_date,
  created_at timestamptz not null default now()
);

create index if not exists idx_assessments_user_date on public.assessments (user_id, assessment_date desc);

-- 3. Individual Assessment Responses
create table if not exists public.assessment_responses (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references public.assessments (id) on delete cascade,
  user_id uuid not null references public.users (id) on delete cascade,
  question_id text not null,
  category text not null check (category in ('workload', 'sleep', 'control', 'recovery')),
  response_value integer not null check (response_value >= 1 and response_value <= 5),
  calculated_risk integer not null check (calculated_risk >= 0 and calculated_risk <= 100)
);

create index if not exists idx_responses_assessment on public.assessment_responses (assessment_id);

-- 4. Personalized Recommendations
create table if not exists public.recommendations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  template_id text,
  category text not null check (category in ('workload', 'sleep', 'control', 'recovery')),
  title text not null,
  description text not null,
  cadence text not null default 'daily' check (cadence in ('daily', 'weekly')),
  duration_label text,
  completed boolean not null default false,
  is_favorite boolean not null default false,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_recommendations_user on public.recommendations (user_id, created_at desc);

-- 5. Daily Mood & Energy Entries
create table if not exists public.mood_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  mood text not null check (mood in ('very_happy', 'happy', 'neutral', 'stressed', 'exhausted')),
  energy_level integer not null check (energy_level >= 1 and energy_level <= 5),
  notes text,
  entry_date date not null default current_date,
  created_at timestamptz not null default now()
);

create index if not exists idx_mood_user_date on public.mood_entries (user_id, entry_date desc);

-- 6. Private Journal Entries (never included in shared reports by default)
create table if not exists public.journal_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  title text not null,
  content text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_journal_user_date on public.journal_entries (user_id, created_at desc);

-- 7. Personal Wellness Goals
create table if not exists public.wellness_goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  title text not null,
  category text not null check (category in ('workload', 'sleep', 'control', 'recovery')),
  target_per_week integer not null default 3 check (target_per_week >= 1 and target_per_week <= 7),
  completed_count integer not null default 0,
  week_start date not null default current_date,
  created_at timestamptz not null default now()
);

-- 8. User Settings & Preferences
create table if not exists public.user_settings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.users (id) on delete cascade,
  theme text not null default 'system' check (theme in ('light', 'dark', 'system')),
  notifications_enabled boolean not null default true,
  weekly_checkin_reminder boolean not null default true,
  daily_mood_reminder boolean not null default false,
  break_reminders boolean not null default false,
  break_interval_minutes integer not null default 60,
  progress_notification boolean not null default true,
  monthly_report_notification boolean not null default true,
  reminder_time text not null default '18:00',
  checkin_day text not null default 'Sunday',
  share_consent_confirmed boolean not null default false,
  updated_at timestamptz not null default now()
);

-- Enable Row Level Security on every table
alter table public.users enable row level security;
alter table public.assessments enable row level security;
alter table public.assessment_responses enable row level security;
alter table public.recommendations enable row level security;
alter table public.mood_entries enable row level security;
alter table public.journal_entries enable row level security;
alter table public.wellness_goals enable row level security;
alter table public.user_settings enable row level security;

-- Policies: Strict per-user isolation
create policy "Users can view own profile" on public.users for select using (auth.uid() = id);
create policy "Users can insert own profile" on public.users for insert with check (auth.uid() = id);
create policy "Users can update own profile" on public.users for update using (auth.uid() = id);
create policy "Users can delete own profile" on public.users for delete using (auth.uid() = id);

create policy "Users manage own assessments" on public.assessments for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own responses" on public.assessment_responses for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own recommendations" on public.recommendations for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own mood entries" on public.mood_entries for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own journal entries" on public.journal_entries for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own wellness goals" on public.wellness_goals for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own settings" on public.user_settings for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
