/** 주간 목표의 기준: 한국 시간 월요일에 시작하는 한 주 */

const KST_MS = 9 * 60 * 60 * 1000;

/** 그 날짜가 속한 주의 월요일 (YYYY-MM-DD, 한국 시간 기준) */
export function weekStart(d: Date = new Date()) {
  const kst = new Date(d.getTime() + KST_MS);
  const dow = (kst.getUTCDay() + 6) % 7; // 월=0 … 일=6
  kst.setUTCDate(kst.getUTCDate() - dow);
  return kst.toISOString().slice(0, 10);
}

export function previousWeekStart(d: Date = new Date()) {
  return weekStart(new Date(d.getTime() - 7 * 24 * 60 * 60 * 1000));
}

/** 한국 시간 요일 (월=0 … 일=6) */
export function kstWeekday(d: Date = new Date()) {
  return (new Date(d.getTime() + KST_MS).getUTCDay() + 6) % 7;
}

export function weekLabel(start: string, locale: "ko" | "en") {
  const [y, m, day] = start.split("-").map(Number);
  const s = new Date(Date.UTC(y, m - 1, day));
  const e = new Date(s.getTime() + 6 * 24 * 60 * 60 * 1000);
  const f = (x: Date) =>
    locale === "ko" ? `${x.getUTCMonth() + 1}/${x.getUTCDate()}` : x.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
  return `${f(s)} – ${f(e)}`;
}
