"use client";
import Image from "next/image";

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
    <main className="flex flex-1 items-center justify-center px-5 py-16">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex justify-end gap-1 text-sm">
          {LOCALES.map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => {
                setLocale(l);
                document.cookie = `${LOCALE_COOKIE}=${l}; path=/; max-age=31536000; samesite=lax`;
              }}
              className={`rounded-full px-3 py-1 ${l === locale ? "bg-soft font-semibold text-ink" : "text-mute"}`}
            >
              {DICT[l].langName}
            </button>
          ))}
        </div>
        <div className="mb-10">
          <Image src="/coach-sam-logo.svg" alt="Coach Sam" width={64} height={64} className="rounded-2xl" />
          <h1 className="mt-4 text-3xl font-bold leading-tight">
            {d.title1}
            <br />
            {d.title2}
          </h1>
          <p className="mt-3 text-sub">
            <span className="font-semibold text-brand">Coach Sam</span>
            {d.lead}
          </p>
        </div>
        <form onSubmit={onSubmit} className="space-y-3">
          <input
            className="input"
            type="email"
            required
            autoComplete="email"
            placeholder={d.email}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            className="input"
            type="password"
            required
            minLength={6}
            autoComplete="current-password"
            placeholder={d.password}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button className="btn-primary w-full" disabled={loading}>
            {loading ? d.wait : d.submit}
          </button>
        </form>
        {msg ? (
          <p className="mt-4 text-sm text-sub">{msg}</p>
        ) : (
          <p className="mt-4 text-center text-sm text-mute">{d.hint}</p>
        )}
      </div>
    </main>
  );
}
