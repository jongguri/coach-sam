import type { SupabaseClient } from "@supabase/supabase-js";
import { getAdmin } from "@/lib/supabase/admin";
import { applyWrap, EMPTY_WRAP, generateCoachReply, hasNewerUserMessage, proposeWrap, saveMessage } from "@/lib/coach/engine";
import { updateClientMemory } from "@/lib/coach/memory";
import { COACH_STYLES, isCoachStyle, STYLE_KEYS } from "@/lib/coach/styles";
import type { ActionItem, CoachingSession, Profile } from "@/lib/types";
import { sendText, settingsButton, setupBotProfile, siteUrl, tg, typing } from "./api";

type TgUser = { id: number; username?: string; first_name?: string };
type TgChat = { id: number; type: string };
type TgMessage = { message_id: number; chat: TgChat; from?: TgUser; text?: string };
type TgCallback = { id: string; from: TgUser; data?: string; message?: { message_id: number; chat: TgChat } };
export type TgUpdate = { update_id: number; message?: TgMessage; callback_query?: TgCallback };

/** 마지막 대화 후 이 시간이 지나면 이전 세션을 자동으로 정리하고 새 세션을 엽니다. */
const STALE_MS = 48 * 60 * 60 * 1000;

const HELP = `Coach Sam 사용법

Coach Sam은 AI 비즈니스 코치예요. 사람이 실시간으로 읽고 답하지 않아요.

그냥 메시지를 보내면 코칭이 시작돼요. 지금 사업에서 고민되는 걸 편하게 말씀해 주세요.

/new 새 세션 시작
/end 세션 마무리 (요약과 액션이 저장돼요)
/actions 이번 주 내 액션 보기
/style 코치 스타일 바꾸기
/settings 사업 정보·목표 설정 (웹)

사업 정보와 목표는 웹 설정에서 관리해요: {SITE}/settings`;

function help() {
  return HELP.replace("{SITE}", siteUrl());
}

async function findProfile(db: SupabaseClient, chatId: number) {
  const { data } = await db.from("profiles").select("*").eq("telegram_chat_id", chatId).maybeSingle();
  return data as Profile | null;
}

