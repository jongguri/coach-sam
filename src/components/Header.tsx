import Image from "next/image";
import Link from "next/link";
import { signOut } from "@/app/actions";

export function Header() {
  return (
    <header className="sticky top-0 z-10 border-b border-line bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-5">
        <Link href="/" className="flex items-center gap-2 text-lg font-bold">
          <Image src="/coach-sam-logo.svg" alt="" width={28} height={28} className="rounded-lg" />
          Coach Sam
        </Link>
        <nav className="flex items-center gap-4 text-sm text-sub">
          <Link href="/summary" className="hover:text-ink">코칭 요약</Link>
          <Link href="/settings" className="hover:text-ink">설정</Link>
          <form action={signOut}>
            <button className="hover:text-ink">로그아웃</button>
          </form>
        </nav>
      </div>
    </header>
  );
}
