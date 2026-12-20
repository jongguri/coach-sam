import type { SupabaseClient } from "@supabase/supabase-js";
import { getAdmin } from "@/lib/supabase/admin";
import { generateCoachReply, hasNewerUserMessage, saveMessage } from "@/lib/coach/engine";
import { wrapSession } from "@/lib/coach/wrap";
import { COACH_STYLES, isCoachStyle, STYLE_KEYS } from "@/lib/coach/styles";
import type { ActionItem, CoachingSession, Locale, Profile } from "@/lib/types";
import { loadGoalLadder } from "@/lib/goals";
import { pickLocale, t } from "@/lib/i18n";
import { TG } from "./texts";
import { COACHES, findCoach, isCoachId } from "@/lib/coaches";
import { isPlan } from "@/lib/plans";
import { sendText, setupBotProfile, siteUrl, tg, typing } from "./api";

type TgUser = { id: number; username?: string; first_name?: string; language_code?: string };
type TgChat = { id: number; type: string };
type TgMessage = { message_id: number; chat: TgChat; from?: TgUser; text?: string };
type TgCallback = { id: string; from: TgUser; data?: string; message?: { message_id: number; chat: TgChat } };
export type TgUpdate = { update_id: number; message?: TgMessage; callback_query?: TgCallback };

/** 마지막 대화 후 이 시간이 지나면 이전 세션을 자동으로 정리하고 새 세션을 엽니다. */
const STALE_MS = 48 * 60 * 60 * 1000;

function loc(profile: Profile | null, from?: TgUser): Locale {
  if (profile?.locale === "en" || profile?.locale === "ko") return profile.locale;
  return pickLocale(from?.language_code);
}

function linkButton(label: string, path: string) {
  return { reply_markup: { inline_keyboard: [[{ text: label, url: `${siteUrl()}${path}` }]] } };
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
    // 음성 통화 세션은 통화가 끝날 때 따로 정리하므로, 통화 중에 텔레그램이 건드리지 않게 제외해요.
    .neq("channel", "video")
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
    await sendText(chatId, TG[pickLocale(msg.from?.language_code)].linkExpired(siteUrl()));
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

  const { data: profile } = await db.from("profiles").select("display_name, locale, coach_id, plan").eq("id", link.user_id).single();
  const loc = profile?.locale === "en" ? "en" : "ko";
  const T = TG[loc];
  // 온보딩에서 고른 코치와 질문을 이어 받아, 첫 메시지가 웹에서 하던 이야기에서 바로 출발하게 해요.
  const coach = findCoach(profile?.coach_id);
  const question = isPlan(profile?.plan) ? profile.plan.question : null;
  await sendText(chatId, T.welcome(profile?.display_name ?? T.defaultName, coach?.name[loc] ?? null, question), linkButton(T.goalsButton, "/goals"));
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
  const T = TG[loc(profile)];
  const { data } = await db
    .from("action_items")
    .select("*")
    .eq("user_id", profile.id)
    .eq("status", "open")
    .order("created_at");
  const items = (data ?? []) as ActionItem[];
  if (!items.length) {
    await sendText(chatId, T.noActions);
    return;
  }
  await sendText(chatId, T.actionsIntro);
  for (const a of items.slice(0, 10)) {
    await sendText(chatId, `• ${a.title}${a.due_date ? ` (~${a.due_date})` : ""}`, {
      reply_markup: {
        inline_keyboard: [
          [
            { text: T.done, callback_data: `act:done:${a.id}` },
            { text: T.drop, callback_data: `act:dropped:${a.id}` },
          ],
        ],
      },
    });
  }
}

async function showStyles(profile: Profile, chatId: number) {
  const l = loc(profile);
  const names = t(l).styles;
  const current = isCoachStyle(profile.coach_style) ? profile.coach_style : "balanced";
  await sendText(chatId, TG[l].styleNow(`${COACH_STYLES[current].emoji} ${names[current].label}`), {
    reply_markup: {
      inline_keyboard: STYLE_KEYS.map((k) => [
        { text: `${COACH_STYLES[k].emoji} ${names[k].label}`, callback_data: `style:${k}` },
      ]),
    },
  });
}

async function showCoaches(profile: Profile, chatId: number) {
  const l = loc(profile);
  const current = findCoach(profile.coach_id);
  await sendText(chatId, TG[l].coachNow(current?.name[l] ?? "Sam"), {
    reply_markup: {
      inline_keyboard: [COACHES.map((c) => ({ text: `${c.id === current?.id ? "✓ " : ""}${c.name[l]}`, callback_data: `coach:${c.id}` }))],
    },
  });
}

