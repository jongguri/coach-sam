"""Coach Sam 음성 코칭 에이전트 (LiveKit Agents).

대표가 웹 /call 에서 통화를 시작하면 LiveKit 이 이 에이전트를 방에 부릅니다.
듣기(Soniox STT) -> 생각(Claude) -> 말하기(ElevenLabs TTS) 를 실시간으로 잇고,
끼어들기·맞장구 구분·턴 감지는 LiveKit 이 처리해요.

코치의 두뇌(코칭 원칙·목표·장기 기억)는 텔레그램과 같은 Next.js 엔진에서 받아오고,
대화는 같은 Supabase 에 저장해 텔레그램과 하나의 기억을 씁니다.
"""

from __future__ import annotations

import asyncio
import json
import logging
import os
from typing import Any

import httpx
from dotenv import load_dotenv
from livekit.agents import (
    NOT_GIVEN,
    Agent,
    AgentServer,
    AgentSession,
    ConversationItemAddedEvent,
    JobContext,
    JobProcess,
    NotGivenOr,
    cli,
    llm,
    room_io,
)
from livekit.agents.utils import is_given
from livekit.plugins import anthropic, elevenlabs, silero, soniox
from livekit.plugins.turn_detector.multilingual import MultilingualModel

load_dotenv()
logger = logging.getLogger("coach-sam-voice")

# Next.js 의 VOICE_AGENT_NAME(src/lib/voice/config.ts)과 같아야 해요.
# 직접 돌릴 때(LiveKit Cloud 배포가 아닌 맥·서버)는 AGENT_NAME 환경변수로 다른 이름을 써요.
AGENT_NAME = os.environ.get("AGENT_NAME", "coach-sam")

SITE_URL = os.environ.get("COACH_SAM_URL", "https://coach-sam.vercel.app").rstrip("/")
AGENT_SECRET = os.environ.get("VOICE_AGENT_SECRET", "")

# 대화 중 답변 모델. 빠른 첫 응답을 위해 기본은 Sonnet 5.5(생각 끄기), 비교용으로 Opus 5.5 로 바꿀 수 있어요.
VOICE_MODEL = os.environ.get("VOICE_MODEL", "claude-sonnet-5-5")
VOICE_EFFORT = os.environ.get("VOICE_EFFORT", "medium")

# ElevenLabs 목소리. 대시보드 Voice Library 에서 고른 voice_id 를 넣어요.
ELEVEN_VOICE_ID = os.environ.get("ELEVENLABS_VOICE_ID", "")
# 영어 통화용 목소리(같은 사람을 영어 녹음으로 복제한 것). 비어 있으면 위 목소리를 써요.
ELEVEN_VOICE_ID_EN = os.environ.get("ELEVENLABS_VOICE_ID_EN", "")
ELEVEN_MODEL = os.environ.get("ELEVENLABS_MODEL", "eleven_flash_v2_5")

# 통화가 끝나지 않고 남아 에이전트 사용 시간을 계속 쓰는 걸 막아요(LiveKit 무료 한도 소진 방지).
# 대표가 이만큼 아무 말도 없으면(무료 체험 뒤 결제 안내에서 탭을 열어둔 경우 등) 통화를 끝내요.
IDLE_LIMIT_SEC = float(os.environ.get("VOICE_IDLE_LIMIT_SEC", "300"))
# 한 통화의 최대 길이.
MAX_CALL_SEC = float(os.environ.get("VOICE_MAX_CALL_SEC", "3600"))


