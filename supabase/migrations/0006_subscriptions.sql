-- Coach Sam: PayPal 구독 결제 상태.
-- 한 사람당 여러 행이 생길 수 있어요(해지 후 재구독). 화면은 가장 최근 행을 봅니다.
-- 사용자는 자기 행을 읽기만 하고, 쓰기는 서버(비밀키)만 해요. 결제 상태를 사용자가 바꾸지 못하게 하려는 거예요.
create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  provider text not null default 'paypal',
  provider_subscription_id text not null unique,
  plan_id text not null,
  -- PayPal 상태: APPROVAL_PENDING, APPROVED, ACTIVE, SUSPENDED, CANCELLED, EXPIRED
  status text not null,
  next_billing_time timestamptz,
  last_event text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists subscriptions_user_idx on public.subscriptions(user_id, created_at desc);

alter table public.subscriptions enable row level security;
drop policy if exists "read own subscriptions" on public.subscriptions;
create policy "read own subscriptions" on public.subscriptions
  for select using (auth.uid() = user_id);