async function showGoal(db: SupabaseClient, profile: Profile, chatId: number) {
  const T = TG[loc(profile)];
  const ladder = await loadGoalLadder(db, profile.id);
  await sendText(chatId, T.goal(ladder), linkButton(T.goalsButton, "/goals"));
}

async function showLanguages(profile: Profile, chatId: number) {
  await sendText(chatId, TG[loc(profile)].langPick, {
    reply_markup: {
      inline_keyboard: [[
        { text: "한국어", callback_data: "lang:ko" },
        { text: "English", callback_data: "lang:en" },
      ]],
    },
  });
}

async function handleMessage(db: SupabaseClient, msg: TgMessage) {
  const chatId = msg.chat.id;
  if (msg.chat.type !== "private") return;
  const text = msg.text?.trim();
  const [cmdRaw, ...args] = (text ?? "").split(/\s+/);
  const cmd = cmdRaw.startsWith("/") ? cmdRaw.split("@")[0].toLowerCase() : null;

  if (cmd === "/start" && args[0]) return linkAccount(db, msg, args[0]);

  const profile = await findProfile(db, chatId);
  const T = TG[loc(profile, msg.from)];
  if (!profile) {
    await sendText(chatId, T.notLinked(siteUrl()));
    return;
  }
  if (!text) {
    await sendText(chatId, T.textOnly);
    return;
  }
  const site = siteUrl();

  switch (cmd) {
    case "/start":
    case "/help":
      await sendText(chatId, T.help(site), linkButton(T.settingsButton, "/settings"));
      return;
    case "/settings":
      await sendText(chatId, T.settings(site), linkButton(T.openSettings, "/settings"));
      return;
    case "/goal":
    case "/goals":
      return showGoal(db, profile, chatId);
    case "/language":
    case "/lang":
      return showLanguages(profile, chatId);
    case "/new": {
      const current = await activeSession(db, profile.id);
      if (current) {
        await withTyping(chatId, () => wrapSession(db, profile.id, current));
        await sendText(chatId, T.prevWrapped);
      }
      return coachTurn(db, profile, chatId, null);
    }
    case "/end": {
      const current = await activeSession(db, profile.id);
      if (!current) {
        await sendText(chatId, T.noSession);
        return;
      }
      const proposal = await withTyping(chatId, () => wrapSession(db, profile.id, current));
      await sendText(chatId, T.wrap(proposal, site), linkButton(T.goalsButton, "/"));
      return;
    }
    case "/actions":
      return showActions(db, profile, chatId);
    case "/coach":
      return showCoaches(profile, chatId);
    case "/style":
      return showStyles(profile, chatId);
    default:
      if (cmd) {
        await sendText(chatId, `${T.unknown}\n\n${T.help(site)}`);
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
  if (!profile) return answer(TG[pickLocale(cb.from.language_code)].linkFirst);
  const T = TG[loc(profile)];

  const [kind, a, b] = cb.data.split(":");
  if (kind === "lang" && (a === "ko" || a === "en")) {
    await db.from("profiles").update({ locale: a }).eq("id", profile.id);
    await answer(TG[a].langSet);
    await sendText(chatId, TG[a].langSet);
    return;
  }
  if (kind === "coach" && isCoachId(a)) {
    const coach = findCoach(a)!;
    const name = coach.name[loc(profile)];
    await db
      .from("profiles")
      .update({ coach_id: a, ...(coach.style ? { coach_style: coach.style } : {}) })
      .eq("id", profile.id);
    await answer(T.coachSet(name));
    await sendText(chatId, T.coachSet(name));
    return;
  }
  if (kind === "style" && isCoachStyle(a)) {
    const label = t(loc(profile)).styles[a].label;
    await db.from("profiles").update({ coach_style: a }).eq("id", profile.id);
    await db.from("coaching_sessions").update({ coach_style: a }).eq("user_id", profile.id).eq("status", "active");
    await answer(T.styleToast(label));
    await sendText(chatId, `${COACH_STYLES[a].emoji} ${T.styleSet(label)}`);
    return;
  }
  if (kind === "act" && (a === "done" || a === "dropped") && b) {
    await db
      .from("action_items")
      .update({ status: a, completed_at: new Date().toISOString() })
      .eq("id", b)
      .eq("user_id", profile.id);
    await answer(a === "done" ? T.doneMarked : T.dropped);
    if (cb.message) {
      await tg("editMessageReplyMarkup", {
        chat_id: chatId,
        message_id: cb.message.message_id,
        reply_markup: { inline_keyboard: [[{ text: a === "done" ? T.doneLabel : T.droppedLabel, callback_data: "noop" }]] },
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
    const from = update.message?.from ?? update.callback_query?.from;
    if (chatId) await sendText(chatId, TG[pickLocale(from?.language_code)].error).catch(() => {});
  }
}
