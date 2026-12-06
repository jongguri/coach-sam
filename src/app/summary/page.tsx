import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Header } from "@/components/Header";
import { Loading } from "@/components/Loading";
import { ClientSummaryView, formatKst } from "@/components/ClientSummaryView";
import { saveClientSummary } from "@/app/actions";
import { getUser } from "@/lib/supabase/server";
import type { ClientSummary } from "@/lib/types";

type Props = { searchParams: Promise<{ edit?: string; saved?: string }> };

export default function SummaryPage(props: Props) {
  return (
    <>
      <Header />
      <Suspense fallback={<Loading />}>
        <SummaryView {...props} />
      </Suspense>
    </>
  );
}

async function SummaryView({ searchParams }: Props) {
  const { edit, saved } = await searchParams;
  const { supabase, user } = await getUser();
  if (!user) redirect("/login");
  const { data } = await supabase
    .from("client_summaries")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(30);
  const versions = (data ?? []) as ClientSummary[];
  const current = versions[0];

  return (
    <main className="mx-auto w-full max-w-3xl space-y-5 px-5 py-8">
      <section className="card space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold">코칭 요약</h1>
            <p className="mt-1 text-sm text-sub">Coach Sam이 세션이 끝날 때마다 대표님과 사업, 코칭의 흐름을 자동으로 업데이트해요.</p>
          </div>
          {current && !edit && (
            <Link href="/summary?edit=1" className="shrink-0 text-sm font-medium text-brand">
              직접 고치기
            </Link>
          )}
        </div>
        {saved && <p className="rounded-2xl bg-soft px-4 py-2 text-sm text-sub">저장했어요. 다음 세션부터 코치가 이 내용을 기억해요.</p>}
        {!current ? (
          <p className="text-sub">첫 코칭 세션이 끝나면 여기에 코칭 요약이 만들어져요. 텔레그램에서 코칭을 시작해 보세요.</p>
        ) : edit ? (
          <EditForm summary={current} />
        ) : (
          <>
            <p className="text-xs text-mute">
              {formatKst(current.created_at)} · {current.source === "auto" ? "Coach Sam이 자동 업데이트" : "대표님이 직접 수정"}
            </p>
            <ClientSummaryView content={current.content} />
          </>
        )}
      </section>

      {versions.length > 0 && (
        <section className="card">
          <h2 className="text-lg font-bold">변경 이력</h2>
          <p className="mb-3 text-sm text-mute">목표와 문제가 세션을 거치며 어떻게 바뀌어 왔는지예요.</p>
          <ol className="space-y-4">
            {versions.map((v) => (
              <li key={v.id} className="border-l-2 border-line pl-4">
                <p className="text-sm text-mute">
                  {formatKst(v.created_at)} · {v.source === "auto" ? "자동" : "직접 수정"}
                  {v.session_id && (
                    <>
                      {" · "}
                      <Link href={`/session/${v.session_id}`} className="text-brand">
                        세션 보기
                      </Link>
                    </>
                  )}
                </p>
                {v.changes.length > 0 ? (
                  <ul className="mt-1 space-y-0.5 text-sm">
                    {v.changes.map((c, i) => (
                      <li key={i}>• {c}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-1 text-sm text-sub">큰 변화 없음</p>
                )}
                <details className="mt-1">
                  <summary className="cursor-pointer text-xs text-mute">이 시점의 요약 보기</summary>
                  <div className="mt-2 text-sm">
                    <ClientSummaryView content={v.content} />
                  </div>
                </details>
              </li>
            ))}
          </ol>
        </section>
      )}
    </main>
  );
}

function EditForm({ summary }: { summary: ClientSummary }) {
  const c = summary.content;
  const field = (name: string, label: string, value: string, rows = 3, hint?: string) => (
    <div>
      <label className="mb-1 block text-sm font-medium text-sub">{label}</label>
      <textarea name={name} defaultValue={value} rows={rows} className="input" />
      {hint && <p className="mt-1 text-xs text-mute">{hint}</p>}
    </div>
  );
  const many = "한 줄에 하나씩 적어주세요.";
  return (
    <form action={saveClientSummary} className="space-y-3">
      {field("overview", "개요", c.overview)}
      {field("business_snapshot", "사업 현황", c.business_snapshot)}
      {field("goals_now", "지금의 목표", c.goals_now.join("\n"), 3, many)}
      {field("key_challenges", "핵심 문제", c.key_challenges.join("\n"), 3, many)}
      {field("progress", "진전", c.progress.join("\n"), 4, many)}
      {field("patterns", "반복 패턴", c.patterns.join("\n"), 3, many)}
      {field("next_focus", "다음 세션 초점", c.next_focus, 2)}
      {field("relationship", "코칭 관계", c.relationship, 2)}
      <div className="sticky bottom-0 -mx-6 flex gap-2 border-t border-line bg-white/95 px-6 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur">
        <button className="btn-primary flex-1">저장</button>
        <Link href="/summary" className="btn-ghost">
          취소
        </Link>
      </div>
    </form>
  );
}