class CoachLLM(anthropic.LLM):
    """Claude 호출에 Coach Sam 텔레그램 엔진과 같은 안전장치(서버 측 대체 모델)와 짧은 응답 설정을 더합니다."""

    def chat(self, *, extra_kwargs: NotGivenOr[dict[str, Any]] = NOT_GIVEN, **kwargs: Any) -> Any:
        extra = dict(extra_kwargs) if is_given(extra_kwargs) else {}
        body = dict(extra.get("extra_body") or {})
        body["output_config"] = {"effort": VOICE_EFFORT}
        # 안전 분류기가 거절하면 서버에서 다른 모델로 이어서 답합니다(engine.ts 와 동일).
        body["fallbacks"] = "default"
        # Sonnet 5.5 는 생각을 끌 수 있어 첫 응답이 빨라요. Opus 5.5 는 생각을 끌 수 없어 effort 만 낮춥니다.
        if VOICE_MODEL.startswith("claude-sonnet-5-5"):
            body["thinking"] = {"type": "between_tools"}
        extra["extra_body"] = body
        headers = dict(extra.get("extra_headers") or {})
        headers["anthropic-beta"] = "server-side-fallback-2026-07-01"
        extra["extra_headers"] = headers
        return super().chat(extra_kwargs=extra, **kwargs)


async def api(path: str, payload: dict[str, Any], *, timeout: float = 15.0) -> dict[str, Any]:
    async with httpx.AsyncClient(timeout=timeout) as client:
        res = await client.post(
            f"{SITE_URL}/api/voice/agent/{path}",
            json=payload,
            headers={"Authorization": f"Bearer {AGENT_SECRET}"},
        )
        logger.info("api %s -> %s", path, res.status_code)
        res.raise_for_status()
        return res.json()


def prewarm(proc: JobProcess) -> None:
    proc.userdata["vad"] = silero.VAD.load()


server = AgentServer(setup_fnc=prewarm)


