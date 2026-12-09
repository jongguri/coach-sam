"use client";
import Image from "next/image";
import Link from "next/link";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { setLocalePreference } from "@/app/actions";
import { DICT, LOCALE_COOKIE, LOCALES } from "@/lib/i18n";
import type { Locale } from "@/lib/types";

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
    <main className="grid flex-1 lg:grid-cols-2">
      <section className="relative hidden overflow-hidden bg-ink p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage: "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
            backgroundSize: "56px 56px",
            maskImage: "radial-gradient(ellipse at 30% 60%, black 20%, transparent 70%)",
          }}
        />
        <Link href="/" className="relative flex items-center gap-2.5 text-[17px] font-bold">
          <Image src="/coach-sam-logo.svg" alt="" width={30} height={30} className="rounded-lg" />
          Coach Sam
        </Link>
        <div className="relative max-w-md">
          <h1 className="font-display text-[2.6rem] font-bold leading-[1.25]">
            {d.title1}
            <br />
            {d.title2}
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-white/65">
            Coach Sam{d.lead}
          </p>
        </div>
        <p className="relative text-sm text-white/40">{locale === "en" ? "Coaching built on the ICF Core Competencies" : "국제코칭연맹(ICF) 핵심 역량 기반 코칭"}</p>
      </section>

      <section className="flex items-center justify-center px-5 py-16">
        <div className="w-full max-w-sm">
          <div className="mb-10 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2 font-bold lg:invisible">
              <Image src="/coach-sam-logo.svg" alt="" width={28} height={28} className="rounded-lg" />
              Coach Sam
            </Link>
            <div className="flex gap-0.5 rounded-lg bg-soft p-0.5 text-xs">
              {LOCALES.map((l) => (
                <button
                  key={l}
                  type="button"
                  aria-pressed={l === locale}
                  onClick={() => {
                    setLocale(l);
                    document.cookie = `${LOCALE_COOKIE}=${l}; path=/; max-age=31536000; samesite=lax`;
                  }}
                  className={`cursor-pointer rounded-md px-2.5 py-1 font-medium ${l === locale ? "bg-white text-ink shadow-sm" : "text-mute"}`}
                >
                  {DICT[l].langName}
                </button>
              ))}
            </div>
          </div>
          <h2 className="font-display text-3xl font-bold leading-snug lg:hidden">
            {d.title1}
            <br />
            {d.title2}
          </h2>
          <p className="mt-3 text-sub lg:hidden">Coach Sam{d.lead}</p>
          <h2 className="hidden text-2xl font-bold lg:block">{d.submit}</h2>
          <p className="mt-2 hidden text-sm text-mute lg:block">{d.hint}</p>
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
            <button className="btn-primary mt-2 w-full py-3.5" disabled={loading}>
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
