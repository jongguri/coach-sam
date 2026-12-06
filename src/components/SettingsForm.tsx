"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { updateProfile } from "@/app/actions";
import { StylePicker } from "./StylePicker";
import type { CoachStyle } from "@/lib/types";

function Save() {
  const { pending } = useFormStatus();
  return (
    <button className="btn-primary w-full" disabled={pending}>
      {pending ? "저장 중..." : "저장"}
    </button>
  );
}

export function SettingsForm({ displayName, aboutMe, style }: { displayName: string; aboutMe: string; style: CoachStyle }) {
  const [s, setS] = useState(style);
  return (
    <form action={updateProfile} className="space-y-5">
      <section className="card space-y-3">
        <h2 className="text-lg font-bold">기본 코치 스타일</h2>
        <p className="text-sm text-sub">세션을 시작할 때, 그리고 세션 중에도 언제든 바꿀 수 있어요.</p>
        <StylePicker value={s} onChange={setS} />
      </section>
      <section className="card space-y-3">
        <h2 className="text-lg font-bold">나에 대해</h2>
        <div>
          <label className="mb-2 block text-sm font-medium text-sub">호칭</label>
          <input name="display_name" defaultValue={displayName} className="input" placeholder="이름 또는 별명" />
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium text-sub">코치가 알아두면 좋은 것</label>
          <textarea
            name="about_me"
            defaultValue={aboutMe}
            className="input min-h-32"
            placeholder="하는 일, 요즘 관심사, 중요하게 여기는 가치, 코칭에서 기대하는 것 등을 자유롭게 적어주세요."
          />
        </div>
      </section>
      <section className="card">
        <h2 className="text-lg font-bold">외부 서비스 연결</h2>
        <p className="mt-1 text-sm text-sub">
          Notion, Google Drive, 메신저, 캘린더를 연결해 코치가 나를 더 잘 이해하도록 하는 기능은 다음 단계에서 추가돼요. 어떤
          범위까지 보여줄지는 직접 고를 수 있게 만들 예정이에요.
        </p>
      </section>
      <Save />
    </form>
  );
}
