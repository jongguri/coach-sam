import Link from "next/link";
import { signOut } from "@/app/actions";
import { t } from "@/lib/i18n";
import { voiceConfigured } from "@/lib/voice/config";
import type { Locale } from "@/lib/types";
import { Wordmark } from "@/components/Wordmark";
import { HeaderNav } from "@/components/HeaderNav";
import { HtmlLang } from "@/components/HtmlLang";

/** 앱 안쪽 머리글. 넓은 화면은 한 줄 메뉴, 폰은 전체 화면 메뉴로 보여줘요. */
export function Header({ locale, signedIn = true, wide = false }: { locale: Locale; signedIn?: boolean; wide?: boolean }) {
  const d = t(locale).nav;
  const items = [
    { href: "/", label: d.home },
    { href: "/goals", label: d.goals },
    { href: "/summary", label: d.summary },
    ...(voiceConfigured() ? [{ href: "/call", label: d.call }] : []),
    { href: "/principles", label: d.principles },
    { href: "/billing", label: d.plan },
    { href: "/settings", label: d.settings },
  ];
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-paper/85 backdrop-blur">
      <HtmlLang locale={locale} />
      <div className={`mx-auto flex h-14 items-center justify-between gap-3 px-5 ${wide ? "max-w-5xl sm:px-8" : "max-w-3xl"}`}>
        <Link href="/" aria-label="FounderCoach" className="shrink-0">
          <Wordmark className="text-[14px] sm:text-[15px]" />
        </Link>
        {signedIn ? (
          <HeaderNav
            items={items}
            menuLabel={d.menu}
            signOut={
              <form action={signOut}>
                <button className="cursor-pointer text-sub hover:text-ink">{d.signOut}</button>
              </form>
            }
          />
        ) : (
          <Link href="/login" className="text-sm font-medium text-ink hover:text-wine">{d.login}</Link>
        )}
      </div>
    </header>
  );
}
