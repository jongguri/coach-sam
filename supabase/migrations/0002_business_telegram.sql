-- Coach Sam: 비즈니스 코치 전환 + 텔레그램 코칭

-- 1) 사업 프로필
alter table public.profiles
  add column if not exists business_name text,
  add column if not exists industry text,
  add column if not exists business_stage text,     -- 예비창업 / 초기 / 성장 / 확장
  add column if not exists monthly_revenue text,    -- 자유 입력 (예: 월 3천만원)
  add column if not exists margin text,             -- 자유 입력 (예: 영업이익률 12%)
  add column if not exists team_size text,
  add column if not exists biggest_challenge text,
  -- 텔레그램 연결
  add column if not exists telegram_chat_id bigint unique,
  add column if not exists telegram_username text,
  add column if not exists telegram_linked_at timestamptz,
  add column if not exists weekly_reminder boolean not null default true,
  add column if not exists last_reminded_at timestamptz;

-- 2) 사업 목표: 측정 지표와 기한
alter table public.goals
  add column if not exists category text not null default 'other',
  add column if not exists metric text,          -- 예: 월 매출
  add column if not exists current_value text,   -- 예: 3천만원
  add column if not exists target_value text,    -- 예: 5천만원
  add column if not exists deadline date;

-- 3) 세션이 어디서 진행됐는지
alter table public.coaching_sessions
  add column if not exists channel text not null default 'web';

-- 4) 텔레그램 계정 연결용 1회용 코드
create table if not exists public.telegram_link_codes (
  code text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.telegram_link_codes enable row level security;
drop policy if exists "own link codes" on public.telegram_link_codes;
create policy "own link codes" on public.telegram_link_codes
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create index if not exists profiles_telegram_idx on public.profiles(telegram_chat_id);

-- 5) 텔레그램 연결은 서버(웹훅)만 설정할 수 있게 보호. 사용자는 해제(null)만 가능.
create or replace function public.protect_telegram_link()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  jwt_role text := coalesce(current_setting('request.jwt.claims', true)::json->>'role', '');
begin
  if jwt_role in ('authenticated', 'anon')
     and new.telegram_chat_id is not null
     and (tg_op = 'INSERT' or new.telegram_chat_id is distinct from old.telegram_chat_id) then
    raise exception 'telegram link is managed by the server';
  end if;
  return new;
end;
$$;

drop trigger if exists protect_telegram_link on public.profiles;
create trigger protect_telegram_link
  before insert or update on public.profiles
  for each row execute function public.protect_telegram_link();
