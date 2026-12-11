/**
 * 대표가 적은 매출 숫자("월 200만원", "1000억", "$2M ARR")를 읽어 목표까지의 격차를 계산해요.
 * 플랜 생성 모델이 산수를 틀리지 않도록 숫자 계산은 코드가 하고, 모델에는 결과만 줘요.
 * 읽지 못하면 null 을 돌려주고, 그때는 숫자를 지어내지 않아요.
 */

export type Period = "week" | "month" | "year";
export type Money = { amount: number; currency: "KRW" | "USD"; period: Period | null };

const KO_UNITS: [RegExp, number][] = [
  [/조/, 1e12],
  [/천억/, 1e11],
  [/백억/, 1e10],
  [/억/, 1e8],
  [/천만/, 1e7],
  [/백만/, 1e6],
  [/만/, 1e4],
  [/천/, 1e3],
];

function periodOf(s: string): Period | null {
  if (/(주간|매주|주당|\/\s*w(ee)?k|per week|weekly|a week)/i.test(s) || /^주\s|\s주\s/.test(` ${s} `)) return "week";
  if (/(월|매달|달에|\/\s*mo|per month|monthly|a month|mrr)/i.test(s)) return "month";
  if (/(연|년|매년|\/\s*y(ea)?r|per year|annual|yearly|a year|arr)/i.test(s)) return "year";
  return null;
}

/** "1000억", "월 200만 원", "2억 5천만", "$2M", "2M KRW", "10k USD/mo" 를 읽어요. */
export function parseMoney(raw: string | null | undefined): Money | null {
  if (!raw) return null;
  const s = raw.replace(/,/g, "").trim();
  if (!s) return null;
  const usd = /\$|usd|dollar|달러/i.test(s);
  const period = periodOf(s);

  // 한국어 단위: "2억 5천만", "1000억", "200만"
  const ko = [...s.matchAll(/(\d+(?:\.\d+)?)\s*(조|천억|백억|억|천만|백만|만|천)/g)];
  if (ko.length) {
    let total = 0;
    for (const m of ko) {
      const unit = KO_UNITS.find(([re]) => re.test(m[2]))?.[1] ?? 1;
      total += Number(m[1]) * unit;
    }
    return total > 0 ? { amount: total, currency: usd ? "USD" : "KRW", period } : null;
  }

  // 영어 단위: "2M", "10k", "1.5B", "2 million"
  const en = s.match(/(\d+(?:\.\d+)?)\s*(k|thousand|m|mm|million|b|bn|billion)\b/i);
  if (en) {
    const u = en[2].toLowerCase();
    const mult = u.startsWith("k") || u === "thousand" ? 1e3 : u.startsWith("b") ? 1e9 : 1e6;
    return { amount: Number(en[1]) * mult, currency: usd ? "USD" : /krw|원/i.test(s) ? "KRW" : usd ? "USD" : "KRW", period };
  }

  // 그냥 숫자: "2000000원", "$5000"
  const plain = s.match(/(\d+(?:\.\d+)?)/);
  if (plain && (usd || /원|krw/i.test(s))) {
    const n = Number(plain[1]);
    return n > 0 ? { amount: n, currency: usd ? "USD" : "KRW", period } : null;
  }
  return null;
}

const PER_YEAR: Record<Period, number> = { week: 52, month: 12, year: 1 };

/** "2029-12-31", "2030년", "2030-06", "3년 안에", "in 5 years" 를 개월 수로 바꿔요. */
export function monthsUntil(deadline: string | null | undefined, now = new Date()): number | null {
  if (!deadline) return null;
  const s = deadline.trim();
  const ym = s.match(/(20\d{2})(?:[-./년\s]+(\d{1,2}))?/);
  if (ym) {
    const y = Number(ym[1]);
    const m = ym[2] ? Number(ym[2]) : 12;
    const months = (y - now.getFullYear()) * 12 + (m - (now.getMonth() + 1));
    return months > 0 ? months : null;
  }
  const rel = s.match(/(\d+(?:\.\d+)?)\s*(년|years?|개월|months?)/i);
  if (rel) {
    const n = Number(rel[1]);
    const months = /년|year/i.test(rel[2]) ? n * 12 : n;
    return months > 0 ? Math.round(months) : null;
  }
  return null;
}

export type Gap = {
  current: Money;
  target: Money;
  /** 목표 기간이 적혀 있지 않아 연 매출로 가정했는지 */
  targetPeriodAssumed: boolean;
  /** 연 환산 목표 ÷ 연 환산 현재 */
  multiple: number;
  months: number | null;
  /** 기한 안에 닿으려면 필요한 월 평균 성장률(복리) */
  monthlyGrowth: number | null;
};

/** 현재 매출과 목표 매출이 둘 다 읽히고 통화가 같을 때만 격차를 계산해요. */
export function revenueGap(currentRaw: string | null | undefined, targetRaw: string | null | undefined, deadline?: string | null, now = new Date()): Gap | null {
  const current = parseMoney(currentRaw);
  const target = parseMoney(targetRaw);
  if (!current || !target || current.currency !== target.currency) return null;
  const cur = current.amount * PER_YEAR[current.period ?? "month"];
  const targetPeriodAssumed = target.period === null;
  const tgt = target.amount * PER_YEAR[target.period ?? "year"];
  if (cur <= 0 || tgt <= 0) return null;
  const multiple = tgt / cur;
  const months = monthsUntil(deadline, now);
  const monthlyGrowth = months && multiple > 1 ? Math.pow(multiple, 1 / months) - 1 : null;
  return { current, target, targetPeriodAssumed, multiple, months, monthlyGrowth };
}

function krw(n: number) {
  if (n >= 1e12) return `${+(n / 1e12).toFixed(1)}조 원`;
  if (n >= 1e8) return `${+(n / 1e8).toFixed(1)}억 원`;
  if (n >= 1e4) return `${Math.round(n / 1e4).toLocaleString("ko-KR")}만 원`;
  return `${Math.round(n).toLocaleString("ko-KR")}원`;
}
function usd(n: number) {
  if (n >= 1e9) return `$${+(n / 1e9).toFixed(1)}B`;
  if (n >= 1e6) return `$${+(n / 1e6).toFixed(1)}M`;
  if (n >= 1e3) return `$${+(n / 1e3).toFixed(1)}K`;
  return `$${Math.round(n)}`;
}

/** 모델에 줄 격차 설명 (코드가 계산한 값). */
export function gapLines(g: Gap | null): string[] {
  if (!g) return [];
  const f = g.current.currency === "USD" ? usd : krw;
  const curY = g.current.amount * PER_YEAR[g.current.period ?? "month"];
  const tgtY = g.target.amount * PER_YEAR[g.target.period ?? "year"];
  const mult = g.multiple >= 10 ? Math.round(g.multiple).toLocaleString("en-US") : g.multiple.toFixed(1);
  const lines = [
    `현재 연 환산 매출: 약 ${f(curY)}`,
    `목표 연 환산 매출: 약 ${f(tgtY)}${g.targetPeriodAssumed ? " (목표에 기간이 없어 연 매출로 가정)" : ""}`,
    `목표는 현재의 약 ${mult}배`,
  ];
  if (g.months && g.monthlyGrowth !== null) {
    lines.push(`기한까지 약 ${g.months}개월. 닿으려면 매달 평균 약 ${(g.monthlyGrowth * 100).toFixed(1)}%씩 복리로 성장해야 함`);
  }
  return lines;
}
