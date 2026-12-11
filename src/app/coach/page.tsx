import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Loading } from "@/components/Loading";
import { Header } from "@/components/Header";
import { CoachCard } from "@/components/CoachCard";
import { getUser } from "@/lib/supabase/server";
import { requestLocale } from "@/lib/locale";
import { findCoach } from "@/lib/coaches";
import { isPlan } from "@/lib/plans";
import { methodName } from "@/lib/methods";
import { to } from "@/lib/i18n-onboard";
import { voiceConfigured } from "@/lib/voice/config";
import type { Profile } from "@/lib/types";

export default function CoachPage() {
  return (
    <Suspense fallback={<Loading />}>
      <CoachScreen />
    </Suspense>
  );
}

async function CoachScreen() {
  const { supabase, user } = await getUser();
  if (!user) redirect("/login");
  const { data } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
  const profile = data as Profile | null;
  const plan = isPlan(profile?.plan) ? profile.plan : null;
  if (!plan) redirect("/plan");
  const locale = await requestLocale(profile?.locale);
  const o = to(locale);
  const d = o.coach;
  const coach = findCoach(profile?.coach_id);
  const name = coach?.name[locale] ?? d.defaultName;

  return (
    <>
      <Header locale={locale} />
      <main className="mx-auto w-full max-w-3xl space-y-6 px-5 py-10">
        <section>
          <p className="text-xs tracking-[0.18em] text-brand uppercase">{d.kicker}</p>
          <h1 className="font-display mt-3 text-[1.9rem] leading-tight font-bold sm:text-[2.4rem]">{d.title(name)}</h1>
        </section>

        <section className="card">{coach ? <CoachCard coach={coach} locale={locale} /> : <p className="text-sub">{d.none}</p>}</section>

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

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          {voiceConfigured() && (
            <Link href="/call" className="btn-primary text-center">
              {d.call}
            </Link>
          )}
          <Link href="/" className="btn-ghost text-center">
            {d.later}
          </Link>
        </div>
        {voiceConfigured() && <p className="text-sm text-sub">{d.callNote}</p>}
      </main>
    </>
  );
}
