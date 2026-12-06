-- Coach Sam: 서버만 쓰는 작은 키-값 저장소 (예: 텔레그램 봇 프로필 사진 버전).
-- RLS는 켜고 정책은 두지 않아, 서버 비밀키로만 읽고 쓸 수 있어요.
create table if not exists public.bot_state (
  key text primary key,
  value text not null,
  updated_at timestamptz not null default now()
);
alter table public.bot_state enable row level security;
