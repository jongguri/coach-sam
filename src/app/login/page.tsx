"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    const supabase = createClient();
    if (mode === "signin") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setMsg("이메일 또는 비밀번호를 확인해 주세요.");
      else {
        router.replace("/");
        router.refresh();
      }
    } else {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { display_name: name || undefined },
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (error) setMsg(error.message);
      else if (data.session) {
        router.replace("/");
        router.refresh();
      } else setMsg("확인 메일을 보냈어요. 메일의 링크를 누르면 바로 시작할 수 있어요.");
    }
    setLoading(false);
  }

  return (
    <main className="flex flex-1 items-center justify-center px-5 py-16">
      <div className="w-full max-w-sm">
        <div className="mb-10">
          <p className="text-4xl">🧭</p>
          <h1 className="mt-4 text-3xl font-bold leading-tight">
            답은 이미 당신 안에 있어요.
            <br />
            <span className="text-brand">Coach Sam</span>이 찾도록 도울게요.
          </h1>
          <p className="mt-3 text-sub">매주 한 번, 나를 위한 코칭 대화</p>
        </div>
        <form onSubmit={onSubmit} className="space-y-3">
          {mode === "signup" && (
            <input className="input" placeholder="어떻게 불러드릴까요? (이름)" value={name} onChange={(e) => setName(e.target.value)} />
          )}
          <input className="input" type="email" required placeholder="이메일" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input
            className="input"
            type="password"
            required
            minLength={6}
            placeholder="비밀번호 (6자 이상)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button className="btn-primary w-full" disabled={loading}>
            {loading ? "잠시만요..." : mode === "signin" ? "로그인" : "가입하고 시작하기"}
          </button>
        </form>
        {msg && <p className="mt-4 text-sm text-sub">{msg}</p>}
        <button
          className="mt-6 w-full text-sm text-mute hover:text-sub"
          onClick={() => {
            setMode(mode === "signin" ? "signup" : "signin");
            setMsg(null);
          }}
        >
          {mode === "signin" ? "처음이신가요? 가입하기" : "이미 계정이 있어요. 로그인"}
        </button>
      </div>
    </main>
  );
}
