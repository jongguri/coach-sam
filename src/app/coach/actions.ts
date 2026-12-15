"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/supabase/server";
import { findCoach, isCoachId } from "@/lib/coaches";

/** 대표가 Sam 또는 Jun 중 한 명을 골라요. 그 코치가 텔레그램 코칭과 음성 콜을 맡아요. */
export async function chooseCoach(formData: FormData) {
  const { supabase, user } = await getUser();
  if (!user) redirect("/login");
  const id = formData.get("coach");
  if (!isCoachId(id)) redirect("/coach?pick=1");
  const coach = findCoach(id);
  await supabase
    .from("profiles")
    .update({
      coach_id: id,
      ...(coach?.style ? { coach_style: coach.style } : {}),
      updated_at: new Date().toISOString(),
    })
    .eq("id", user.id);
  revalidatePath("/", "layout");
  redirect("/coach");
}
