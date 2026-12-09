"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { updateProfile } from "@/app/actions";
import { StylePicker } from "./StylePicker";
import type { CoachStyle, Locale, Profile } from "@/lib/types";
import { DICT, LOCALES, t } from "@/lib/i18n";

function Save({ locale }: { locale: Locale }) {
  const { pending } = useFormStatus();
  const d = t(locale).common;
  return (
    <button className="btn-primary w-full" disabled={pending}>
      {pending ? d.saving : d.save}
    </button>
  );
}

function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-sub">{label}</label>
      {children}
      {hint && <p className="mt-1 text-xs text-mute">{hint}</p>}
    </div>
  );
}

export function SettingsForm({
  profile,
  style,
  locale,
  children,
}: {
  profile: Profile | null;
  style: CoachStyle;
  locale: Locale;
  children?: React.ReactNode;
}) {
  const [s, setS] = useState(style);
  const d = t(locale).settings;
  const stagesKo = DICT.ko.stages;
  const v = (k: keyof Profile) => (profile?.[k] as string | null | undefined) ?? "";
  return (
    <form action={updateProfile} className="space-y-5">
      <section className="card space-y-3">
        <h2 className="text-lg font-bold">{d.bizTitle}</h2>
        <p className="text-sm text-sub">{d.bizLead}</p>
        <Field label={d.name}>
          <input name="display_name" defaultValue={v("display_name")} className="input" placeholder={d.namePh} />
        </Field>
        <Field label={d.bizName}>
          <input name="business_name" defaultValue={v("business_name")} className="input" placeholder={d.bizNamePh} />
        </Field>
        <Field label={d.industry}>
          <input name="industry" defaultValue={v("industry")} className="input" placeholder={d.industryPh} />
        </Field>
        <Field label={d.stage}>
          <select name="business_stage" defaultValue={v("business_stage")} className="input">
            <option value="">{d.choose}</option>
            {/* 저장 값은 한국어 단계명으로 통일하고, 화면에는 언어에 맞게 보여줘요 */}
            {stagesKo.map((st, i) => (
              <option key={st} value={st}>
                {t(locale).stages[i]}
              </option>
            ))}
          </select>
        </Field>
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label={d.revenue}>
            <input name="monthly_revenue" defaultValue={v("monthly_revenue")} className="input" placeholder={d.revenuePh} />
          </Field>
          <Field label={d.margin}>
            <input name="margin" defaultValue={v("margin")} className="input" placeholder={d.marginPh} />
          </Field>
          <Field label={d.team}>
            <input name="team_size" defaultValue={v("team_size")} className="input" placeholder={d.teamPh} />
          </Field>
        </div>
        <Field label={d.challenge}>
          <textarea
            name="biggest_challenge"
            defaultValue={v("biggest_challenge")}
            className="input min-h-24"
            placeholder={d.challengePh}
          />
        </Field>
        <Field label={d.about}>
          <textarea
            name="about_me"
            defaultValue={v("about_me")}
            className="input min-h-24"
            placeholder={d.aboutPh}
          />
        </Field>
      </section>

      <section className="card space-y-3">
        <h2 className="text-lg font-bold">{d.langTitle}</h2>
        <p className="text-sm text-sub">{d.langLead}</p>
        <div className="flex gap-2">
          {LOCALES.map((l) => (
            <label key={l} className="flex cursor-pointer items-center gap-2 rounded-2xl border border-line px-4 py-2.5 has-[:checked]:border-brand has-[:checked]:bg-brand-soft">
              <input type="radio" name="locale" value={l} defaultChecked={l === locale} />
              {DICT[l].langName}
            </label>
          ))}
        </div>
      </section>

      <section className="card space-y-3">
        <h2 className="text-lg font-bold">{d.msgTitle}</h2>
        <p className="text-sm text-sub">{d.msgLead}</p>
        {children}
        <label className="flex items-center gap-2 text-sm text-sub">
          <input type="checkbox" name="weekly_reminder" defaultChecked={profile?.weekly_reminder ?? true} />
          {d.reminder}
        </label>
      </section>

      <section className="card space-y-3">
        <h2 className="text-lg font-bold">{d.styleTitle}</h2>
        <p className="text-sm text-sub">{d.styleLead}</p>
        <StylePicker value={s} onChange={setS} locale={locale} />
      </section>
      {/* 저장 버튼은 화면 아래에 항상 떠 있어서, 어디까지 스크롤해도 바로 누를 수 있어요. */}
      <div className="sticky bottom-0 z-10 -mx-5 border-t border-line bg-paper/95 px-5 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur">
        <Save locale={locale} />
      </div>
    </form>
  );
}
