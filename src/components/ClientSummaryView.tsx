import type { ClientSummaryContent } from "@/lib/types";

function List({ title, items }: { title: string; items: string[] }) {
  if (!items.length) return null;
  return (
    <div>
      <h3 className="text-sm font-semibold text-mute">{title}</h3>
      <ul className="mt-1 space-y-1">
        {items.map((t, i) => (
          <li key={i} className="flex gap-2">
            <span className="text-mute">•</span>
            <span>{t}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Para({ title, text }: { title: string; text: string }) {
  if (!text) return null;
  return (
    <div>
      <h3 className="text-sm font-semibold text-mute">{title}</h3>
      <p className="mt-1 leading-relaxed">{text}</p>
    </div>
  );
}

export function ClientSummaryView({ content, compact = false }: { content: ClientSummaryContent; compact?: boolean }) {
  return (
    <div className="space-y-4">
      <p className="leading-relaxed">{content.overview}</p>
      <Para title="사업 현황" text={content.business_snapshot} />
      <List title="지금의 목표" items={content.goals_now} />
      <List title="핵심 문제" items={content.key_challenges} />
      {!compact && <List title="진전" items={content.progress} />}
      {!compact && <List title="반복 패턴" items={content.patterns} />}
      <Para title="다음 세션 초점" text={content.next_focus} />
      {!compact && <Para title="코칭 관계" text={content.relationship} />}
    </div>
  );
}

export function formatKst(iso: string) {
  return new Date(iso).toLocaleString("ko-KR", {
    timeZone: "Asia/Seoul",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}
