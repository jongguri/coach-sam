import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Loading } from "@/components/Loading";
import { getUser } from "@/lib/supabase/server";
import { Header } from "@/components/Header";
import { SettingsForm } from "@/components/SettingsForm";
import { isCoachStyle } from "@/lib/coach/styles";
import type { Profile } from "@/lib/types";

export default function SettingsPage() {
  return (
    <>
      <Header />
      <Suspense fallback={<Loading />}>
        <Settings />
      </Suspense>
    </>
  );
}

async function Settings() {
  const { supabase, user } = await getUser();
  if (!user) redirect("/login");
  const { data } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
  const profile = data as Profile | null;
  return (
    <>
      <main className="mx-auto w-full max-w-3xl px-5 py-8">
        <SettingsForm
          displayName={profile?.display_name ?? ""}
          aboutMe={profile?.about_me ?? ""}
          style={profile && isCoachStyle(profile.coach_style) ? profile.coach_style : "balanced"}
        />
      </main>
    </>
  );
}
