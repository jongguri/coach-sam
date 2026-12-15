import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Loading } from "@/components/Loading";
import { Header } from "@/components/Header";
import { VoiceCall } from "@/components/VoiceCall";
import { getUser } from "@/lib/supabase/server";
import { requestLocale } from "@/lib/locale";
import { t } from "@/lib/i18n";
import { voiceConfigured } from "@/lib/voice/config";
import { coachVoice, findCoach } from "@/lib/coaches";
import { to } from "@/lib/i18n-onboard";
import { latestSubscription } from "@/lib/billing/subscription";
import { isPaidStatus, TRIAL_SECONDS } from "@/lib/billing/plans";
import { paypalClientId, paypalConfigured, planId, sdkScriptUrl } from "@/lib/billing/paypal";
import { isOwner } from "@/lib/owner";
import type { Profile } from "@/lib/types";

type SP = Promise<{ trial?: string }>;

export default function CallPage({ searchParams }: { searchParams: SP }) {
  return (
    <Suspense fallback={<Loading />}>
      <Call searchParams={searchParams} />
    </Suspense>
  );
}

async function Call({ searchParams }: { searchParams: SP }) {
  const { supabase, user } = await getUser();
  if (!user) redirect("/login");
  const [{ trial: preview }, { data }, sub] = await Promise.all([
    searchParams,
    supabase.from("profiles").select("locale, coach_id").eq("id", user.id).maybeSingle(),
    latestSubscription(supabase, user.id),
  ]);
  const profile = data as Pick<Profile, "locale" | "coach_id"> | null;
  const locale = await requestLocale(profile?.locale);
  const d = t(locale).call;
  const coach = findCoach(profile?.coach_id);
  // 구독 전이면 2분 체험. 운영자는 ?trial=1 로 체험 화면을 미리 볼 수 있어요.
  const trial = !isPaidStatus(sub?.status) || (preview === "1" && (await isOwner(user)));
  const payReady = trial && paypalConfigured() && Boolean(await planId().catch(() => null));
  const name = coach?.name[locale];

  return (
    <>
      <Header locale={locale} />
      <main className="mx-auto w-full max-w-3xl space-y-5 px-5 py-8">
        <section>
          <h1 className="flex items-center gap-2 text-2xl font-bold">
            {name ? (locale === "en" ? `Call with ${name}` : `${name} 코치와 음성 코칭`) : d.title}
            <span className="rounded-full bg-soft px-2 py-0.5 text-xs font-semibold text-sub">{d.beta}</span>
          </h1>
          <p className="mt-1 text-sub">{d.lead}</p>
        </section>
        {voiceConfigured() && !coachVoice(coach, locale) ? (
          <p className="card text-sub">{to(locale).coach.voiceSoon(name ?? "")}</p>
        ) : voiceConfigured() ? (
          <VoiceCall
            locale={locale}
            coach={coach ? { name: name!, photo: coach.photo } : null}
            trialSeconds={trial ? TRIAL_SECONDS : null}
            paypal={payReady ? { clientId: paypalClientId(), sdkUrl: sdkScriptUrl() } : null}
          />
        ) : (
          <p className="card text-sub">{d.notConfigured}</p>
        )}
      </main>
    </>
  );
}
