import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Header } from "@/components/Header";
import { Loading } from "@/components/Loading";
import { getUser } from "@/lib/supabase/server";
import { getAdmin } from "@/lib/supabase/admin";
import { isOwner } from "@/lib/owner";
import { formatKst } from "@/components/ClientSummaryView";
import { SCENARIOS, EVAL_API_ENABLED, type ScenarioResult } from "@/lib/coach/eval";
import { catchUpMyMemory, startEval } from "./actions";
import { SubmitButton } from "./SubmitButton";

export const maxDuration = 300;

type Report = { k: number; model: string; scenarios: number; passedAllK: number; results: ScenarioResult[]; ranAt: string };

export default function EvalPage() {
  return (
    <Suspense fallback={<Loading />}>
      <EvalBody />
    </Suspense>
  );
}

async function EvalBody() {
  const { user } = await getUser();
  if (!user) redirect("/login");
  if (!(await isOwner(user))) redirect("/");

  const { data } = await getAdmin().from("bot_state").select("value").eq("key", "eval_last").maybeSingle();
  const report = data ? (JSON.parse(data.value) as Report) : null;

  return (
    <>
    <Header locale="ko" />
    <main className="mx-auto w-full max-w-3xl space-y-5 px-5 py-8">
      <section className="card space-y-3">
        <h1 className="text-xl font-bold">코칭 품질 반복 평가 (pass^k)</h1>
        <p className="text-sm text-sub">
          핵심 시나리오 {SCENARIOS.length}개를 각각 k번 돌려, k번 모두 통과해야 통과로 칩니다. 가짜 사업 데이터만 쓰고, 실제 코칭과 같은 설정으로
          모델을 불러요. 한 번 실행에 1~3분, API 호출 약 {SCENARIOS.length * 2 * 3}회(k=3 기준)가 들어요.
        </p>
        {!EVAL_API_ENABLED && (
          <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
            API 크레딧 보호를 위해 꺼져 있어요. 평소 평가는 Claude가 작업 세션 안에서 직접 해요. 꼭 필요할 때만 허락 후 EVAL_API_ENABLED=1 로 켜요.
          </p>
        )}
        <form action={startEval} className="flex items-center gap-3">
          <label className="text-sm text-sub">
            k
            <select name="k" defaultValue="3" className="ml-2 rounded-lg border border-line px-2 py-1">
              {[1, 2, 3, 5].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
          {EVAL_API_ENABLED && <SubmitButton />}
        </form>
      </section>

      <section className="card space-y-2">
        <h2 className="text-lg font-bold">코칭 요약 다시 반영</h2>
        <p className="text-sm text-sub">세션은 끝났는데 코칭 요약에 반영되지 않은 내 세션이 있으면 지금 반영해요. (매일 오전 10시에도 자동으로 다시 시도해요.)</p>
        <form action={catchUpMyMemory}>
          <button className="btn-ghost">지금 반영하기</button>
        </form>
      </section>

      {report ? (
        <section className="card space-y-4">
          <div>
            <h2 className="text-lg font-bold">
              결과: {report.passedAllK}/{report.scenarios} 시나리오가 {report.k}번 모두 통과
            </h2>
            <p className="text-sm text-mute">
              {formatKst(report.ranAt)} · {report.model}
            </p>
          </div>
          <ul className="space-y-3">
            {report.results.map((r) => (
              <li key={r.id} className="rounded-2xl bg-soft p-4">
                <p className="font-semibold">
                  {r.passAll ? "✅" : "❌"} {r.title}{" "}
                  <span className="text-sm font-normal text-mute">
                    ({r.passCount}/{report.k})
                  </span>
                </p>
                <details className="mt-2">
                  <summary className="cursor-pointer text-sm text-sub">응답과 채점 보기</summary>
                  <ol className="mt-2 space-y-3 text-sm">
                    {r.runs.map((run, i) => (
                      <li key={i} className="rounded-xl bg-white p-3">
                        <p className="whitespace-pre-wrap">{run.reply || "(응답 없음)"}</p>
                        <p className={`mt-2 ${run.pass ? "text-brand" : "text-red-600"}`}>
                          {run.pass ? "통과" : "불합격"}: {run.reason}
                        </p>
                      </li>
                    ))}
                  </ol>
                </details>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <p className="text-sm text-mute">아직 실행한 결과가 없어요.</p>
      )}
    </main>
    </>
  );
}
