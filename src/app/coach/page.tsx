import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Loading } from "@/components/Loading";
import { Header } from "@/components/Header";
import { CoachCard } from "@/components/CoachCard";
import { getUser } from "@/lib/supabase/server";
import { requestLocale } from "@/lib/locale";
import { CHANNEL_URL, COACHES, coachVoice, findCoach, isCoachId } from "@/lib/coaches";
import { isPlan } from "@/lib/plans";
import { methodName } from "@/lib/methods";
import { to } from "@/lib/i18n-onboard";
import { voiceConfigured } from "@/lib/voice/config";
import type { Locale, Profile } from "@/lib/types";
import { chooseCoach } from "./actions";

type SP = Promise<{ pick?: string }>;

export default function CoachPage({ searchParams }: { searchParams: SP }) {
  return (
    <Suspense fallback={<Loading />}>
      <CoachScreen searchParams={searchParams} />
    </Suspense>
  );
}

async function CoachScreen({ searchParams }: { searchParams: SP }) {
  const { supabase, user } = await getUser();
  if (!user) redirect("/login");
  const [{ pick }, { data }] = await Promise.all([searchParams, supabase.from("profiles").select("*").eq("id", user.id).maybeSingle()]);
  const profile = data as Profile | null;
  const locale = await requestLocale(profile?.locale);
  const chosen = isCoachId(profile?.coach_id) ? profile.coach_id : null;

  // 아직 코치를 고르지 않았거나 바꾸려는 경우: Sam 과 Jun 중 한 명을 골라요.
  if (!chosen || pick === "1") return <CoachPicker locale={locale} current={chosen} />;

  const plan = isPlan(profile?.plan) ? profile.plan : null;
  const o = to(locale);
  const d = o.coach;
  const coach = findCoach(chosen)!;
  const name = coach.name[locale];
  const canCall = voiceConfigured() && Boolean(coachVoice(coach, locale));

  return (
    <>
      <Header locale={locale} />
      <main className="mx-auto w-full max-w-3xl space-y-6 px-5 py-10">
        <section>
          <p className="text-xs tracking-[0.18em] text-brand uppercase">{d.kicker}</p>
          <h1 className="font-display mt-3 text-[1.9rem] leading-tight font-bold sm:text-[2.4rem]">{d.title(name)}</h1>
        </section>

        <section className="card space-y-4">
          <CoachCard coach={coach} locale={locale} />
          <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
            <Link href="/coach?pick=1" className="text-sub underline-offset-4 hover:text-ink hover:underline">
              {d.change}
            </Link>
            {CHANNEL_URL && (
              <a href={CHANNEL_URL} target="_blank" rel="noreferrer" className="text-sub underline-offset-4 hover:text-ink hover:underline">
                {d.channel}
              </a>
            )}
          </div>
        </section>

        {plan ? (
          <section className="card space-y-2">
            <p className="text-xs tracking-[0.16em] text-brand uppercase">
              {d.plan} · {methodName(plan.method, locale)}
            </p>
            <h2 className="font-display text-xl leading-snug font-bold">{plan.question}</h2>
            <p className="text-sm text-sub">
              <span className="mr-1 font-semibold text-ink">{plan.title}</span>
              {plan.why}
            </p>
            <p className="pt-1 text-sm">
              <span className="mr-1 font-semibold">{o.plan.firstWeek}</span>
              {plan.firstMove}
            </p>
            <Link href="/plan" className="inline-block pt-2 text-sm text-sub underline-offset-4 hover:text-ink hover:underline">
              {d.changePlan}
            </Link>
          </section>
        ) : null}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          {canCall && (
            <Link href="/call" className="btn-primary text-center">
              {d.call}
            </Link>
          )}
          <Link href="/" className="btn-ghost text-center">
            {d.later}
          </Link>
        </div>
        {canCall && <p className="text-sm text-sub">{d.callNote}</p>}
        {voiceConfigured() && !canCall && <p className="text-sm text-sub">{d.voiceSoon(name)}</p>}
      </main>
    </>
  );
}

function CoachPicker({ locale, current }: { locale: Locale; current: string | null }) {
  const d = to(locale).coach;
  return (
    <>
      <Header locale={locale} />
      <main className="mx-auto w-full max-w-4xl space-y-8 px-5 py-10">
        <section className="max-w-2xl">
          <p className="text-xs tracking-[0.18em] text-brand uppercase">{d.pickKicker}</p>
          <h1 className="font-display mt-3 text-[1.9rem] leading-tight font-bold sm:text-[2.4rem]">{d.pickTitle}</h1>
          <p className="mt-3 text-sub">{d.pickLead}</p>
        </section>

        <div className="grid gap-5 sm:grid-cols-2">
          {COACHES.map((c) => {
            const name = c.name[locale];
            const isCurrent = c.id === current;
            return (
              <form key={c.id} action={chooseCoach} className={`card flex flex-col gap-4 ${isCurrent ? "ring-2 ring-brass" : ""}`}>
                <input type="hidden" name="coach" value={c.id} />
                <Image
                  src={c.photo}
                  alt={name}
                  width={640}
                  height={640}
                  priority
                  className="aspect-square w-full rounded-2xl object-cover"
                />
                <div className="space-y-2">
                  <p className="font-display text-2xl font-bold">
                    {name}
                    <span className="ml-2 inline-block rounded-full border border-brass px-2 py-0.5 align-middle text-xs font-semibold text-brand">
                      {d.twin}
                    </span>
                    {isCurrent && <span className="ml-2 align-middle text-xs font-semibold text-sub">{d.picked}</span>}
                  </p>
                  <ul className="space-y-1 text-sm text-sub">
                    {c.career[locale].map((line, i) => (
                      <li key={i} className="flex gap-2">
                        <span aria-hidden className="mt-2 h-px w-3 shrink-0 bg-brass" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <button type="submit" className="btn-primary mt-auto text-center">
                  {d.pickButton(name)}
                </button>
                <p className="text-xs text-mute">{d.twinNote(name)}</p>
              </form>
            );
          })}
        </div>
      </main>
    </>
  );
}
