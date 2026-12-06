import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Loading } from "@/components/Loading";
import { getUser } from "@/lib/supabase/server";
import { Header } from "@/components/Header";
import { SettingsForm } from "@/components/SettingsForm";
import { TelegramConnect } from "@/components/TelegramConnect";
import { isCoachStyle } from "@/lib/coach/styles";
import { requestLocale } from "@/lib/locale";
import { telegramConfigured } from "@/lib/telegram/api";
import type { Profile } from "@/lib/types";

export default function SettingsPage() {
  return (
    <Suspense fallback={<Loading />}>
      <Settings />
    </Suspense>
  );
}

async function Settings() {
  const { supabase, user } = await getUser();
  if (!user) redirect("/login");
  const { data } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
  const profile = data as Profile | null;
  const locale = await requestLocale(profile?.locale);
  return (
    <>
      <Header locale={locale} />
      <main className="mx-auto w-full max-w-3xl px-5 py-8">
        <SettingsForm
          profile={profile}
          style={profile && isCoachStyle(profile.coach_style) ? profile.coach_style : "balanced"}
          locale={locale}
        >
          <TelegramConnect
            linked={Boolean(profile?.telegram_chat_id)}
            username={profile?.telegram_username ?? null}
            configured={telegramConfigured()}
            locale={locale}
          />
        </SettingsForm>
      </main>
    </>
  );
}
