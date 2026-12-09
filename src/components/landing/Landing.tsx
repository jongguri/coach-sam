import Image from "next/image";
import Link from "next/link";
import { PRO_PLAN } from "@/lib/billing/plans";
import { PRINCIPLES } from "@/lib/coach/principles";
import { tm } from "@/lib/i18n-marketing";
import type { Locale } from "@/lib/types";
import { LocaleSwitch } from "./LocaleSwitch";

/** 로그인하지 않은 방문자에게 보이는 공개 소개 페이지. */
export function Landing({ locale }: { locale: Locale }) {
  const d = tm(locale);
  return (
    <div className="bg-white">
      <Nav locale={locale} />
      <main>
        <Hero locale={locale} />
        <Problem locale={locale} />
        <Pillars locale={locale} />
        <How locale={locale} />
        <Ladder locale={locale} />
        <Compare locale={locale} />
        <Principles locale={locale} />
        <Pricing locale={locale} />
        <Faq locale={locale} />
        <section className="bg-gradient-to-br from-brand to-brand-dark px-5 py-20 text-center text-white">
          <h2 className="mx-auto max-w-2xl text-3xl font-bold leading-snug sm:text-4xl">{d.final.title}</h2>
          <p className="mt-4 text-white/80">{d.final.lead}</p>
          <Link href="/login" className="mt-8 inline-flex rounded-2xl bg-white px-7 py-4 text-lg font-bold text-brand transition hover:bg-white/90">
            {d.final.cta}
          </Link>
        </section>
      </main>
      <footer className="border-t border-line px-5 py-10 text-sm text-mute">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <Image src="/coach-sam-logo.svg" alt="" width={24} height={24} className="rounded-md" />
            <span className="font-semibold text-sub">Coach Sam</span>
            <span>· {d.footer.tagline}</span>
          </div>
          <div className="flex gap-5">
            <Link href="/principles" className="hover:text-sub">{d.footer.principles}</Link>
            <Link href="/login" className="hover:text-sub">{d.footer.login}</Link>
            <span>© Coach Sam</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

function Section({ id, kicker, title, lead, children, tint = false }: {
  id?: string;
  kicker: string;
  title: string;
  lead?: string;
  children: React.ReactNode;
  tint?: boolean;
}) {
  return (
    <section id={id} className={`scroll-mt-16 px-5 py-20 sm:py-24 ${tint ? "bg-[#f9fafb]" : ""}`}>
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold text-brand">{kicker}</p>
          <h2 className="mt-2 text-3xl font-bold leading-snug sm:text-4xl">{title}</h2>
          {lead && <p className="mt-4 text-lg text-sub">{lead}</p>}
        </div>
        <div className="mt-12">{children}</div>
      </div>
    </section>
  );
}

function Nav({ locale }: { locale: Locale }) {
  const d = tm(locale).nav;
  return (
    <header className="sticky top-0 z-20 border-b border-line/70 bg-white/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
        <Link href="/" className="flex shrink-0 items-center gap-2 whitespace-nowrap text-lg font-bold">
          <Image src="/coach-sam-logo.svg" alt="" width={30} height={30} className="rounded-lg" />
          Coach Sam
        </Link>
        <nav className="hidden items-center gap-7 text-sm text-sub md:flex">
          <a href="#how" className="hover:text-ink">{d.how}</a>
          <a href="#principles" className="hover:text-ink">{d.principles}</a>
          <a href="#pricing" className="hover:text-ink">{d.pricing}</a>
          <a href="#faq" className="hover:text-ink">{d.faq}</a>
        </nav>
        <div className="flex items-center gap-2 sm:gap-3">
          <LocaleSwitch locale={locale} />
          <Link href="/login" className="hidden text-sm font-medium text-sub hover:text-ink sm:inline">{d.login}</Link>
          <Link href="/login" className="whitespace-nowrap rounded-xl bg-brand px-3 py-2 text-sm font-semibold text-white hover:bg-brand-dark sm:px-4">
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
    <section className="relative overflow-hidden px-5 pt-16 pb-20 sm:pt-24">
      <div className="pointer-events-none absolute -top-40 right-[-10%] h-[520px] w-[520px] rounded-full bg-brand/10 blur-3xl" />
      <div className="relative mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p className="inline-flex rounded-full bg-brand/10 px-3 py-1 text-sm font-semibold text-brand">{d.hero.eyebrow}</p>
          <h1 className="mt-5 text-4xl font-extrabold leading-[1.2] tracking-tight sm:text-5xl lg:text-[3.4rem]">
            {d.hero.title1}
            <br />
            <span className="text-brand">{d.hero.title2}</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-sub">{d.hero.lead}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/login" className="btn-primary px-7 py-4 text-lg">{d.hero.cta}</Link>
            <Link href="/principles" className="inline-flex items-center rounded-2xl px-5 py-4 font-semibold text-sub hover:bg-soft">
              {d.hero.secondary} →
            </Link>
          </div>
          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-sub">
            {d.hero.points.map((p) => (
              <li key={p} className="flex items-center gap-1.5">
                <span className="text-brand">✓</span>
                {p}
              </li>
            ))}
          </ul>
        </div>
        <ChatMock locale={locale} />
      </div>
    </section>
  );
}

function ChatMock({ locale }: { locale: Locale }) {
  const d = tm(locale).chat;
  return (
    <div className="relative mx-auto w-full max-w-md">
      <div className="rounded-[2rem] border border-line bg-[#eef3f8] p-4 shadow-[0_30px_80px_-20px_rgba(27,100,218,0.35)]">
        <div className="flex items-center gap-3 rounded-2xl bg-white px-4 py-3">
          <Image src="/coach-sam-avatar.jpg" alt="" width={40} height={40} className="rounded-full" />
          <div>
            <p className="font-semibold">{d.title}</p>
            <p className="text-xs text-mute">{d.status}</p>
          </div>
        </div>
        <div className="mt-4 space-y-3 px-1 pb-14">
          {d.msgs.map((m, i) => (
            <div key={i} className={`flex ${m.me ? "justify-end" : "justify-start"}`}>
              <p
                className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-[15px] leading-relaxed ${
                  m.me ? "rounded-br-md bg-brand text-white" : "rounded-bl-md bg-white text-ink"
                }`}
              >
                {m.text}
              </p>
            </div>
          ))}
        </div>
      </div>
      <div className="absolute -bottom-6 left-4 right-4 rounded-2xl border border-line bg-white px-4 py-3 text-sm shadow-lg sm:-left-8 sm:right-auto sm:max-w-xs">
        <span className="mr-1">✅</span>
        {d.note}
      </div>
    </div>
  );
}

function Problem({ locale }: { locale: Locale }) {
  const d = tm(locale).problem;
  return (
    <Section kicker={d.kicker} title={d.title} tint>
      <div className="grid gap-5 md:grid-cols-3">
        {d.items.map((x, i) => (
          <div key={x.t} className="card">
            <p className="text-sm font-bold text-mute">0{i + 1}</p>
            <h3 className="mt-2 text-xl font-bold">{x.t}</h3>
            <p className="mt-3 leading-relaxed text-sub">{x.d}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}

function Pillars({ locale }: { locale: Locale }) {
  const d = tm(locale).pillars;
  return (
    <Section kicker={d.kicker} title={d.title}>
      <div className="grid gap-5 sm:grid-cols-2">
        {d.items.map((x) => (
          <div key={x.t} className="rounded-3xl border border-line p-7 transition hover:border-brand/40">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand/10 text-2xl">{x.icon}</span>
            <h3 className="mt-5 text-xl font-bold">{x.t}</h3>
            <p className="mt-2 leading-relaxed text-sub">{x.d}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}

function How({ locale }: { locale: Locale }) {
  const d = tm(locale).how;
  return (
    <Section id="how" kicker={d.kicker} title={d.title} tint>
      <ol className="grid gap-5 md:grid-cols-3">
        {d.steps.map((s, i) => (
          <li key={s.t} className="card">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand font-bold text-white">{i + 1}</span>
            <h3 className="mt-4 text-xl font-bold">{s.t}</h3>
            <p className="mt-2 leading-relaxed text-sub">{s.d}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}

function Ladder({ locale }: { locale: Locale }) {
  const d = tm(locale).ladder;
  return (
    <Section kicker={d.kicker} title={d.title} lead={d.lead}>
      <div className="mx-auto max-w-xl space-y-3">
        <div className="rounded-3xl bg-gradient-to-br from-brand to-brand-dark p-6 text-white">
          <p className="text-sm font-semibold text-white/70">🏁 {d.ultimate}</p>
          <p className="mt-1 text-xl font-bold">{d.ultimateEx}</p>
        </div>
        <p className="text-center text-2xl text-brand/50">↑</p>
        <div className="rounded-3xl border-2 border-brand/30 bg-white p-6">
          <p className="text-sm font-semibold text-brand">📅 {d.week}</p>
          <p className="mt-1 text-lg font-bold">{d.weekEx}</p>
        </div>
        <p className="text-center text-2xl text-brand/50">↑</p>
        <div className="rounded-3xl bg-soft p-6">
          <p className="text-sm font-semibold text-sub">✍️ {d.action}</p>
          <ul className="mt-2 space-y-1">
            {d.actionEx.map((a) => (
              <li key={a} className="flex gap-2">
                <span className="text-mute">☐</span>
                {a}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}

function Compare({ locale }: { locale: Locale }) {
  const d = tm(locale).compare;
  return (
    <Section kicker={d.kicker} title={d.title} tint>
      <div className="overflow-x-auto rounded-3xl bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
        <table className="w-full min-w-[640px] text-left">
          <thead>
            <tr className="border-b border-line text-sm">
              {d.cols.map((c, i) => (
                <th key={i} className={`px-5 py-4 font-semibold ${i === 3 ? "bg-brand/5 text-brand" : "text-mute"}`}>{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {d.rows.map((r) => (
              <tr key={r[0]} className="border-b border-line last:border-0">
                {r.map((c, i) => (
                  <td key={i} className={`px-5 py-4 ${i === 0 ? "font-semibold" : "text-sub"} ${i === 3 ? "bg-brand/5 font-semibold text-ink" : ""}`}>
                    {c}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-center text-sm text-mute">{d.note}</p>
    </Section>
  );
}

function Principles({ locale }: { locale: Locale }) {
  const d = tm(locale).principles;
  return (
    <Section id="principles" kicker={d.kicker} title={d.title} lead={d.lead}>
      <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {PRINCIPLES.map((p, i) => (
          <li key={p.id} className="rounded-2xl border border-line p-5">
            <p className="text-sm font-bold text-brand">{String(i + 1).padStart(2, "0")}</p>
            <p className="mt-1 font-semibold leading-snug">{p[locale].title}</p>
          </li>
        ))}
      </ol>
      <div className="mt-8 text-center">
        <Link href="/principles" className="font-semibold text-brand hover:underline">{d.link} →</Link>
      </div>
    </Section>
  );
}

function Pricing({ locale }: { locale: Locale }) {
  const d = tm(locale).pricing;
  return (
    <Section id="pricing" kicker={d.kicker} title={d.title} lead={d.lead} tint>
      <div className="mx-auto grid max-w-3xl items-start gap-5 md:grid-cols-[1.4fr_1fr]">
        <div className="rounded-3xl border-2 border-brand bg-white p-8 shadow-[0_20px_60px_-25px_rgba(27,100,218,0.45)]">
          <p className="text-lg font-bold text-brand">{d.planName}</p>
          <p className="mt-3 flex items-end gap-1">
            <span className="text-5xl font-extrabold">${PRO_PLAN.priceUsd}</span>
            <span className="mb-1.5 text-sub">{d.perMonth}</span>
          </p>
          <p className="mt-2 text-sm text-mute">{d.priceNote}</p>
          <ul className="mt-6 space-y-2.5">
            {d.features.map((f) => (
              <li key={f} className="flex gap-2">
                <span className="text-brand">✓</span>
                {f}
              </li>
            ))}
          </ul>
          <Link href="/login" className="btn-primary mt-8 w-full py-4">{d.cta}</Link>
        </div>
        <div className="rounded-3xl border border-dashed border-line bg-white p-7">
          <p className="text-sm font-semibold text-mute">{d.soonTitle}</p>
          <p className="mt-2 font-semibold">🎙️ {d.soon}</p>
        </div>
      </div>
    </Section>
  );
}

function Faq({ locale }: { locale: Locale }) {
  const d = tm(locale).faq;
  return (
    <section id="faq" className="scroll-mt-16 px-5 py-20 sm:py-24">
      <div className="mx-auto max-w-3xl">
        <h2 className="text-center text-3xl font-bold">{d.title}</h2>
        <div className="mt-10 divide-y divide-line border-y border-line">
          {d.items.map((x) => (
            <details key={x.q} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold">
                {x.q}
                <span className="text-mute transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 leading-relaxed text-sub">{x.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
