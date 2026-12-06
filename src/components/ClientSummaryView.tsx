import type { ClientSummaryContent, Locale } from "@/lib/types";
import { formatTime, t } from "@/lib/i18n";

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

export function ClientSummaryView({ content, compact = false, locale }: { content: ClientSummaryContent; compact?: boolean; locale: Locale }) {
  const d = t(locale).summary;
  return (
    <div className="space-y-4">
      <p className="leading-relaxed">{content.overview}</p>
      <Para title={d.snapshot} text={content.business_snapshot} />
      <List title={d.goalsNow} items={content.goals_now} />
      <List title={d.challenges} items={content.key_challenges} />
      {!compact && <List title={d.progress} items={content.progress} />}
      {!compact && <List title={d.patterns} items={content.patterns} />}
      <Para title={d.nextFocus} text={content.next_focus} />
      {!compact && <Para title={d.relationship} text={content.relationship} />}
    </div>
  );
}

export function formatKst(iso: string, locale: Locale = "ko") {
  return formatTime(iso, locale);
}
