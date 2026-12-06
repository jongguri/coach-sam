export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
// 신규 Supabase 프로젝트는 "Publishable key"(sb_publishable_...)를 제공합니다.
// 기존 프로젝트의 anon key 를 써도 동작합니다.
export const SUPABASE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
