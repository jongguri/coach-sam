import Image from "next/image";
import Link from "next/link";
import { PRO_PLAN } from "@/lib/billing/plans";
import { PRINCIPLES } from "@/lib/coach/principles";
import { tm } from "@/lib/i18n-marketing";
import type { Locale } from "@/lib/types";
import { IconCheck, IconMemory, IconPlus, IconQuestion, IconRhythm, IconSend, IconTarget } from "./Icons";
import { LocaleSwitch } from "./LocaleSwitch";

/**
 * 로그인하지 않은 방문자에게 보이는 공개 소개 페이지.
 * 디자인 방향: "대표의 코칭 노트". 딥 네이비 바탕 위 세리프 제목, 왼쪽 정렬 편집 레이아웃,
 * 장식 대신 실제 제품 화면(텔레그램 대화, 목표, 코칭 요약)을 증거로 보여줘요.
 */
export function Landing({ locale }: { locale: Locale }) {
  return (
    <div className="bg-white text-ink">
      <Nav locale={locale} />
      <main>
        <Hero locale={locale} />
        <Problem locale={locale} />
        <Method locale={locale} />
        <Week locale={locale} />
        <Showcase locale={locale} />
        <Compare locale={locale} />
        <Principles locale={locale} />
        <Pricing locale={locale} />
        <Faq locale={locale} />
        <FinalCta locale={locale} />
      </main>
      <Footer locale={locale} />
    </div>
  );
}

const wrap = "mx-auto w-full max-w-6xl px-5 sm:px-8";

function Kicker({ children, dark = false }: { children: React.ReactNode; dark?: boolean }) {
  return (
    <p className={`flex items-center gap-3 text-sm font-semibold ${dark ? "text-[#9db8ff]" : "text-brand"}`}>
      <span className={`h-px w-8 ${dark ? "bg-[#9db8ff]/60" : "bg-brand/50"}`} />
      {children}
    </p>
  );
}

function H2({ children, dark = false, className = "" }: { children: React.ReactNode; dark?: boolean; className?: string }) {
  return (
    <h2 className={`font-display mt-4 text-[1.85rem] font-bold leading-[1.28] text-balance sm:text-[2.6rem] ${dark ? "text-white" : "text-ink"} ${className}`}>
      {children}
    </h2>
  );
}

function Nav({ locale }: { locale: Locale }) {
  const d = tm(locale).nav;
  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-ink/95 text-white backdrop-blur">
      <div className={`${wrap} flex h-16 items-center justify-between gap-4`}>
        <Link href="/" className="flex shrink-0 items-center gap-2.5 whitespace-nowrap text-[17px] font-bold tracking-tight">
          <Image src="/coach-sam-logo.svg" alt="" width={30} height={30} className="rounded-lg" />
          Coach Sam
        </Link>
        <nav className="hidden items-center gap-8 text-[15px] text-white/70 md:flex">
          <a href="#method" className="hover:text-white">{d.how}</a>
          <a href="#principles" className="hover:text-white">{d.principles}</a>
          <a href="#pricing" className="hover:text-white">{d.pricing}</a>
          <a href="#faq" className="hover:text-white">{d.faq}</a>
        </nav>
        <div className="flex items-center gap-2 sm:gap-4">
          <LocaleSwitch locale={locale} dark />
          <Link href="/login" className="hidden text-[15px] text-white/80 hover:text-white sm:inline">{d.login}</Link>
          <Link href="/login" className="whitespace-nowrap rounded-lg bg-white px-3.5 py-2 text-sm font-semibold text-ink hover:bg-brand-soft sm:px-4">
            {d.start}
          </Link>
        </div>
      </div>
    </header>
  );
}

function Hero({ locale }: { locale: Locale }) {
  const d = tm(locale);
  return (
    <section className="relative overflow-hidden bg-ink text-white">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage: "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage: "radial-gradient(ellipse at 70% 40%, black 20%, transparent 70%)",
        }}
      />
      <div className={`${wrap} relative grid gap-14 pt-16 pb-20 sm:pt-24 sm:pb-28 lg:grid-cols-12 lg:items-center`}>
        <div className="lg:col-span-7">
          <Kicker dark>{d.hero.eyebrow}</Kicker>
          <h1 className="font-display mt-6 text-[1.95rem] font-bold leading-[1.22] text-balance min-[400px]:text-[2.2rem] sm:text-[3.6rem] lg:text-[4rem]">
            {d.hero.title1}
            <br />
            {d.hero.title2}
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-relaxed text-white/70">{d.hero.lead}</p>
          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
            <Link href="/login" className="inline-flex items-center rounded-xl bg-brand px-7 py-4 text-[17px] font-semibold text-white hover:bg-brand-dark">
              {d.hero.cta}
            </Link>
            <Link href="/principles" className="text-[15px] font-medium text-white/80 underline decoration-white/30 underline-offset-[6px] hover:text-white hover:decoration-white">
              {d.hero.secondary}
            </Link>
          </div>
          <ul className="mt-10 flex flex-wrap gap-x-7 gap-y-2 text-sm text-white/60">
            {d.hero.points.map((p) => (
              <li key={p} className="flex items-center gap-2">
                <IconCheck className="h-4 w-4 text-[#9db8ff]" />
                {p}
              </li>
            ))}
          </ul>
        </div>
        <div className="lg:col-span-5">
          <HeroProof locale={locale} />
        </div>
      </div>
    </section>
  );
}

