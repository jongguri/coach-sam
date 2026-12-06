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

## 기술 스택
- Next.js 16.5 (App Router, Cache Components) · React 19.3 · Tailwind CSS 4
- Supabase (Auth + Postgres + RLS) · `@supabase/ssr` 0.12
- Claude API (`@anthropic-ai/sdk` 1.17) · 기본 모델 `claude-opus-5-5`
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
