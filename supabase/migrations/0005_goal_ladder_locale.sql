-- Coach Sam: 목표 사다리(최종 사업 목표 → 주간 목표 → 액션)와 언어 설정

-- 1) 목표 단계: ultimate(최종 사업 목표, 사람마다 활성 1개) / milestone(세부 목표)
alter table public.goals add column if not exists level text not null default 'milestone';
alter table public.goals drop constraint if exists goals_level_check;
alter table public.goals add constraint goals_level_check check (level in ('ultimate', 'milestone'));
create unique index if not exists goals_one_active_ultimate
  on public.goals(user_id) where level = 'ultimate' and status = 'active';

-- 2) 주간 목표: 한 주(월요일 시작, 한국 시간)에 하나
create table if not exists public.weekly_goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  ultimate_goal_id uuid references public.goals(id) on delete set null,
  week_start date not null,
  title text not null,
  target_value text,
  result_value text,
  status text not null default 'active' check (status in ('active', 'achieved', 'partial', 'missed')),
  reflection text,
  session_id uuid references public.coaching_sessions(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, week_start)
);
create index if not exists weekly_goals_user_idx on public.weekly_goals(user_id, week_start desc);
alter table public.weekly_goals enable row level security;
drop policy if exists "own weekly goals" on public.weekly_goals;
create policy "own weekly goals" on public.weekly_goals
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 3) 액션은 주간 목표에 연결
alter table public.action_items add column if not exists weekly_goal_id uuid references public.weekly_goals(id) on delete set null;

-- 4) 언어
alter table public.profiles add column if not exists locale text not null default 'ko';
alter table public.profiles drop constraint if exists profiles_locale_check;
alter table public.profiles add constraint profiles_locale_check check (locale in ('ko', 'en'));
