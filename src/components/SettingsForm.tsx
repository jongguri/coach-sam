"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { updateProfile } from "@/app/actions";
import { BUSINESS_STAGES } from "@/lib/coach/business";
import { StylePicker } from "./StylePicker";
import type { CoachStyle, Profile } from "@/lib/types";

function Save() {
  const { pending } = useFormStatus();
  return (
    <button className="btn-primary w-full" disabled={pending}>
      {pending ? "저장 중..." : "저장"}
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

export function SettingsForm({ profile, style, children }: { profile: Profile | null; style: CoachStyle; children?: React.ReactNode }) {
  const [s, setS] = useState(style);
  const v = (k: keyof Profile) => (profile?.[k] as string | null | undefined) ?? "";
  return (
    <form action={updateProfile} className="space-y-5">
      <section className="card space-y-3">
        <h2 className="text-lg font-bold">내 사업</h2>
        <p className="text-sm text-sub">코치가 대표님 사업을 알고 시작할수록 대화가 빨라져요. 아는 만큼만 적어도 괜찮아요.</p>
        <Field label="코치가 부를 이름">
          <input name="display_name" defaultValue={v("display_name")} className="input" placeholder="이름 또는 별명" />
        </Field>
        <Field label="회사·브랜드 이름">
          <input name="business_name" defaultValue={v("business_name")} className="input" placeholder="예: 샘커피" />
        </Field>
        <Field label="어떤 사업인가요?">
          <input name="industry" defaultValue={v("industry")} className="input" placeholder="예: 동네 스페셜티 카페 2곳, B2B SaaS, 온라인 쇼핑몰" />
        </Field>
        <Field label="사업 단계">
          <select name="business_stage" defaultValue={v("business_stage")} className="input">
            <option value="">선택해 주세요</option>
            {BUSINESS_STAGES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </Field>
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="현재 월 매출">
            <input name="monthly_revenue" defaultValue={v("monthly_revenue")} className="input" placeholder="예: 3천만원" />
          </Field>
          <Field label="마진·수익성">
            <input name="margin" defaultValue={v("margin")} className="input" placeholder="예: 영업이익률 10%" />
          </Field>
          <Field label="팀 규모">
            <input name="team_size" defaultValue={v("team_size")} className="input" placeholder="예: 대표 포함 5명" />
          </Field>
        </div>
        <Field label="지금 가장 큰 고민">
          <textarea
            name="biggest_challenge"
            defaultValue={v("biggest_challenge")}
            className="input min-h-24"
            placeholder="예: 신규 고객은 느는데 남는 돈이 없어요. 제가 모든 일을 직접 하고 있어요."
          />
        </Field>
        <Field label="코치가 알아두면 좋은 것 (선택)">
          <textarea
            name="about_me"
            defaultValue={v("about_me")}
            className="input min-h-24"
            placeholder="사업을 하는 이유, 중요하게 여기는 원칙, 대표로서의 강점과 약점 등"
          />
        </Field>
      </section>

      <section className="card space-y-3">
        <h2 className="text-lg font-bold">메신저 코칭</h2>
        <p className="text-sm text-sub">코칭은 텔레그램에서 편하게 하고, 사업 정보와 목표는 여기서 관리해요.</p>
        {children}
        <label className="flex items-center gap-2 text-sm text-sub">
          <input type="checkbox" name="weekly_reminder" defaultChecked={profile?.weekly_reminder ?? true} />
          일주일 넘게 세션이 없으면 텔레그램으로 알려주기
        </label>
      </section>

      <section className="card space-y-3">
        <h2 className="text-lg font-bold">기본 코치 스타일</h2>
        <p className="text-sm text-sub">세션을 시작할 때, 그리고 세션 중에도 언제든 바꿀 수 있어요.</p>
        <StylePicker value={s} onChange={setS} />
      </section>
      {/* 저장 버튼은 화면 아래에 항상 떠 있어서, 어디까지 스크롤해도 바로 누를 수 있어요. */}
      <div className="sticky bottom-0 z-10 -mx-5 border-t border-line bg-white/95 px-5 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur">
        <Save />
      </div>
    </form>
  );
}
