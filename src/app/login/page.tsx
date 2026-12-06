import { Suspense } from "react";
import { requestLocale } from "@/lib/locale";
import { LoginForm } from "./LoginForm";

export default function LoginPage() {
  return (
    <Suspense fallback={<main className="flex-1" />}>
      <Login />
    </Suspense>
  );
}

async function Login() {
  return <LoginForm initialLocale={await requestLocale()} />;
}
