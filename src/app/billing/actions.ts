"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/supabase/server";
import { cancelSubscription, getSubscription } from "@/lib/billing/paypal";
import { latestSubscription, saveSubscription } from "@/lib/billing/subscription";

export async function cancelMySubscription() {
  const { supabase, user } = await getUser();
  if (!user) redirect("/login");
  const current = await latestSubscription(supabase, user.id);
  if (!current || !["ACTIVE", "SUSPENDED", "APPROVED"].includes(current.status)) return;
  await cancelSubscription(current.provider_subscription_id, "Cancelled by customer from FounderCoach");
  const sub = await getSubscription(current.provider_subscription_id);
  await saveSubscription(user.id, sub, "client.cancel");
  revalidatePath("/billing");
}
