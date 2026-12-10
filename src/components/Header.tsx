import Link from "next/link";
import { signOut } from "@/app/actions";
import { t } from "@/lib/i18n";
import type { Locale } from "@/lib/types";
import { Wordmark } from "@/components/Wordmark";

export function Header({ locale }: { locale: Locale }) {
  const d = t(locale).nav;
  return (
    <header className="sticky top-0 z-10 border-b border-line bg-paper/85 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-3xl items-center justify-between gap-3 px-5">
        <Link href="/" aria-label="Coach Sam" className="shrink-0">
          <Wordmark className="text-[14px] sm:text-[15px]" />
        </Link>
        <nav className="flex items-center gap-3 overflow-x-auto text-sm whitespace-nowrap text-sub sm:gap-4">
          <Link href="/call" className="hover:text-ink">{d.call}</Link>
          <Link href="/goals" className="hover:text-ink">{d.goals}</Link>
          <Link href="/summary" className="hover:text-ink">{d.summary}</Link>
          <Link href="/principles" className="hover:text-ink">{d.principles}</Link>
          <Link href="/billing" className="hover:text-ink">{d.plan}</Link>
          <Link href="/settings" className="hover:text-ink">{d.settings}</Link>
          <form action={signOut}>
            <button className="hover:text-ink">{d.signOut}</button>
          </form>
        </nav>
      </div>
    </header>
  );
}