function HeroProof({ locale }: { locale: Locale }) {
  const d = tm(locale);
  return (
    <div className="relative mx-auto max-w-md lg:mr-0">
      <div className="rounded-[20px] bg-white p-5 text-ink shadow-[0_40px_80px_-30px_rgba(0,0,0,0.6)]">
        <div className="flex items-center gap-3 border-b border-line pb-4">
          <Image src="/coach-sam-avatar.jpg" alt="" width={40} height={40} className="rounded-full" />
          <div className="min-w-0">
            <p className="font-semibold">{d.chat.title}</p>
            <p className="text-xs text-mute">{d.chat.status}</p>
          </div>
        </div>
        <div className="space-y-2.5 pt-4">
          {d.chat.msgs.map((m, i) => (
            <div key={i} className={`flex ${m.me ? "justify-end" : "justify-start"}`}>
              <p
                className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-[14.5px] leading-relaxed ${
                  m.me ? "rounded-br-md bg-brand text-white" : "rounded-bl-md bg-soft text-ink"
                }`}
              >
                {m.text}
              </p>
            </div>
          ))}
        </div>
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-line px-3 py-2.5 text-sm text-mute">
          <span className="flex-1">{d.chat.note}</span>
          <IconSend className="h-4 w-4 text-brand" />
        </div>
      </div>
      <div className="relative -mt-6 ml-6 rounded-2xl border border-white/10 bg-ink-2 p-5 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.7)] sm:-mr-6 sm:ml-12">
        <p className="text-xs text-white/50">{d.hero.goalLabel}</p>
        <p className="mt-1 font-semibold">{d.hero.goal}</p>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-[31%] rounded-full bg-gold" />
        </div>
        <div className="mt-2 flex justify-between text-xs text-white/50">
          <span>{d.hero.goalNow}</span>
          <span>31%</span>
        </div>
        <div className="mt-4 border-t border-white/10 pt-3 text-sm">
          <span className="text-white/50">{d.hero.weekLabel}</span>
          <p className="mt-0.5 text-white/90">{d.hero.week}</p>
        </div>
      </div>
    </div>
  );
}

function Problem({ locale }: { locale: Locale }) {
  const d = tm(locale).problem;
  return (
    <section className="py-24 sm:py-32">
      <div className={`${wrap} grid gap-12 lg:grid-cols-12`}>
        <div className="lg:col-span-5">
          <Kicker>{d.kicker}</Kicker>
          <H2>{d.title}</H2>
        </div>
        <div className="lg:col-span-7">
          {d.items.map((x) => (
            <div key={x.t} className="border-t border-line py-8 first:border-t-0 first:pt-0 lg:first:pt-2">
              <h3 className="text-xl font-semibold">{x.t}</h3>
              <p className="mt-2 max-w-2xl text-[17px] leading-relaxed text-sub">{x.d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const PILLAR_ICONS = [IconTarget, IconQuestion, IconMemory, IconRhythm];

function Method({ locale }: { locale: Locale }) {
  const d = tm(locale).pillars;
  return (
    <section id="method" className="scroll-mt-16 bg-paper py-24 sm:py-32">
      <div className={wrap}>
        <div className="max-w-2xl">
          <Kicker>{d.kicker}</Kicker>
          <H2>{d.title}</H2>
        </div>
        <div className="mt-14 grid overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2" style={{ gap: 1 }}>
          {d.items.map((x, i) => {
            const Icon = PILLAR_ICONS[i];
            return (
              <div key={x.t} className="bg-white p-8 sm:p-10">
                <Icon className="h-7 w-7 text-brand" />
                <h3 className="font-display mt-6 text-2xl font-bold">{x.t}</h3>
                <p className="mt-3 text-[16px] leading-relaxed text-sub">{x.d}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Week({ locale }: { locale: Locale }) {
  const d = tm(locale).week;
  return (
    <section className="py-24 sm:py-32">
      <div className={wrap}>
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-6">
            <Kicker>{d.kicker}</Kicker>
            <H2>{d.title}</H2>
          </div>
          <p className="text-[17px] leading-relaxed text-sub lg:col-span-5 lg:col-start-8">{d.lead}</p>
        </div>
        <ol className="mt-16 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {d.steps.map((s, i) => (
            <li key={s.t} className="relative">
              <div className="flex items-center gap-3">
                <span className={`h-3 w-3 shrink-0 rounded-full border-2 border-brand ${i === 0 ? "bg-brand" : "bg-white"}`} />
                <span className="h-px flex-1 bg-line" />
              </div>
              <p className="mt-5 text-sm font-semibold text-brand">{s.day}</p>
              <h3 className="mt-1 text-lg font-semibold">{s.t}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-sub">{s.d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Showcase({ locale }: { locale: Locale }) {
  const d = tm(locale).showcase;
  return (
    <section className="bg-paper py-24 sm:py-32">
      <div className={`${wrap} grid gap-14 lg:grid-cols-12 lg:items-center`}>
        <div className="lg:col-span-5">
          <Kicker>{d.kicker}</Kicker>
          <H2>{d.title}</H2>
          <p className="mt-6 text-[17px] leading-relaxed text-sub">{d.lead}</p>
          <ul className="mt-8 space-y-3">
            {d.points.map((p) => (
              <li key={p} className="flex gap-3 text-[15px]">
                <IconCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
                {p}
              </li>
            ))}
          </ul>
        </div>
        <div className="lg:col-span-6 lg:col-start-7">
          <div className="rounded-2xl border border-line bg-white shadow-[0_30px_70px_-40px_rgba(12,24,48,0.35)]">
            <div className="flex items-center justify-between gap-3 border-b border-line px-6 py-4">
              <div className="flex items-center gap-2.5">
                <Image src="/coach-sam-logo.svg" alt="" width={22} height={22} className="rounded-md" />
                <span className="font-semibold">{d.docTitle}</span>
              </div>
              <span className="text-xs text-mute">{d.docUpdated}</span>
            </div>
            <dl className="divide-y divide-line">
              {d.rows.map((r) => (
                <div key={r.k} className="grid gap-1 px-6 py-5 sm:grid-cols-[7.5rem_1fr] sm:gap-6">
                  <dt className="text-sm text-mute">{r.k}</dt>
                  <dd className="text-[15px] leading-relaxed">{r.v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}

function Compare({ locale }: { locale: Locale }) {
  const d = tm(locale).compare;
  return (
    <section className="py-24 sm:py-32">
      <div className={wrap}>
        <div className="max-w-2xl">
          <Kicker>{d.kicker}</Kicker>
          <H2>{d.title}</H2>
        </div>
        <div className="mt-12 overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left">
            <thead>
              <tr>
                {d.cols.map((c, i) => (
                  <th
                    key={i}
                    scope="col"
                    className={`px-5 pb-4 text-sm font-semibold ${i === 3 ? "rounded-t-xl bg-ink pt-4 text-white" : "text-mute"}`}
                  >
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {d.rows.map((r, ri) => (
                <tr key={r[0]} className="border-t border-line">
                  {r.map((c, i) =>
                    i === 0 ? (
                      <th key={i} scope="row" className="px-5 py-5 text-[15px] font-semibold">{c}</th>
                    ) : (
                      <td
                        key={i}
                        className={`px-5 py-5 text-[15px] ${
                          i === 3 ? `bg-ink font-medium text-white ${ri === d.rows.length - 1 ? "rounded-b-xl" : ""}` : "text-sub"
                        }`}
                      >
                        {c}
                      </td>
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-6 max-w-3xl text-sm text-mute">{d.note}</p>
      </div>
    </section>
  );
}

function Principles({ locale }: { locale: Locale }) {
  const d = tm(locale).principles;
  return (
    <section id="principles" className="scroll-mt-16 bg-ink py-24 text-white sm:py-32">
      <div className={wrap}>
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-6">
            <Kicker dark>{d.kicker}</Kicker>
            <H2 dark>{d.title}</H2>
          </div>
          <p className="text-[17px] leading-relaxed text-white/65 lg:col-span-5 lg:col-start-8">{d.lead}</p>
        </div>
        <ol className="mt-16 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-4">
          {PRINCIPLES.map((p, i) => (
            <li key={p.id} className="border-t border-white/15 py-6">
              <p className="font-display text-sm text-gold">{i + 1}</p>
              <p className="mt-2 text-[17px] font-semibold leading-snug">{p[locale].title}</p>
            </li>
          ))}
        </ol>
        <Link href="/principles" className="mt-8 inline-block text-[15px] font-medium text-white/80 underline decoration-white/30 underline-offset-[6px] hover:text-white">
          {d.link}
        </Link>
      </div>
    </section>
  );
}

function Pricing({ locale }: { locale: Locale }) {
  const d = tm(locale).pricing;
  return (
    <section id="pricing" className="scroll-mt-16 bg-paper py-24 sm:py-32">
      <div className={`${wrap} grid gap-12 lg:grid-cols-12 lg:items-start`}>
        <div className="lg:col-span-5">
          <Kicker>{d.kicker}</Kicker>
          <H2>{d.title}</H2>
          <p className="mt-6 text-[17px] leading-relaxed text-sub">{d.lead}</p>
          <div className="mt-10 border-t border-line pt-6">
            <p className="text-sm text-mute">{d.soonTitle}</p>
            <p className="mt-1 font-medium">{d.soon}</p>
          </div>
        </div>
        <div className="lg:col-span-6 lg:col-start-7">
          <div className="rounded-2xl bg-ink p-8 text-white sm:p-10">
            <p className="text-lg font-semibold">Coach Sam {d.planName}</p>
            <p className="mt-6 flex items-end gap-2">
              <span className="font-display text-6xl font-bold">${PRO_PLAN.priceUsd}</span>
              <span className="mb-2 text-white/60">{d.perMonth}</span>
            </p>
            <p className="mt-2 text-sm text-white/50">{d.priceNote}</p>
            <ul className="mt-8 space-y-3 border-t border-white/10 pt-8">
              {d.features.map((f) => (
                <li key={f} className="flex gap-3 text-[15px] text-white/85">
                  <IconCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#9db8ff]" />
                  {f}
                </li>
              ))}
            </ul>
            <Link href="/login" className="mt-10 flex w-full items-center justify-center rounded-xl bg-white py-4 text-[17px] font-semibold text-ink hover:bg-brand-soft">
              {d.cta}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

function Faq({ locale }: { locale: Locale }) {
  const d = tm(locale).faq;
  return (
    <section id="faq" className="scroll-mt-16 py-24 sm:py-32">
      <div className={`${wrap} grid gap-12 lg:grid-cols-12`}>
        <div className="lg:col-span-4">
          <H2 className="!mt-0">{d.title}</H2>
        </div>
        <div className="border-b border-line lg:col-span-8">
          {d.items.map((x) => (
            <details key={x.q} className="group border-t border-line">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 text-lg font-semibold [&::-webkit-details-marker]:hidden">
                {x.q}
                <IconPlus className="h-5 w-5 shrink-0 text-mute transition-transform group-open:rotate-45" />
              </summary>
              <p className="max-w-2xl pb-7 text-[16px] leading-relaxed text-sub">{x.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function FinalCta({ locale }: { locale: Locale }) {
  const d = tm(locale).final;
  return (
    <section className="bg-ink py-24 text-white sm:py-28">
      <div className={`${wrap} grid gap-10 lg:grid-cols-12 lg:items-end`}>
        <div className="lg:col-span-8">
          <h2 className="font-display text-[1.85rem] font-bold leading-[1.3] text-balance sm:text-[2.8rem]">{d.title}</h2>
          <p className="mt-5 text-lg text-white/65">{d.lead}</p>
        </div>
        <div className="lg:col-span-4 lg:text-right">
          <Link href="/login" className="inline-flex items-center rounded-xl bg-brand px-8 py-4 text-[17px] font-semibold text-white hover:bg-brand-dark">
            {d.cta}
          </Link>
        </div>
      </div>
    </section>
  );
}

function Footer({ locale }: { locale: Locale }) {
  const d = tm(locale).footer;
  return (
    <footer className="border-t border-white/10 bg-ink text-sm text-white/50">
      <div className={`${wrap} flex flex-col gap-4 py-10 sm:flex-row sm:items-center sm:justify-between`}>
        <div className="flex items-center gap-2.5">
          <Image src="/coach-sam-logo.svg" alt="" width={22} height={22} className="rounded-md" />
          <span className="font-semibold text-white/80">Coach Sam</span>
          <span>{d.tagline}</span>
        </div>
        <div className="flex gap-6">
          <Link href="/principles" className="hover:text-white">{d.principles}</Link>
          <Link href="/login" className="hover:text-white">{d.login}</Link>
          <span>© Coach Sam</span>
        </div>
      </div>
    </footer>
  );
}
