-- Coach Sam: 온보딩 뒤 4가지 플랜 선택과 코치 배정.
-- plan_options: 목표를 보고 만든 4가지 플랜(다시 열어도 같은 플랜이 보이게 저장)
-- plan: 대표가 고른 플랜 / coach_id: 배정된 코치(src/lib/coaches.ts 의 id)
alter table public.profiles add column if not exists plan_options jsonb;
alter table public.profiles add column if not exists plan jsonb;
alter table public.profiles add column if not exists coach_id text;
