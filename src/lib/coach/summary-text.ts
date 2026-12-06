import type { ClientSummaryContent } from "@/lib/types";

export function summaryText(c: ClientSummaryContent) {
  const list = (title: string, items: string[]) => (items.length ? `${title}\n${items.map((i) => `- ${i}`).join("\n")}` : "");
  return [
    `개요: ${c.overview}`,
    `사업 현황: ${c.business_snapshot}`,
    list("지금의 목표", c.goals_now),
    list("핵심 문제", c.key_challenges),
    list("진전", c.progress),
    list("반복 패턴", c.patterns),
    `다음 초점: ${c.next_focus}`,
    `코칭 관계: ${c.relationship}`,
  ]
    .filter(Boolean)
    .join("\n");
}
