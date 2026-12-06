-- Coach Sam: 세션마다 자동 갱신되는 "코칭 요약"(고객 요약 + 코칭 관계)과 변경 이력

create table if not exists public.client_summaries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  session_id uuid references public.coaching_sessions(id) on delete set null,
  source text not null default 'auto' check (source in ('auto', 'user')),
  content jsonb not null,          -- { overview, business_snapshot, goals_now[], key_challenges[], progress[], patterns[], next_focus, relationship }
  changes text[] not null default '{}',  -- 이번 갱신에서 바뀐 점 (사람이 읽는 문장)
  created_at timestamptz not null default now()
);

create index if not exists client_summaries_user_idx on public.client_summaries(user_id, created_at desc);

alter table public.client_summaries enable row level security;
drop policy if exists "own client summaries" on public.client_summaries;
create policy "own client summaries" on public.client_summaries
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
