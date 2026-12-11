-- Coach Sam: 온보딩에서 홈페이지·웹 검색으로 나눠 본 사업 분석
-- (카테고리, 핵심 가치제안, 고객, 수익 모델, 강점, 직접 경쟁사). 코치와 플랜이 참고해요.
alter table public.profiles add column if not exists business_analysis jsonb;
