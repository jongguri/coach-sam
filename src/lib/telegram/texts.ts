import type { Locale, WeeklyGoal } from "@/lib/types";
import type { GoalLadder } from "@/lib/goals";
import type { WrapProposal } from "@/lib/coach/engine";

/** 텔레그램 봇이 보내는 문구 (한국어 / English) */

const STATUS = {
  ko: { active: "진행 중", achieved: "✅ 달성", partial: "🟡 일부 달성", missed: "⚪ 미달성" },
  en: { active: "In progress", achieved: "✅ Achieved", partial: "🟡 Partly achieved", missed: "⚪ Missed" },
} satisfies Record<Locale, Record<WeeklyGoal["status"], string>>;

export const TG = {
  ko: {
    help: (site: string) => `FounderCoach 사용법

FounderCoach는 AI 비즈니스 코치예요. 사람이 실시간으로 읽고 답하지 않아요.

최종 사업 목표를 향해, 매주 이번 주 목표를 정하고 달성해 나가요. 그냥 메시지를 보내면 코칭이 시작돼요.

/goal 최종 목표와 이번 주 목표 보기
/new 새 세션 시작
/end 세션 마무리 (이번 주 목표·액션·요약 저장)
/actions 이번 주 액션 보기
/coach 코치 바꾸기 (Sam / Jun)
/style 코치 스타일 바꾸기
/language 언어 바꾸기 (한국어/English)
/settings 사업 정보·목표 설정 (웹)

웹: ${site}`,
    welcome: (name: string, coach?: string | null, question?: string | null) =>
      `${name}님, 연결됐어요! 📈\n\nFounderCoach예요. ${coach ? `웹에서 고른 ${coach} 코치의 AI 분신` : "웹에서 고른 코치(Sam 또는 Jun)의 AI 분신"}이 코칭해요. 사람이 실시간으로 답하는 게 아니라 AI가 답해요. 코치는 /coach 로 바꿀 수 있어요.\n\n${
        question
          ? `웹에서 고른 질문에서 시작해요.\n“${question}”\n떠오르는 대로 한 줄 보내주시면 바로 이어갈게요.`
          : "최종 사업 목표를 향해 매주 목표를 하나씩 달성해 나가요. 지금 사업에서 가장 신경 쓰이는 걸 한 줄로 보내주시면 바로 시작할게요."
      }\n\n목표 보기는 /goal, 사용법은 /help.`,
    notLinked: (site: string) =>
      `안녕하세요, FounderCoach예요. FounderCoach 유튜브의 두 코치 Sam과 Jun의 AI 분신이 코칭해요. 📈\n\n먼저 웹에서 가입하고 최종 사업 목표를 정한 뒤, "텔레그램으로 코칭받기"를 눌러 주세요. 그러면 여기서 바로 코칭을 시작할 수 있어요.\n${site}`,
    linkExpired: (site: string) => `연결 링크가 만료됐어요. 웹의 설정에서 다시 "텔레그램으로 코칭받기"를 눌러 주세요.\n${site}/settings`,
    textOnly: "지금은 글로만 코칭할 수 있어요. 텍스트로 보내주세요.",
    settings: (site: string) => `사업 프로필, 목표, 코치 스타일, 언어, 알림은 웹에서 관리해요.\n${site}/settings`,
    settingsButton: "⚙️ 사업 정보·목표 설정",
    openSettings: "⚙️ 설정 열기",
    goalsButton: "🎯 목표 고치기",
    prevWrapped: "이전 세션은 정리해 뒀어요. 새 세션을 시작할게요.",
    noSession: "진행 중인 세션이 없어요. 메시지를 보내면 새 세션이 시작돼요.",
    unknown: "모르는 명령이에요.",
    error: "앗, 잠시 문제가 생겼어요. 조금 뒤에 다시 보내주세요.",
    noActions: "지금 열려 있는 액션이 없어요. 세션 마지막에 함께 정해봐요.",
    actionsIntro: "이번 주 내가 정한 액션이에요. 끝냈거나 내려놓은 건 눌러서 표시해 주세요.",
    done: "✅ 완료",
    drop: "내려놓기",
    doneMarked: "완료로 표시했어요 🎉",
    dropped: "내려놓았어요",
    doneLabel: "✅ 완료함",
    droppedLabel: "내려놓음",
    coachNow: (name: string) => `지금 코치: ${name} (AI 분신)\nFounderCoach의 Sam과 Jun 중 누구에게 코칭받을까요?`,
    coachSet: (name: string) => `이제 ${name} 코치의 AI 분신이 코칭할게요.`,
    styleNow: (label: string) => `지금 코치 스타일: ${label}\n어떤 코치와 이야기할까요?`,
    styleSet: (label: string) => `이제 ${label} 코치로 이야기할게요.`,
    styleToast: (label: string) => `${label}(으)로 바꿨어요`,
    langPick: "어떤 언어로 코칭할까요?",
    langSet: "이제 한국어로 코칭할게요.",
    linkFirst: "먼저 웹에서 계정을 연결해 주세요.",
    goal: (L: GoalLadder) => {
      const lines = ["🏁 최종 사업 목표"];
      if (L.ultimate) {
        const u = L.ultimate;
        lines.push(u.title);
        const nums = [u.current_value && `현재 ${u.current_value}`, u.target_value && `목표 ${u.target_value}`, u.deadline && `기한 ${u.deadline}`].filter(Boolean);
        if (nums.length) lines.push(nums.join(" · "));
      } else lines.push("아직 없어요. 웹에서 정하거나 코칭에서 함께 정해요.");
      lines.push("", "🎯 이번 주 목표");
      if (L.thisWeek) {
        lines.push(`${L.thisWeek.title}${L.thisWeek.target_value ? ` (목표치 ${L.thisWeek.target_value})` : ""}`, STATUS.ko[L.thisWeek.status]);
      } else lines.push("아직 없어요. 지금 메시지로 이번 주 목표 이야기를 시작해 보세요.");
      if (L.unreviewed) lines.push("", `지난주 목표 "${L.unreviewed.title}"는 어떻게 됐나요? 답장으로 알려주세요.`);
      const past = L.history.filter((w) => w.week_start < L.currentWeek && w.status !== "active").slice(0, 4);
      if (past.length) lines.push("", "최근 주간 목표", ...past.map((w) => `${STATUS.ko[w.status]} ${w.title}`));
      return lines.join("\n");
    },
    wrap: (p: WrapProposal & { changes?: string[] }, site: string) => {
      const lines = ["세션을 정리했어요 ✍️"];
      if (p.summary) lines.push("", p.summary);
      if (p.week_goal_reviews.length)
        lines.push("", "지난 주간 목표", ...p.week_goal_reviews.map((r) => `${STATUS.ko[r.status]}${r.result_value ? ` · ${r.result_value}` : ""}`));
      if (p.this_week_goal.title) lines.push("", "🎯 이번 주 목표", `${p.this_week_goal.title}${p.this_week_goal.target_value ? ` (목표치 ${p.this_week_goal.target_value})` : ""}`);
      if (p.insights.length) lines.push("", "오늘의 알아차림", ...p.insights.map((i) => `• ${i}`));
      if (p.action_items.length) lines.push("", "이번 주 액션", ...p.action_items.map((a) => `• ${a.title}${a.due_date ? ` (~${a.due_date})` : ""}`));
      else lines.push("", "이번 세션에서 정한 액션은 없어요.");
      if (p.changes?.length) lines.push("", "코칭 요약도 업데이트했어요", ...p.changes.map((c) => `• ${c}`));
      lines.push("", `웹에서 목표와 코칭 요약을 볼 수 있어요: ${site}`);
      return lines.join("\n");
    },
    weeklyKickoff: (name: string, L: GoalLadder) => {
      const lines = [`${name}님, 새로운 한 주예요. 📈`];
      if (L.unreviewed) lines.push("", `지난주 목표 "${L.unreviewed.title}"는 어떻게 됐나요?`);
      lines.push("", L.ultimate ? `"${L.ultimate.title}"를 향해 이번 주에 이룰 목표 하나는 뭘까요?` : "이번 주에 이룰 사업 목표 하나는 뭘까요?");
      lines.push("답장 주시면 바로 코칭을 시작할게요.");
      return lines.join("\n");
    },
    nudge: (name: string, action: string | null) =>
      action
        ? `${name}님, 코칭 시간이에요. 📈\n\n지난번 정한 "${action}", 해보니 어땠나요? 편하게 답장 주시면 바로 세션을 시작할게요.`
        : `${name}님, 코칭 시간이에요. 📈\n\n요즘 사업에서 가장 신경 쓰이는 게 뭔가요? 답장 주시면 바로 세션을 시작할게요.`,
    defaultName: "대표",
    commands: [
      { command: "goal", description: "최종 목표와 이번 주 목표 보기" },
      { command: "new", description: "새 코칭 세션 시작" },
      { command: "end", description: "세션 마무리하고 목표·액션 저장" },
      { command: "actions", description: "이번 주 내 액션 보기" },
      { command: "coach", description: "코치 바꾸기 (Sam / Jun)" },
      { command: "style", description: "코치 스타일 바꾸기" },
      { command: "language", description: "언어 바꾸기 (한국어/English)" },
      { command: "settings", description: "사업 정보·목표 설정 (웹)" },
      { command: "help", description: "사용법" },
    ],
  },
  en: {
    help: (site: string) => `How FounderCoach works

FounderCoach is an AI business coach. No human reads or replies in real time.

You work toward your ultimate business goal by setting and hitting one goal every week. Just send a message to start coaching.

/goal See your ultimate goal and this week's goal
/new Start a new session
/end Wrap up (saves this week's goal, actions and summary)
/actions See this week's actions
/coach Switch coach (Sam / Jun)
/style Change coach style
/language Change language (한국어/English)
/settings Business info & goals (web)

Web: ${site}`,
    welcome: (name: string, coach?: string | null, question?: string | null) =>
      `You're connected, ${name}! 📈\n\nThis is FounderCoach. ${coach ? `The AI twin of ${coach}, the coach you picked,` : "The AI twin of the coach you picked (Sam or Jun)"} coaches you here. Replies come from AI, not a person reading in real time. Switch coaches with /coach.\n\n${
        question
          ? `Let's start from the question you picked on the web:\n“${question}”\nSend one line with whatever comes to mind and we'll go from there.`
          : "We'll move toward your ultimate business goal one weekly goal at a time. Send me one line about what's on your mind in the business and we'll start."
      }\n\nSee your goals with /goal, or /help for more.`,
    notLinked: (site: string) =>
      `Hi, this is FounderCoach. AI twins of Sam and Jun, the coaches of the FounderCoach YouTube channel, coach you here. 📈\n\nFirst sign up on the web, set your ultimate business goal, then tap "Get coached on Telegram". You can start coaching here right after.\n${site}`,
    linkExpired: (site: string) => `That link has expired. Tap "Get coached on Telegram" again in your web settings.\n${site}/settings`,
    textOnly: "I can only coach by text for now. Please send a text message.",
    settings: (site: string) => `Manage your business profile, goals, coach style, language and reminders on the web.\n${site}/settings`,
    settingsButton: "⚙️ Business info & goals",
    openSettings: "⚙️ Open settings",
    goalsButton: "🎯 Edit goals",
    prevWrapped: "I wrapped up your previous session. Starting a new one.",
    noSession: "No session in progress. Send a message to start one.",
    unknown: "I don't know that command.",
    error: "Oops, something went wrong. Please send that again in a moment.",
    noActions: "No open actions right now. You'll set them together at the end of a session.",
    actionsIntro: "Here are the actions you chose this week. Tap to mark what you finished or dropped.",
    done: "✅ Done",
    drop: "Drop",
    doneMarked: "Marked as done 🎉",
    dropped: "Dropped",
    doneLabel: "✅ Done",
    droppedLabel: "Dropped",
    coachNow: (name: string) => `Your coach: ${name} (AI twin)\nWho do you want to be coached by, Sam or Jun from FounderCoach?`,
    coachSet: (name: string) => `${name}'s AI twin will coach you from now on.`,
    styleNow: (label: string) => `Current coach style: ${label}\nWhich coach would you like?`,
    styleSet: (label: string) => `Switched to the ${label} coach.`,
    styleToast: (label: string) => `Switched to ${label}`,
    langPick: "Which language should we use?",
    langSet: "Great, I'll coach you in English from now on.",
    linkFirst: "Please connect your account on the web first.",
    goal: (L: GoalLadder) => {
      const lines = ["🏁 Ultimate business goal"];
      if (L.ultimate) {
        const u = L.ultimate;
        lines.push(u.title);
        const nums = [u.current_value && `Now ${u.current_value}`, u.target_value && `Target ${u.target_value}`, u.deadline && `Due ${u.deadline}`].filter(Boolean);
        if (nums.length) lines.push(nums.join(" · "));
      } else lines.push("Not set yet. Set it on the web or together in coaching.");
      lines.push("", "🎯 This week's goal");
      if (L.thisWeek) {
        lines.push(`${L.thisWeek.title}${L.thisWeek.target_value ? ` (target ${L.thisWeek.target_value})` : ""}`, STATUS.en[L.thisWeek.status]);
      } else lines.push("Not set yet. Send a message to start on this week's goal.");
      if (L.unreviewed) lines.push("", `How did last week's goal "${L.unreviewed.title}" go? Reply and let me know.`);
      const past = L.history.filter((w) => w.week_start < L.currentWeek && w.status !== "active").slice(0, 4);
      if (past.length) lines.push("", "Recent weekly goals", ...past.map((w) => `${STATUS.en[w.status]} ${w.title}`));
      return lines.join("\n");
    },
    wrap: (p: WrapProposal & { changes?: string[] }, site: string) => {
      const lines = ["Session wrapped up ✍️"];
      if (p.summary) lines.push("", p.summary);
      if (p.week_goal_reviews.length)
        lines.push("", "Last week's goal", ...p.week_goal_reviews.map((r) => `${STATUS.en[r.status]}${r.result_value ? ` · ${r.result_value}` : ""}`));
      if (p.this_week_goal.title) lines.push("", "🎯 This week's goal", `${p.this_week_goal.title}${p.this_week_goal.target_value ? ` (target ${p.this_week_goal.target_value})` : ""}`);
      if (p.insights.length) lines.push("", "Today's insights", ...p.insights.map((i) => `• ${i}`));
      if (p.action_items.length) lines.push("", "This week's actions", ...p.action_items.map((a) => `• ${a.title}${a.due_date ? ` (by ${a.due_date})` : ""}`));
      else lines.push("", "No actions were set in this session.");
      if (p.changes?.length) lines.push("", "Your coaching summary was updated too", ...p.changes.map((c) => `• ${c}`));
      lines.push("", `See your goals and coaching summary on the web: ${site}`);
      return lines.join("\n");
    },
    weeklyKickoff: (name: string, L: GoalLadder) => {
      const lines = [`New week, ${name}. 📈`];
      if (L.unreviewed) lines.push("", `How did last week's goal "${L.unreviewed.title}" go?`);
      lines.push("", L.ultimate ? `What's one goal you'll hit this week on the way to "${L.ultimate.title}"?` : "What's one business goal you'll hit this week?");
      lines.push("Reply and we'll start coaching right away.");
      return lines.join("\n");
    },
    nudge: (name: string, action: string | null) =>
      action
        ? `Time for coaching, ${name}. 📈\n\nHow did "${action}" go? Reply anytime and we'll start a session.`
        : `Time for coaching, ${name}. 📈\n\nWhat's on your mind in the business lately? Reply and we'll start a session.`,
    defaultName: "there",
    commands: [
      { command: "goal", description: "See your ultimate and weekly goals" },
      { command: "new", description: "Start a new coaching session" },
      { command: "end", description: "Wrap up and save goal & actions" },
      { command: "actions", description: "See this week's actions" },
      { command: "coach", description: "Switch coach (Sam / Jun)" },
      { command: "style", description: "Change coach style" },
      { command: "language", description: "Change language (한국어/English)" },
      { command: "settings", description: "Business info & goals (web)" },
      { command: "help", description: "How it works" },
    ],
  },
};

export type TgText = (typeof TG)["ko"];
