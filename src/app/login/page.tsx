"use client";
import Image from "next/image";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

// One form for both sign-in and sign-up: we try to sign in first, and if no
// account matches we create one with the same email and password.
export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  function enter() {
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
        setMsg("메일 인증이 아직이에요. 받은 메일의 링크를 눌러 주세요.");
        return;
      }
      if (signIn.error.code !== "invalid_credentials") {
        setMsg("잠시 문제가 생겼어요. 조금 뒤에 다시 시도해 주세요.");
        return;
      }

      // No match: either a new person or a wrong password. Try creating the account.
      const signUp = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
      });

      if (signUp.error) {
        if (signUp.error.code === "user_already_exists") setMsg("비밀번호가 맞지 않아요. 다시 확인해 주세요.");
        else if (signUp.error.code === "weak_password") setMsg("비밀번호를 조금 더 길고 복잡하게 만들어 주세요.");
        else if (signUp.error.code === "over_email_send_rate_limit" || signUp.error.status === 429)
          setMsg("요청이 많아요. 잠시 뒤에 다시 시도해 주세요.");
        else setMsg("가입 중 문제가 생겼어요. 이메일 주소를 확인해 주세요.");
        return;
      }
      // Supabase returns a user with no identities when the email is already taken
      // (only when email confirmation is on); treat that as a wrong password too.
      if (signUp.data.user && signUp.data.user.identities?.length === 0) {
        setMsg("비밀번호가 맞지 않아요. 다시 확인해 주세요.");
        return;
      }
      if (signUp.data.session) return enter();
      setMsg("처음 오셨네요! 확인 메일을 보냈어요. 메일의 링크를 누르면 바로 시작할 수 있어요.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex flex-1 items-center justify-center px-5 py-16">
      <div className="w-full max-w-sm">
        <div className="mb-10">
          <Image src="/coach-sam-logo.svg" alt="Coach Sam" width={64} height={64} className="rounded-2xl" />
          <h1 className="mt-4 text-3xl font-bold leading-tight">
            사업의 답은 이미
            <br />
            대표님 안에 있어요.
          </h1>
          <p className="mt-3 text-sub">
            <span className="font-semibold text-brand">Coach Sam</span>은 매출과 마진, 회사의 성장을 위한 비즈니스 코치예요. 매주 메신저로 코칭해요.
          </p>
        </div>
        <form onSubmit={onSubmit} className="space-y-3">
          <input
            className="input"
            type="email"
            required
            autoComplete="email"
            placeholder="이메일"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            className="input"
            type="password"
            required
            minLength={6}
            autoComplete="current-password"
            placeholder="비밀번호 (6자 이상)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button className="btn-primary w-full" disabled={loading}>
            {loading ? "잠시만요..." : "시작하기"}
          </button>
        </form>
        {msg ? (
          <p className="mt-4 text-sm text-sub">{msg}</p>
        ) : (
          <p className="mt-4 text-center text-sm text-mute">처음이시면 이 이메일로 바로 가입돼요.</p>
        )}
      </div>
    </main>
  );
}
