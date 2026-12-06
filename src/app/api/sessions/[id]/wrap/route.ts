import { getUser } from "@/lib/supabase/server";
import { proposeWrap } from "@/lib/coach/engine";
import type { CoachingSession } from "@/lib/types";

export const maxDuration = 300;

export type { WrapProposal } from "@/lib/coach/engine";

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, user } = await getUser();
  if (!user) return Response.json({ error: "로그인이 필요해요." }, { status: 401 });

  const { data: session } = await supabase
    .from("coaching_sessions")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single<CoachingSession>();
  if (!session) return Response.json({ error: "세션을 찾을 수 없어요." }, { status: 404 });

  const proposal = await proposeWrap(supabase, user.id, session);
  if (!proposal) return Response.json({ error: "세션 정리에 실패했어요. 직접 입력해 주세요." }, { status: 502 });
  return Response.json(proposal);
}
