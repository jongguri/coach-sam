-- FounderCoach: 구독이 어느 PayPal 환경(sandbox/live)에서 만들어졌는지 기록해요.
-- 샌드박스(테스트) 구독은 누구나 무료 테스트 계정으로 만들 수 있어서, 유료 권한(음성 콜 무제한 등)을 주면 안 돼요.
-- 이 마이그레이션 전의 모든 행은 PAYPAL_ENV=sandbox 일 때 생겼으므로 기본값 'sandbox' 로 채워요.
-- 되돌리기: 코드를 되돌리거나 환경 변수 PAYPAL_SANDBOX_GRANTS_ACCESS=1 을 켜면 돼요. 컬럼은 남겨 두세요.
-- 실결제(live) 구독이 생긴 뒤에 컬럼을 지웠다가 다시 만들면 모든 행이 'sandbox' 로 돌아가 실결제 고객이 권한을 잃어요.
alter table public.subscriptions
  add column if not exists environment text not null default 'sandbox';

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'subscriptions_environment_check') then
    alter table public.subscriptions
      add constraint subscriptions_environment_check check (environment in ('sandbox', 'live'));
  end if;
end $$;
