# 🧭 Coach Sam

매주 한 번, 나를 위한 AI 라이프 코칭 대화 서비스.

Coach Sam은 답을 주지 않습니다. GROW 모델(Goal · Reality · Options · Will)에 따라 관점을 바꾸는 질문을 하나씩 던지고, 세션 마지막에는 **내가 스스로** 다음 일주일의 액션을 정하도록 돕습니다. 다음 세션은 "지난번 정한 것 해보니 어땠나요?"로 시작합니다.

## 주요 기능 (Phase 1 MVP)
- **코칭 채팅**: 스트리밍 응답, 한 번에 질문 하나, GROW 흐름
- **코치 스타일 선택**: 🌿 따뜻한 공감형 / ⚖️ 균형형 / ⚡ 날카로운 도전형 (세션 시작 시, 세션 중, 설정에서 변경 가능)
- **세션 기억**: 목표, 지난 세션 요약·알아차림, 미완료 액션을 다음 세션 코치가 기억
- **세션 마무리**: 대화에서 요약·알아차림·액션을 자동 정리 → 내가 확인·수정 후 저장
- **대시보드**: 이번 주 액션 체크, 목표 관리, 지난 세션 기록
- **확장 대비**: `context_sources` / `context_items` 테이블로 Notion·Drive·메신저 연동(Phase 2~3)을 사용자가 고른 범위만 붙일 수 있게 설계

## 비즈니스 코치 + 텔레그램 코칭 (Phase 1.5)

- Coach Sam은 창업가·대표를 위한 비즈니스 코치예요. 매출, 마진, 성장이라는 사업 성과를 중심으로 GROW 코칭을 해요.
- 웹: 가입, 사업 프로필, 숫자와 기한이 있는 사업 목표, 지난 세션과 액션 관리. 웹에서도 코칭할 수 있어요.
- 텔레그램: 설정의 "텔레그램으로 코칭받기"로 계정을 연결하면 메신저에서 코칭해요. `/new` `/end` `/actions` `/style` `/help`
- 48시간 넘게 대화가 없던 세션은 다음 메시지 때 자동으로 정리되고 새 세션이 시작돼요.
- 매일 오전 10시(KST) 크론이 일주일 넘게 세션이 없던 대표에게 텔레그램으로 이번 주 코칭을 권해요.
- DB 변경: `supabase/migrations/0002_business_telegram.sql`
- 필요한 환경변수: `TELEGRAM_BOT_TOKEN`, `SUPABASE_SECRET_KEY` (웹훅 주소는 첫 연결 때 자동으로 등록돼요)

## 소개 페이지 + PayPal 구독 결제

- `/` : 로그인 전에는 공개 소개 페이지(가치 제안, 작동 방식, 목표 사다리, 비교, 코칭 원칙, 요금, FAQ), 로그인 후에는 대시보드. 문구는 `src/lib/i18n-marketing.ts` (ko/en)
- 요금: `src/lib/billing/plans.ts` (Pro, 7일 무료 체험 후 월 $19). PayPal은 원화(KRW)를 지원하지 않아 달러로 받아요.
- `/billing` : PayPal JS SDK v6 구독 버튼, 구독 상태, 해지
- `/admin/billing` (운영자) : 버튼 하나로 PayPal 상품·플랜·웹훅 생성
- API: `POST /api/paypal/subscriptions` (구독 생성, custom_id = 회원 ID), `POST /api/paypal/subscriptions/confirm` (승인 후 상태 확인), `POST /api/paypal/webhook` (서명 검증 후 상태 저장)
- DB 변경: `supabase/migrations/0006_subscriptions.sql`
- 설정 순서: PayPal 비즈니스 계정 → developer.paypal.com 에서 앱 생성 → Vercel 에 `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET`, `PAYPAL_ENV=sandbox` → 재배포 → `/admin/billing` 에서 "PayPal 설정 만들기" → 샌드박스 계정으로 결제 테스트 → live 키로 바꾸고 다시 설정

## 유튜브 설명란 링크 (언어 고정)

- 영어 채널: `https://coach-sam.vercel.app/en?utm_source=youtube`
- 한국어 채널: `https://coach-sam.vercel.app/ko?utm_source=youtube`
- `/en`, `/ko` (또는 어느 주소든 `?lang=en|ko`)로 들어오면 `src/proxy.ts` 가 언어 쿠키를 저장하고 깨끗한 주소로 보내요. 브라우저 언어와 상관없이 그 언어로 소개 페이지를 보고, 가입하면 프로필 언어로도 저장돼 온보딩·코칭·텔레그램이 같은 언어로 이어져요.
- `utm_source=youtube`(또는 `from=youtube`)가 붙으면 첫 화면 머리말이 유튜브 시청자용 안내로 바뀌어요.

## 음성 코칭 (베타, 1단계 프로토타입)

웹 `/call` 에서 통화하듯 말로 코칭받아요. 끼어들기·맞장구 구분·턴 감지를 지원하고, 코칭 원칙·목표·장기 기억은 텔레그램과 같은 엔진과 Supabase 를 써요.

- 웹(Next.js): `/call` 화면, `/api/voice/token`(세션 생성 + LiveKit 입장 토큰), `/api/voice/agent/{start,message,end}`(에이전트 전용 내부 API)
- 음성 에이전트(Python, LiveKit Agents): [`agent/`](agent/README.md) — 설정·배포 방법은 그 README 를 보세요.
- Vercel 환경변수: `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`, `VOICE_AGENT_SECRET`. 넣지 않으면 음성 코칭 메뉴는 "준비 중"으로 보여요.

## 기술 스택
- Next.js 16.5 (App Router, Cache Components) · React 19.3 · Tailwind CSS 4
- Supabase (Auth + Postgres + RLS) · `@supabase/ssr` 0.12
- Claude API (`@anthropic-ai/sdk` 1.17) · 기본 모델 `claude-sonnet-5-5`
- Vercel 배포

## 설정 방법
1. **Supabase**: https://supabase.com 에서 새 프로젝트 생성 → SQL Editor 에 `supabase/migrations/0001_init.sql` 내용을 붙여넣고 Run
2. **Supabase 인증 URL**: Authentication → URL Configuration → Site URL 에 배포 주소 입력, Redirect URLs 에 `https://<배포주소>/auth/callback` 과 `http://localhost:3000/auth/callback` 추가
3. **Anthropic API 키**: https://platform.claude.com → API Keys 에서 발급 (결제 수단 등록 필요)
4. **환경변수**: `.env.example` 을 `.env.local` 로 복사해 값 채우기 (Vercel 에는 Project Settings → Environment Variables 에 동일하게 입력)

```bash
npm install
npm run dev   # http://localhost:3000
```

## 구조
```
src/
  app/
    page.tsx                  대시보드
    session/[id]/page.tsx     코칭 세션 (진행 중: 채팅, 완료: 요약)
    settings/page.tsx         코치 스타일·자기소개
    login/page.tsx            로그인/가입
    api/chat/route.ts         코칭 대화 스트리밍
    api/sessions/[id]/wrap    세션 마무리 정리 (구조화 출력)
    actions.ts                서버 액션 (목표/액션/세션)
  lib/coach/
    prompt.ts                 코치 원칙 + GROW + 세션 컨텍스트
    styles.ts                 코치 스타일 정의
    context.ts                이전 세션·목표·액션 불러오기
  proxy.ts                    로그인 세션 갱신·보호 라우트
supabase/migrations/          DB 스키마
```
