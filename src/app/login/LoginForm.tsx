"use client";
import Link from "next/link";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { setLocalePreference } from "@/app/actions";
import { DICT, LOCALE_COOKIE, LOCALES } from "@/lib/i18n";
import type { Locale } from "@/lib/types";
import { decodePendingGoal, PENDING_GOAL_COOKIE } from "@/lib/pending-goal";
import { Wordmark } from "@/components/Wordmark";
import { Sunrise } from "@/components/landing/Sunrise";

// One form for both sign-in and sign-up: we try to sign in first, and if no
// account matches we create one with the same email and password.
export function LoginForm({ initialLocale }: { initialLocale: Locale }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [locale, setLocale] = useState<Locale>(initialLocale);
  const d = DICT[locale].login;
  // 소개 페이지에서 적은 목표를 보여줘서 흐름이 이어지게 해요.
  const [pendingGoal, setPendingGoal] = useState("");
  useEffect(() => {
    const raw = document.cookie.split("; ").find((c) => c.startsWith(`${PENDING_GOAL_COOKIE}=`));
    // 쿠키는 브라우저에서만 읽을 수 있어 마운트 후에 반영해요.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPendingGoal(decodePendingGoal(raw?.slice(PENDING_GOAL_COOKIE.length + 1)));
  }, []);

  async function enter(isNew = false) {
    await setLocalePreference(locale, isNew).catch(() => {});
    router.replace("/");
    router.refresh();
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    const supabase = createClient();

    try {
      const signIn = await supabase.auth.signInWithPassword({ email, password });
      if (!signIn.error) return enter();

      if (signIn.error.code === "email_not_confirmed") {
        setMsg(d.notConfirmed);
        return;
      }
      if (signIn.error.code !== "invalid_credentials") {
        setMsg(d.trouble);
        return;
      }

      // No match: either a new person or a wrong password. Try creating the account.
      const signUp = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
      });

      if (signUp.error) {
        if (signUp.error.code === "user_already_exists") setMsg(d.wrongPassword);
        else if (signUp.error.code === "weak_password") setMsg(d.weakPassword);
        else if (signUp.error.code === "over_email_send_rate_limit" || signUp.error.status === 429)
          setMsg(d.rateLimited);
        else setMsg(d.signupFailed);
        return;
      }
      // Supabase returns a user with no identities when the email is already taken
      // (only when email confirmation is on); treat that as a wrong password too.
      if (signUp.data.user && signUp.data.user.identities?.length === 0) {
        setMsg(d.wrongPassword);
        return;
      }
      if (signUp.data.session) return enter(true);
      setMsg(d.checkEmail);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid flex-1 bg-paper lg:grid-cols-2">
      <section className="grain relative isolate hidden overflow-hidden bg-wine p-14 text-paper lg:flex lg:flex-col lg:justify-between">
        <Sunrise className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[60%] w-full" />
        <Link href="/" aria-label="FounderCoach">
          <Wordmark className="text-[19px]" />
        </Link>
        <div className="max-w-lg">
          <h1 className="font-display text-[3rem] leading-[1.2] font-bold tracking-[-0.05em]">
            {d.title1}
            <br />
            {d.title2}
          </h1>
          <p className="mt-7 text-[17px] leading-[1.85] font-light text-paper/70">
            FounderCoach{d.lead}
          </p>
        </div>
        <p className="text-[12px] text-paper/50">{locale === "en" ? "Coaching built on the ICF Core Competencies" : "국제코칭연맹(ICF) 핵심 역량 기반 코칭"}</p>
      </section>

      <section className="flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-sm">
          <div className="mb-12 flex items-center justify-between">
            <Link href="/" aria-label="FounderCoach" className="lg:invisible">
              <Wordmark className="text-[16px]" />
            </Link>
            <div className="flex gap-0.5 rounded-full border border-line p-0.5 text-xs">
              {LOCALES.map((l) => (
                <button
                  key={l}
                  type="button"
                  aria-pressed={l === locale}
                  onClick={() => {
                    setLocale(l);
                    document.cookie = `${LOCALE_COOKIE}=${l}; path=/; max-age=31536000; samesite=lax`;
                  }}
                  className={`cursor-pointer rounded-full px-3 py-1 font-medium ${l === locale ? "bg-ink text-paper" : "text-mute hover:text-ink"}`}
                >
                  {DICT[l].langName}
                </button>
              ))}
            </div>
          </div>
          <h2 className="font-display text-[2rem] leading-[1.25] font-bold tracking-[-0.045em] lg:hidden">
            {d.title1}
            <br />
            {d.title2}
          </h2>
          <p className="mt-4 leading-relaxed font-light text-sub lg:hidden">FounderCoach{d.lead}</p>
          <h2 className="font-display hidden text-[2rem] font-bold tracking-[-0.045em] lg:block">{d.submit}</h2>
          <p className="mt-3 hidden text-sm font-light text-mute lg:block">{d.hint}</p>
          {pendingGoal && (
            <div className="mt-7 rounded-2xl border border-brand/25 bg-brand-soft px-5 py-4">
              <p className="text-[12px] font-medium text-brand">{locale === "en" ? "Your business goal" : "대표님의 비즈니스 목표"}</p>
              <p className="font-display mt-1 text-[17px] font-semibold">{pendingGoal}</p>
            </div>
          )}
          <form onSubmit={onSubmit} className="mt-8 space-y-3">
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-sub">{d.email}</span>
              <input
                className="input"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-sub">{d.password}</span>
              <input
                className="input"
                type="password"
                required
                minLength={6}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>
            <button className="btn-primary mt-4 w-full py-4" disabled={loading}>
              {loading ? d.wait : d.submit}
            </button>
          </form>
          {msg ? (
            <p role="status" className="mt-4 rounded-xl bg-soft px-4 py-3 text-sm text-sub">{msg}</p>
          ) : (
            <p className="mt-4 text-center text-sm text-mute lg:hidden">{d.hint}</p>
          )}
        </div>
      </section>
    </main>
  );
}
