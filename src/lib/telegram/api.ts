import { createHash } from "node:crypto";

/** 텔레그램 Bot API 얇은 래퍼. 토큰은 Vercel 환경변수 TELEGRAM_BOT_TOKEN 에만 둡니다. */

function token() {
  const t = process.env.TELEGRAM_BOT_TOKEN;
  if (!t) throw new Error("TELEGRAM_BOT_TOKEN 환경변수가 없어요.");
  return t;
}

export function telegramConfigured() {
  return Boolean(process.env.TELEGRAM_BOT_TOKEN);
}

/** 웹훅 요청이 정말 텔레그램에서 왔는지 확인하는 비밀값. 봇 토큰에서 만들어 따로 관리할 필요가 없게 합니다. */
export function webhookSecret() {
  return createHash("sha256").update(`coach-sam-webhook:${token()}`).digest("hex");
}

export function siteUrl() {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/$/, "");
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return "http://localhost:3000";
}

type TgResponse<T> = { ok: boolean; result?: T; description?: string };

export async function tg<T = unknown>(method: string, body: Record<string, unknown> = {}): Promise<T> {
  const res = await fetch(`https://api.telegram.org/bot${token()}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  const json = (await res.json()) as TgResponse<T>;
  if (!json.ok) throw new Error(`Telegram ${method} 실패: ${json.description ?? res.status}`);
  return json.result as T;
}

let cachedUsername: string | null = null;
export async function getBotUsername() {
  if (cachedUsername) return cachedUsername;
  const me = await tg<{ username: string }>("getMe");
  cachedUsername = me.username;
  return cachedUsername;
}

/** 웹훅이 이 배포 주소를 가리키도록 맞춥니다. 이미 맞으면 아무것도 하지 않아요. */
export async function ensureWebhook() {
  const url = `${siteUrl()}/api/telegram`;
  const info = await tg<{ url: string }>("getWebhookInfo");
  if (info.url === url) return;
  await tg("setWebhook", {
    url,
    secret_token: webhookSecret(),
    allowed_updates: ["message", "callback_query"],
    drop_pending_updates: true,
  });
  await setupBotProfile();
}

let profileSetUp = false;

/**
 * 모든 사용자에게 똑같이 보이는 FounderCoach의 이름·소개·사진. 바꾸면 다음 서버 시작 때 텔레그램에 반영돼요.
 * 텔레그램 앱 언어가 한국어인 사람에게는 ko, 그 밖의 사람에게는 en(기본) 문구가 보여요.
 */
export const BOT_IDENTITY = {
  name: "FounderCoach",
  ko: {
    shortDescription: "FounderCoach 유튜브의 코치 Sam·Jun의 AI 분신에게 받는 비즈니스 코칭. 최종 사업 목표를 향해 매주 목표를 달성해요.",
    description:
      "안녕하세요, FounderCoach예요. FounderCoach 유튜브의 두 코치 Sam과 Jun 중 한 명을 고르면 그 코치의 AI 분신이 코칭해요.\n\n최종 사업 목표를 정하고, 매주 이번 주 목표를 달성하며 함께 나아가요. 답을 알려주기보다 좋은 질문으로 대표님이 스스로 답을 찾도록 돕고, 코칭이 끝날 때마다 목표와 코칭 요약을 웹에 자동으로 정리해요.\n\n시작하려면 웹에서 가입하고 \"텔레그램으로 코칭받기\"를 눌러 주세요.",
  },
  en: {
    shortDescription: "Business coaching from AI twins of Sam & Jun of FounderCoach. Hit one goal every week.",
    description:
      "Hi, this is FounderCoach. Pick Sam or Jun from the FounderCoach YouTube channel, and that coach's AI twin coaches you.\n\nSet your ultimate business goal, then hit one goal every week on the way there. I help you find your own answers through good questions, and after every session I update your goals and coaching summary on the web.\n\nTo start, sign up on the web and tap \"Get coached on Telegram\".",
  },
  /** 사진 파일(public/coach-sam-avatar.jpg)을 바꾸면 이 값도 올려 주세요. */
  photoVersion: "2026-12-15-foundercoach-sam-jun",
};

/** 명령어·이름·소개·사진을 맞춥니다. 서버 인스턴스마다 한 번, 이미 같으면 건너뛰어요. */
export async function setupBotProfile(): Promise<string[]> {
  if (profileSetUp) return [];
  profileSetUp = true;
  const { TG } = await import("./texts");
  const jobs: Promise<unknown>[] = [syncText("getMyName", "name", "setMyName", BOT_IDENTITY.name), syncPhoto()];
  // 기본(언어 지정 없음) = 영어, 한국어 사용자 = 한국어
  for (const [lang, code] of [["en", undefined], ["ko", "ko"]] as const) {
    const id = BOT_IDENTITY[lang];
    jobs.push(
      tg("setMyCommands", { commands: TG[lang].commands, ...(code ? { language_code: code } : {}) }),
      syncText("getMyShortDescription", "short_description", "setMyShortDescription", id.shortDescription, code),
      syncText("getMyDescription", "description", "setMyDescription", id.description, code),
    );
  }
  const results = await Promise.allSettled(jobs);
  const failed = results.filter((r) => r.status === "rejected");
  if (failed.length) {
    profileSetUp = false; // 다음 요청 때 다시 시도
    for (const f of failed) console.error("[telegram] bot profile:", (f as PromiseRejectedResult).reason);
  }
  return failed.map((f) => String((f as PromiseRejectedResult).reason?.message ?? (f as PromiseRejectedResult).reason));
}

/** 텔레그램은 이름 변경 횟수를 엄격히 제한해서, 현재 값과 다를 때만 바꿔요. */
async function syncText(getter: string, field: string, setter: string, value: string, languageCode?: string) {
  const lang = languageCode ? { language_code: languageCode } : {};
  const current = await tg<Record<string, string>>(getter, lang);
  if (current[field] === value) return;
  await tg(setter, { [field]: value, ...lang });
}

async function syncPhoto() {
  const { getAdmin } = await import("@/lib/supabase/admin");
  const db = getAdmin();
  const key = "telegram_bot_photo_version";
  const { data, error } = await db.from("bot_state").select("value").eq("key", key).maybeSingle();
  if (error) throw new Error(`bot_state 읽기 실패: ${error.message}`);
  if (data?.value === BOT_IDENTITY.photoVersion) return;

  const img = await fetch(`${siteUrl()}/coach-sam-avatar.jpg`, { cache: "no-store" });
  if (!img.ok) throw new Error(`프로필 사진을 못 가져왔어요: ${img.status}`);
  const form = new FormData();
  form.append("photo", JSON.stringify({ type: "static", photo: "attach://avatar" }));
  form.append("avatar", new Blob([await img.arrayBuffer()], { type: "image/jpeg" }), "coach-sam-avatar.jpg");
  const res = await fetch(`https://api.telegram.org/bot${token()}/setMyProfilePhoto`, { method: "POST", body: form, cache: "no-store" });
  const json = (await res.json()) as TgResponse<boolean>;
  if (!json.ok) throw new Error(`Telegram setMyProfilePhoto 실패: ${json.description ?? res.status}`);

  await db.from("bot_state").upsert({ key, value: BOT_IDENTITY.photoVersion, updated_at: new Date().toISOString() });
}

const LIMIT = 4000; // 텔레그램 메시지 최대 4096자

export async function sendText(chatId: number, text: string, extra: Record<string, unknown> = {}) {
  const chunks: string[] = [];
  let rest = text;
  while (rest.length > LIMIT) {
    const cut = rest.lastIndexOf("\n", LIMIT) > LIMIT / 2 ? rest.lastIndexOf("\n", LIMIT) : LIMIT;
    chunks.push(rest.slice(0, cut));
    rest = rest.slice(cut).trimStart();
  }
  chunks.push(rest);
  for (let i = 0; i < chunks.length; i++) {
    await tg("sendMessage", {
      chat_id: chatId,
      text: chunks[i],
      link_preview_options: { is_disabled: true },
      ...(i === chunks.length - 1 ? extra : {}),
    });
  }
}

export async function typing(chatId: number) {
  await tg("sendChatAction", { chat_id: chatId, action: "typing" }).catch(() => {});
}
