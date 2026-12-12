-- 코치 스타일에 '집중형'(focus, 스티브 잡스의 공개된 원칙 기반)을 추가해요.
alter table public.profiles drop constraint if exists profiles_coach_style_check;
alter table public.profiles add constraint profiles_coach_style_check
  check (coach_style in ('warm', 'balanced', 'challenging', 'focus'));