@server.rtc_session(agent_name=AGENT_NAME)
async def entrypoint(ctx: JobContext) -> None:
    meta = json.loads(ctx.job.metadata or "{}")
    session_id = meta.get("session_id")
    if not session_id:
        logger.error("job without session_id")
        return

    # 코치 프롬프트를 받아 와요. 일시적인 네트워크 오류면 한 번 더 시도하고, 그래도 안 되면
    # 방에 들어가지 않고 끝내요(웹 화면이 30초 뒤 "코치가 들어오지 못했어요"로 안내해요).
    start: dict[str, Any] | None = None
    for attempt in range(2):
        try:
            start = await api("start", {"session_id": session_id})
            break
        except Exception:
            logger.exception("start failed for %s (attempt %d)", session_id, attempt + 1)
            await asyncio.sleep(1.0)
    if start is None:
        return
    locale = start.get("locale") or "ko"
    lang = "en" if locale == "en" else "ko"
    # 배정된 실제 코치(AI 분신)가 있으면 그 코치의 목소리를 써요. 없으면 기본 목소리.
    coach = start.get("coach") or {}
    default_voice = (ELEVEN_VOICE_ID_EN or ELEVEN_VOICE_ID) if lang == "en" else ELEVEN_VOICE_ID
    voice_id = coach.get("voice_id") or default_voice

    session = AgentSession(
        vad=ctx.proc.userdata["vad"],
        stt=soniox.STT(
            params=soniox.STTOptions(
                language_hints=[lang],
                # 대표의 말 끝을 너무 오래 기다리지 않게 해요(턴 감지 모델이 함께 판단).
                max_endpoint_delay_ms=1000,
            )
        ),
        llm=CoachLLM(model=VOICE_MODEL, max_tokens=600, caching="ephemeral"),
        tts=elevenlabs.TTS(
            model=ELEVEN_MODEL,
            language=lang,
            **({"voice_id": voice_id} if voice_id else {}),
        ),
        turn_handling={
            # 한국어 포함 다국어 턴 감지: "잠깐 멈춤"과 "말이 끝남"을 구분해요.
            "turn_detection": MultilingualModel(),
            "endpointing": {"min_delay": 0.4, "max_delay": 2.5},
            # 끼어들기: 대표가 말하면 코치가 멈추고, 짧은 맞장구("네", "음")에는 멈추지 않게 해요.
            "interruption": {
                "enabled": True,
                "min_duration": 0.4,
                "resume_false_interruption": True,
                "false_interruption_timeout": 1.5,
            },
            # 대표가 말을 마치기 전부터 답을 미리 생각해 응답을 빠르게 해요.
            "preemptive_generation": {"enabled": True},
        },
    )

    # 확정된 발화를 같은 Supabase 기억에 저장합니다. 끊긴 코치 발화는 실제로 말한 데까지만 남아요.
    pending: set[asyncio.Task[Any]] = set()

    @session.on("conversation_item_added")
    def _on_item(ev: ConversationItemAddedEvent) -> None:
        item = ev.item
        logger.info("conversation item: %s %s", type(item).__name__, getattr(item, "role", None))
        if not isinstance(item, llm.ChatMessage) or item.role not in ("user", "assistant"):
            return
        text = (item.text_content or "").strip()
        # 세션 시작 신호는 화면·기록에 남기지 않아요(텔레그램 엔진과 동일).
        if not text or text == start["kickoff"]:
            return
        task = asyncio.create_task(
            api("message", {"session_id": session_id, "role": item.role, "content": text})
        )
        pending.add(task)
        task.add_done_callback(lambda t: (pending.discard(t), t.exception() and logger.error("save failed: %s", t.exception())))

    async def _finish() -> None:
        # 남은 저장을 기다린 뒤 텔레그램 /end 와 같은 세션 정리를 요청해요.
        if pending:
            await asyncio.gather(*pending, return_exceptions=True)
        try:
            await api("end", {"session_id": session_id}, timeout=30.0)
        except Exception:
            logger.exception("end failed for %s", session_id)

    ctx.add_shutdown_callback(_finish)

    # 대표가 말이 없는 채로 오래 있거나 통화가 너무 길어지면 통화를 끝내요.
    idle_timer: list[asyncio.TimerHandle | None] = [None]
    loop = asyncio.get_running_loop()

    def _end(reason: str) -> None:
        logger.info("ending call %s: %s", session_id, reason)
        ctx.shutdown(reason=reason)

    @session.on("user_state_changed")
    def _on_user_state(ev: Any) -> None:
        if idle_timer[0]:
            idle_timer[0].cancel()
            idle_timer[0] = None
        if ev.new_state == "away":
            idle_timer[0] = loop.call_later(IDLE_LIMIT_SEC, _end, "user idle")

    loop.call_later(MAX_CALL_SEC, _end, "max call length")
    await ctx.connect()

    # 2단계(아바타): SIMLI_API_KEY 와 SIMLI_FACE_ID 가 있으면 얼굴 영상을 붙여요.
    # 배정된 코치가 있으면 웹이 그 코치 사진을 보여주므로, 다른 사람 얼굴인 기본 아바타는 띄우지 않아요(avatar=false).
    face_id = coach.get("face_id") or os.environ.get("SIMLI_FACE_ID")
    if start.get("avatar", True) and os.environ.get("SIMLI_API_KEY") and face_id:
        from livekit.plugins import simli

        avatar = simli.AvatarSession(
            simli_config=simli.SimliConfig(
                api_key=os.environ["SIMLI_API_KEY"],
                face_id=face_id,
            )
        )
        await avatar.start(session, room=ctx.room)

    await session.start(
        agent=Agent(instructions=start["system"]),
        room=ctx.room,
        room_options=room_io.RoomOptions(delete_room_on_close=True),
        # 오디오 녹음은 남기지 않아요(대화는 텍스트로만 저장).
        record=False,
    )
    # Claude API 는 user 메시지로 시작해야 하므로, 보이지 않는 세션 시작 신호를 첫 user 메시지로 넣어
    # 코치가 먼저 인사하게 해요(engine.ts 의 KICKOFF 와 같은 방식).
    session.generate_reply(user_input=start["kickoff"])


if __name__ == "__main__":
    cli.run_app(server)