async function activeSession(db: SupabaseClient, userId: string) {
  const { data } = await db
    .from("coaching_sessions")
    .select("*")
    .eq("user_id", userId)
    .eq("status", "active")
    .order("started_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  return data as CoachingSession | null;
}

async function lastActivity(db: SupabaseClient, session: CoachingSession) {
  const { data } = await db
    .from("messages")
    .select("created_at")
    .eq("session_id", session.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  return new Date(data?.created_at ?? session.started_at).getTime();
}

async function createSession(db: SupabaseClient, profile: Profile) {
  const { data, error } = await db
    .from("coaching_sessions")
    .insert({ user_id: profile.id, coach_style: profile.coach_style ?? "balanced", channel: "telegram" })
    .select("*")
    .single();
  if (error || !data) throw new Error(error?.message ?? "세션을 만들지 못했어요.");
  return data as CoachingSession;
}

/** 세션을 정리하고, 메신저로 보낼 요약 문구를 돌려줍니다. */
async function wrapSession(db: SupabaseClient, userId: string, session: CoachingSession) {
  let proposal = EMPTY_WRAP;
  try {
    proposal = (await proposeWrap(db, userId, session)) ?? EMPTY_WRAP;
  } catch (e) {
    console.error("wrap proposal failed", e);
  }
  await applyWrap(db, userId, session.id, proposal);
  // 코칭 요약·사업 정보·목표를 대표 개입 없이 최신으로 갱신
  let changes: string[] = [];
  try {
    changes = (await updateClientMemory(db, userId, session.id))?.changes ?? [];
  } catch (e) {
    console.error("client memory update failed", e);
  }
  return { ...proposal, changes };
}

function wrapMessage(p: typeof EMPTY_WRAP & { changes?: string[] }) {
  const lines = ["세션을 정리했어요 ✍️"];
  if (p.summary) lines.push("", p.summary);
  if (p.insights.length) lines.push("", "오늘의 알아차림", ...p.insights.map((i) => `• ${i}`));
  if (p.action_items.length) {
    lines.push("", "이번 주 내가 정한 액션", ...p.action_items.map((a) => `• ${a.title}${a.due_date ? ` (~${a.due_date})` : ""}`));
  } else {
    lines.push("", "이번 세션에서 정한 액션은 없어요.");
  }
  if (p.changes?.length) {
    lines.push("", "코칭 요약도 업데이트했어요", ...p.changes.map((c) => `• ${c}`));
  }
  lines.push("", `웹에서 코칭 요약과 기록을 볼 수 있어요: ${siteUrl()}`);
  return lines.join("\n");
}

/** 코치 응답을 만드는 동안 '입력 중...' 표시를 유지합니다. */
async function withTyping<T>(chatId: number, fn: () => Promise<T>) {
  await typing(chatId);
  const timer = setInterval(() => void typing(chatId), 4500);
  try {
    return await fn();
  } finally {
    clearInterval(timer);
  }
}

async function linkAccount(db: SupabaseClient, msg: TgMessage, code: string) {
  const chatId = msg.chat.id;
  const { data: link } = await db.from("telegram_link_codes").select("*").eq("code", code).maybeSingle();
  if (!link || link.used_at || new Date(link.expires_at).getTime() < Date.now()) {
    await sendText(chatId, `연결 링크가 만료됐어요. 웹의 설정에서 다시 "텔레그램 연결"을 눌러 주세요.\n${siteUrl()}/settings`);
    return;
  }
  // 이 채팅이 다른 계정에 연결돼 있었다면 먼저 해제
  await db.from("profiles").update({ telegram_chat_id: null }).eq("telegram_chat_id", chatId);
  await db
    .from("profiles")
    .update({
      telegram_chat_id: chatId,
      telegram_username: msg.from?.username ?? null,
      telegram_linked_at: new Date().toISOString(),
    })
    .eq("id", link.user_id);
  await db.from("telegram_link_codes").update({ used_at: new Date().toISOString() }).eq("code", code);

  const { data: profile } = await db.from("profiles").select("display_name").eq("id", link.user_id).single();
  const name = profile?.display_name ?? "대표";
  await sendText(
    chatId,
    `${name}님, 연결됐어요! 📈\n\n저는 AI 비즈니스 코치 Coach Sam이에요. 사람이 실시간으로 답하는 게 아니라 AI가 답해요. 이제 여기서 코칭해요. 지금 사업에서 가장 신경 쓰이는 걸 한 줄로 보내주시면 바로 시작할게요.\n\n사업 정보와 목표는 언제든 /settings 또는 아래 버튼으로 웹에서 고칠 수 있어요. 사용법은 /help.`,
    settingsButton(),
  );
}

async function coachTurn(db: SupabaseClient, profile: Profile, chatId: number, text: string | null) {
  let session = await activeSession(db, profile.id);
  // 오래됐거나(48시간) 다른 채널에서 열려 있던 세션은 정리하고 새로 시작
  if (session && (session.channel !== "telegram" || Date.now() - (await lastActivity(db, session)) > STALE_MS)) {
    await withTyping(chatId, () => wrapSession(db, profile.id, session!));
    session = null;
  }
  session ??= await createSession(db, profile);
  const myMessageId = text ? await saveMessage(db, profile.id, session.id, "user", text) : null;
  // 답을 만드는 사이 대표가 또 보냈다면 이 답장은 버리고, 마지막 메시지 쪽에서 전체를 보고 답해요.
  const isStale = myMessageId ? () => hasNewerUserMessage(db, session!.id, myMessageId) : undefined;
  const reply = await withTyping(chatId, () => generateCoachReply(db, profile.id, session!, "telegram", isStale));
  if (reply) await sendText(chatId, reply);
}

async function showActions(db: SupabaseClient, profile: Profile, chatId: number) {
  const { data } = await db
    .from("action_items")
    .select("*")
    .eq("user_id", profile.id)
    .eq("status", "open")
    .order("created_at");
  const items = (data ?? []) as ActionItem[];
  if (!items.length) {
    await sendText(chatId, "지금 열려 있는 액션이 없어요. 세션 마지막에 함께 정해봐요.");
    return;
  }
  await sendText(chatId, "이번 주 내가 정한 액션이에요. 끝냈거나 내려놓은 건 눌러서 표시해 주세요.");
  for (const a of items.slice(0, 10)) {
    await sendText(chatId, `• ${a.title}${a.due_date ? ` (~${a.due_date})` : ""}`, {
      reply_markup: {
        inline_keyboard: [
          [
            { text: "✅ 완료", callback_data: `act:done:${a.id}` },
            { text: "내려놓기", callback_data: `act:dropped:${a.id}` },
          ],
        ],
      },
    });
  }
}

async function showStyles(profile: Profile, chatId: number) {
  const current = isCoachStyle(profile.coach_style) ? profile.coach_style : "balanced";
  await sendText(chatId, `지금 코치 스타일: ${COACH_STYLES[current].emoji} ${COACH_STYLES[current].label}\n어떤 코치와 이야기할까요?`, {
    reply_markup: {
      inline_keyboard: STYLE_KEYS.map((k) => [
        { text: `${COACH_STYLES[k].emoji} ${COACH_STYLES[k].label}`, callback_data: `style:${k}` },
      ]),
    },
  });
}

async function handleMessage(db: SupabaseClient, msg: TgMessage) {
  const chatId = msg.chat.id;
  if (msg.chat.type !== "private") return;
  const text = msg.text?.trim();
  if (!text) {
    await sendText(chatId, "지금은 글로만 코칭할 수 있어요. 텍스트로 보내주세요.");
    return;
  }

  const [cmdRaw, ...args] = text.split(/\s+/);
  const cmd = cmdRaw.startsWith("/") ? cmdRaw.split("@")[0].toLowerCase() : null;

  if (cmd === "/start" && args[0]) return linkAccount(db, msg, args[0]);

  const profile = await findProfile(db, chatId);
  if (!profile) {
    await sendText(
      chatId,
      `안녕하세요, AI 비즈니스 코치 Coach Sam이에요. 📈\n\n먼저 웹에서 가입하고 사업 정보를 적은 뒤, 설정의 "텔레그램 연결"을 눌러 주세요. 그러면 여기서 바로 코칭을 시작할 수 있어요.\n${siteUrl()}`,
    );
    return;
  }

  switch (cmd) {
    case "/start":
    case "/help":
      await sendText(chatId, help(), settingsButton());
      return;
    case "/settings":
      await sendText(
        chatId,
        `사업 프로필(업종, 매출, 마진, 고민), 사업 목표, 코치 스타일, 알림은 웹 설정에서 관리해요.\n${siteUrl()}/settings`,
        settingsButton("⚙️ 설정 열기"),
      );
      return;
    case "/new": {
      const current = await activeSession(db, profile.id);
      if (current) {
        await withTyping(chatId, () => wrapSession(db, profile.id, current));
        await sendText(chatId, "이전 세션은 정리해 뒀어요. 새 세션을 시작할게요.");
      }
      return coachTurn(db, profile, chatId, null);
    }
    case "/end": {
      const current = await activeSession(db, profile.id);
      if (!current) {
        await sendText(chatId, "진행 중인 세션이 없어요. 메시지를 보내면 새 세션이 시작돼요.");
        return;
      }
      const proposal = await withTyping(chatId, () => wrapSession(db, profile.id, current));
      await sendText(chatId, wrapMessage(proposal), settingsButton());
      return;
    }
    case "/actions":
      return showActions(db, profile, chatId);
    case "/style":
      return showStyles(profile, chatId);
    default:
      if (cmd) {
        await sendText(chatId, `모르는 명령이에요.\n\n${help()}`, settingsButton());
        return;
      }
      return coachTurn(db, profile, chatId, text);
  }
}

async function handleCallback(db: SupabaseClient, cb: TgCallback) {
  const chatId = cb.message?.chat.id;
  const answer = (text: string) => tg("answerCallbackQuery", { callback_query_id: cb.id, text }).catch(() => {});
  if (!chatId || !cb.data) return answer("");
  const profile = await findProfile(db, chatId);
  if (!profile) return answer("먼저 웹에서 계정을 연결해 주세요.");

  const [kind, a, b] = cb.data.split(":");
  if (kind === "style" && isCoachStyle(a)) {
    await db.from("profiles").update({ coach_style: a }).eq("id", profile.id);
    await db.from("coaching_sessions").update({ coach_style: a }).eq("user_id", profile.id).eq("status", "active");
    await answer(`${COACH_STYLES[a].label}으로 바꿨어요`);
    await sendText(chatId, `${COACH_STYLES[a].emoji} 이제 ${COACH_STYLES[a].label} 코치로 이야기할게요.`);
    return;
  }
  if (kind === "act" && (a === "done" || a === "dropped") && b) {
    await db
      .from("action_items")
      .update({ status: a, completed_at: new Date().toISOString() })
      .eq("id", b)
      .eq("user_id", profile.id);
    await answer(a === "done" ? "완료로 표시했어요 🎉" : "내려놓았어요");
    if (cb.message) {
      await tg("editMessageReplyMarkup", {
        chat_id: chatId,
        message_id: cb.message.message_id,
        reply_markup: { inline_keyboard: [[{ text: a === "done" ? "✅ 완료함" : "내려놓음", callback_data: "noop" }]] },
      }).catch(() => {});
    }
    return;
  }
  await answer("");
}

export async function handleUpdate(update: TgUpdate) {
  const db = getAdmin();
  await setupBotProfile().catch(() => {});
  const chatId = update.message?.chat.id ?? update.callback_query?.message?.chat.id;
  try {
    if (update.message) await handleMessage(db, update.message);
    else if (update.callback_query) await handleCallback(db, update.callback_query);
  } catch (e) {
    console.error("telegram update failed", e);
    if (chatId) await sendText(chatId, "앗, 잠시 문제가 생겼어요. 조금 뒤에 다시 보내주세요.").catch(() => {});
  }
}
