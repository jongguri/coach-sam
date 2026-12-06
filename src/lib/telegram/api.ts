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

/** 명령어 목록과 봇 소개 문구를 맞춥니다. 서버 인스턴스마다 한 번만 실행해요. */
export async function setupBotProfile() {
  if (profileSetUp) return;
  profileSetUp = true;
  await tg("setMyCommands", {
    commands: [
      { command: "new", description: "새 코칭 세션 시작" },
      { command: "end", description: "세션 마무리하고 액션 저장" },
      { command: "actions", description: "이번 주 내 액션 보기" },
      { command: "style", description: "코치 스타일 바꾸기" },
      { command: "settings", description: "사업 정보·목표 설정 (웹)" },
      { command: "help", description: "사용법" },
    ],
  }).catch(() => {
    profileSetUp = false;
  });
  await tg("setMyShortDescription", {
    short_description: "창업가·대표를 위한 비즈니스 코치. 매출·마진·성장을 위한 주간 코칭.",
  }).catch(() => {});
  await tg("setMyDescription", {
    description:
      "Coach Sam은 대표님이 스스로 사업의 답을 찾도록 질문하는 비즈니스 코치예요. 웹에서 가입하고 설정의 \"텔레그램으로 코칭받기\"를 누르면 여기서 매주 코칭이 시작돼요.",
  }).catch(() => {});
}

/** 웹 설정 페이지로 가는 버튼 (메시지 아래 붙는 링크 버튼) */
export function settingsButton(label = "⚙️ 사업 정보·목표 설정") {
  return { reply_markup: { inline_keyboard: [[{ text: label, url: `${siteUrl()}/settings` }]] } };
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
