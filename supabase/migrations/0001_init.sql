-- Coach Sam: 초기 스키마
-- Supabase 대시보드 > SQL Editor 에 전체를 붙여넣고 Run 하세요.

-- 1) 프로필: 사용자 정보와 선택한 코치 스타일
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  coach_style text not null default 'balanced'
    check (coach_style in ('warm', 'balanced', 'challenging')),
  about_me text,               -- 코치가 알아두면 좋은 나에 대한 메모
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2) 목표
create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text,
  status text not null default 'active'
    check (status in ('active', 'achieved', 'paused', 'dropped')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3) 코칭 세션
create table if not exists public.coaching_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  goal_id uuid references public.goals(id) on delete set null,
  status text not null default 'active'
    check (status in ('active', 'completed')),
  coach_style text not null,
  summary text,                -- 세션 종료 시 요약
  insights text[],             -- 사용자가 얻은 알아차림
  started_at timestamptz not null default now(),
  ended_at timestamptz
);

-- 4) 대화 메시지
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.coaching_sessions(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  created_at timestamptz not null default now()
);

-- 5) 액션 아이템 (사용자가 스스로 정한 실행 약속)
create table if not exists public.action_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  session_id uuid references public.coaching_sessions(id) on delete set null,
  goal_id uuid references public.goals(id) on delete set null,
  title text not null,
  due_date date,
  status text not null default 'open'
    check (status in ('open', 'done', 'dropped')),
  reflection text,             -- 해보니 어땠는지 회고
  reviewed_session_id uuid references public.coaching_sessions(id) on delete set null,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

-- 6) [Phase 2 대비] 외부 컨텍스트 소스 (Notion, Google Drive, 메신저 등)
--    사용자가 직접 연결하고, 어떤 범위(scope)까지 코치에게 보여줄지 선택합니다.
create table if not exists public.context_sources (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  provider text not null,      -- 'notion' | 'google_drive' | 'kakao' | 'slack' | 'calendar' ...
  display_name text,
  scope jsonb not null default '{}'::jsonb,  -- 예: {"page_ids": [...]} / {"folder_ids": [...]}
  enabled boolean not null default true,
  last_synced_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.context_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  source_id uuid not null references public.context_sources(id) on delete cascade,
  external_id text,
  title text,
  content text,                -- 코치에게 전달할 요약/본문
  url text,
  metadata jsonb not null default '{}'::jsonb,
  source_updated_at timestamptz,
  created_at timestamptz not null default now(),
  unique (source_id, external_id)
);

-- 인덱스
create index if not exists goals_user_idx on public.goals(user_id, status);
create index if not exists sessions_user_idx on public.coaching_sessions(user_id, started_at desc);
create index if not exists messages_session_idx on public.messages(session_id, created_at);
create index if not exists actions_user_idx on public.action_items(user_id, status);
create index if not exists context_items_user_idx on public.context_items(user_id, source_id);

-- 행 단위 보안(RLS): 본인 데이터만 읽고 쓸 수 있음
alter table public.profiles enable row level security;
alter table public.goals enable row level security;
alter table public.coaching_sessions enable row level security;
alter table public.messages enable row level security;
alter table public.action_items enable row level security;
alter table public.context_sources enable row level security;
alter table public.context_items enable row level security;

create policy "own profile" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);
create policy "own goals" on public.goals
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own sessions" on public.coaching_sessions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own messages" on public.messages
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own actions" on public.action_items
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own context sources" on public.context_sources
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own context items" on public.context_items
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 가입 시 프로필 자동 생성
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1)))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
