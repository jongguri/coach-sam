# Coach Sam 음성 코칭 에이전트

웹 `/call` 에서 대표가 통화를 시작하면 LiveKit 이 이 에이전트를 부릅니다.

```
대표 브라우저 ⇄ LiveKit ⇄ 이 에이전트: 듣기(Soniox) → 생각(Claude) → 말하기(ElevenLabs) [→ 얼굴(Simli, 2단계)]
                              ↕
                      Coach Sam 웹(Next.js): 코치 프롬프트·대화 저장·세션 정리 (텔레그램과 같은 기억)
```

- 끼어들기: 코치가 말하는 중에 대표가 말하면 코치가 바로 멈춰요. 짧은 맞장구나 잡음이면 하던 말을 이어가요.
- 턴 감지: 한국어를 포함한 다국어 모델이 "잠깐 멈춤"과 "말이 끝남"을 구분해요.
- 선제 생성: 대표가 말을 마치기 전부터 답을 준비해 응답이 빨라요.
- 기억: 대화는 텍스트로만 Supabase 에 저장되고(녹음은 저장하지 않음), 통화가 끝나면 텔레그램 `/end` 와 같은 정리(이번 주 목표·액션·코칭 요약)가 돌아요.

## 준비물 (계정·키)

| 무엇 | 어디서 | 넣는 곳 |
| --- | --- | --- |
| LiveKit Cloud 프로젝트 URL·API key·secret | https://cloud.livekit.io → Settings → API Keys | Vercel 환경변수 `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET` (에이전트에는 자동 주입) |
| 에이전트 비밀값 (아무 긴 랜덤 문자열) | 터미널에서 `openssl rand -hex 32` | Vercel `VOICE_AGENT_SECRET` + 에이전트 `.env` 의 `VOICE_AGENT_SECRET` (같은 값) |
| Anthropic API key | 텔레그램에 쓰는 키 그대로 | 에이전트 `.env` 의 `ANTHROPIC_API_KEY` |
| Soniox API key | https://console.soniox.com | 에이전트 `.env` 의 `SONIOX_API_KEY` |
| ElevenLabs API key, 목소리 ID | https://elevenlabs.io → API Keys, Voice Library | 에이전트 `.env` 의 `ELEVEN_API_KEY`, `ELEVENLABS_VOICE_ID` |

## LiveKit Cloud 에 배포

```bash
brew install livekit-cli        # LiveKit CLI 설치 (macOS)
lk cloud auth                   # 브라우저로 LiveKit Cloud 프로젝트 연결
cd agent
cp .env.example .env            # 위 표의 키를 채워요
lk agent create --secrets-file=.env   # 등록·빌드·배포 (Dockerfile 사용)
lk agent status                 # 상태 확인
lk agent logs                   # 실시간 로그
```

키를 바꿀 때는 `lk agent update-secrets --secrets-file=.env`, 코드를 바꾼 뒤에는 `lk agent deploy` 로 다시 배포해요.

## 내 컴퓨터에서 실행 (테스트용)

```bash
cd agent
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env            # LIVEKIT_URL/API_KEY/API_SECRET 도 직접 채워요
python agent.py download-files  # 턴 감지·VAD 모델 받기 (처음 한 번)
python agent.py dev             # 실행. 이제 웹 /call 에서 통화하면 이 컴퓨터의 에이전트가 받아요
```

## 설정 바꾸기

- `VOICE_MODEL`: 대화 중 모델. 기본 `claude-sonnet-5-5`(생각 끄기, 빠름). `claude-opus-5-5` 로 바꾸면 더 깊지만 첫 응답이 느릴 수 있어요.
- `ELEVENLABS_VOICE_ID`: Coach Sam 목소리. 비우면 ElevenLabs 기본 목소리.
- `ELEVENLABS_VOICE_ID_EN`: 영어 통화용 목소리(영어 녹음으로 만든 복제). 비우면 `ELEVENLABS_VOICE_ID` 사용.
- `SIMLI_API_KEY`, `SIMLI_FACE_ID`: 2단계 아바타. 둘 다 넣으면 통화 화면에 코치 얼굴 영상이 나와요.
