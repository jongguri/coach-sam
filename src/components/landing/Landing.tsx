import Link from "next/link";
import { PRO_PLAN } from "@/lib/billing/plans";
import { PRINCIPLES } from "@/lib/coach/principles";
import { tm } from "@/lib/i18n-marketing";
import type { Locale } from "@/lib/types";
import { IconArrowUpRight, IconCheck, IconChevron, IconMemory, IconPlus, IconQuestion, IconRhythm, IconTarget } from "./Icons";
import { LocaleSwitch } from "./LocaleSwitch";
import { GoalStart } from "./GoalStart";
import { MobileMenu } from "./MobileMenu";
import { Reveal } from "./Reveal";
import { CoachesStrip } from "./CoachesStrip";
import { COACHES } from "@/lib/coaches";
import Image from "next/image";
import { Sunrise } from "./Sunrise";
import { Wordmark } from "@/components/Wordmark";
import { HtmlLang } from "@/components/HtmlLang";

/**
 * 로그인하지 않은 방문자에게 보이는 공개 소개 페이지.
 * 디자인 방향: 에디토리얼 럭셔리(a16z 결). 와인과 에스프레소의 어두운 면, 크림 종이 바탕,
 * SUIT 굵은 대형 제목, 황동 장식선, 넉넉한 여백과 헤어라인 구분선.
 * 읽기: 본문은 보통 굵기(400)와 충분한 대비(밝은 면 text-sub, 어두운 면 paper/80 이상)로 써요.
 */
export function Landing({ locale, fromYoutube = false, paymentsLive = false }: { locale: Locale; fromYoutube?: boolean; paymentsLive?: boolean }) {
  return (
    <div className="bg-paper text-ink">
      <HtmlLang locale={locale} />
      <main>
        <Hero locale={locale} fromYoutube={fromYoutube} />
        <Statement locale={locale} />
        <Dialog locale={locale} />
        <Method locale={locale} />
        <Week locale={locale} />
        <Showcase locale={locale} />
        <Compare locale={locale} />
        <Principles locale={locale} />
        <Pricing locale={locale} paymentsLive={paymentsLive} />
        <Faq locale={locale} />
        <FinalCta locale={locale} />
      </main>
      <Footer locale={locale} />
    </div>
  );
}

const wrap = "mx-auto w-full max-w-[1240px] px-6 sm:px-10";

function Kicker({ children, dark = false, center = false }: { children: React.ReactNode; dark?: boolean; center?: boolean }) {
  return (
    <p className={`flex items-center gap-3 text-[13px] font-medium tracking-[0.01em] ${center ? "justify-center" : ""} ${dark ? "text-brass" : "text-brand"}`}>
      <span className={`h-px w-6 ${dark ? "bg-brass/60" : "bg-brand/40"}`} />
      {children}
    </p>
  );
}

function H2({ children, dark = false, className = "" }: { children: React.ReactNode; dark?: boolean; className?: string }) {
  return (
    <h2
      className={`font-display mt-5 text-[2rem] font-bold leading-[1.22] text-balance sm:text-[2.8rem] lg:text-[3.2rem] ${dark ? "text-paper" : "text-ink"} ${className}`}
    >
      {children}
    </h2>
  );
}

function PillCta({ href, children, tone = "light", className = "" }: { href: string; children: React.ReactNode; tone?: "light" | "dark"; className?: string }) {
  const light = tone === "light";
  return (
    <Link
      href={href}
      className={`group inline-flex items-center gap-4 rounded-full py-1.5 pr-1.5 pl-7 text-[16px] font-medium transition-[background-color,transform] duration-500 ease-out-quint active:scale-[0.98] ${
        light ? "bg-paper text-ink hover:bg-white" : "bg-ink text-paper hover:bg-wine"
      } ${className}`}
    >
      {children}
      <span
        className={`flex h-10 w-10 items-center justify-center rounded-full transition-transform duration-500 ease-out-quint group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
          light ? "bg-ink text-paper" : "bg-brass text-ink"
        }`}
      >
        <IconArrowUpRight className="h-[18px] w-[18px]" />
      </span>
    </Link>
  );
}

function Nav({ locale }: { locale: Locale }) {
  const d = tm(locale).nav;
  const items = [
    { href: "#method", label: d.how },
    { href: "#principles", label: d.principles },
    { href: "#pricing", label: d.pricing },
    { href: "#faq", label: d.faq },
  ];
  return (
    <header className="absolute inset-x-0 top-0 z-30 text-paper">
      <div className={`${wrap} grid h-20 grid-cols-[1fr_auto_1fr] items-center gap-4`}>
        <div className="flex items-center">
          <MobileMenu items={items} login={d.login} start={d.start} />
          <nav className="hidden items-center gap-7 text-[14px] text-paper/80 md:flex">
            {items.map((it) => (
              <a key={it.href} href={it.href} className="transition-colors hover:text-paper">
                {it.label}
              </a>
            ))}
          </nav>
        </div>
        <Link href="/" aria-label="FounderCoach" className="justify-self-center">
          <Wordmark className="text-[17px] sm:text-[19px]" />
        </Link>
        <div className="flex items-center justify-end gap-3 sm:gap-5">
          <div className="hidden sm:block">
            <LocaleSwitch locale={locale} dark />
          </div>
          <Link href="/login" className="text-[14px] text-paper/75 transition-colors hover:text-paper">
            {d.login}
          </Link>
          <Link
            href="/login"
            className="hidden rounded-full border border-paper/30 px-4 py-2 text-[14px] transition-colors hover:border-paper hover:bg-paper hover:text-ink md:inline-flex"
          >
            {d.start}
          </Link>
        </div>
      </div>
    </header>
  );
}

function Hero({ locale, fromYoutube }: { locale: Locale; fromYoutube: boolean }) {
  const d = tm(locale);
  return (
    <section className="grain on-dark relative isolate flex min-h-[100dvh] flex-col overflow-hidden bg-wine text-paper">
      <Nav locale={locale} />
      <Sunrise className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[62%] w-full sm:h-[68%]" />
      <div className={`${wrap} flex flex-1 flex-col items-center pt-22 pb-14 text-center sm:pt-36 sm:pb-40`}>
        {/* 폰: 제목 → 코치(누구인지, AI 분신이라는 것) → 목표 입력 → 설명. 넓은 화면: 제목 → 설명 → 코치 → 입력. */}
        <div className="animate-rise order-1">
          <Kicker dark center>{fromYoutube ? d.hero.fromYoutube : d.hero.eyebrow}</Kicker>
        </div>
        <h1
          className="font-display animate-rise order-2 mt-6 max-w-[15ch] text-[2.2rem] leading-[1.16] font-bold tracking-[-0.05em] text-balance min-[400px]:text-[2.55rem] sm:mt-8 sm:max-w-none sm:text-[4rem] lg:text-[4.6rem]"
          style={{ animationDelay: "120ms" }}
        >
          <span className="block">{d.hero.title1}</span>
          <span className="block">{d.hero.title2}</span>
        </h1>
        <p
          className="animate-rise order-5 mt-10 max-w-[36rem] text-[16px] leading-[1.8] text-paper/80 sm:order-3 sm:mt-7 sm:text-[17px]"
          style={{ animationDelay: "240ms" }}
        >
          {d.hero.lead}
        </p>
        <CoachesStrip
          locale={locale}
          caption={d.hero.coachesCaption}
          note={d.hero.coachesNote}
          twin={d.hero.twin}
          className="animate-rise order-3 mt-6 sm:order-4 sm:mt-11"
        />
        <div className="animate-rise order-4 mt-7 flex w-full flex-col items-center sm:order-5 sm:mt-11" style={{ animationDelay: "200ms" }}>
          <GoalStart label={d.hero.inputLabel} placeholder={d.hero.inputPh} cta={d.hero.inputCta} note={d.hero.inputNote} error={d.hero.inputError} />
          <Link
            href="/principles"
            className="mt-6 inline-flex min-h-11 items-center text-[14px] text-paper/75 underline decoration-paper/35 underline-offset-[7px] transition-colors hover:text-paper hover:decoration-paper"
          >
            {d.hero.secondary}
          </Link>
        </div>
      </div>
    </section>
  );
}

function Statement({ locale }: { locale: Locale }) {
  const d = tm(locale).problem;
  return (
    <section className="py-28 sm:py-40">
      <div className={wrap}>
        <Reveal className="mx-auto max-w-3xl text-center">
          <Kicker center>{d.kicker}</Kicker>
          <H2>{d.title}</H2>
        </Reveal>
        <div className="mt-20 grid gap-12 md:grid-cols-3 md:gap-10">
          {d.items.map((x, i) => (
            <Reveal key={x.t} delay={i * 120} className="border-t border-ink/80 pt-7">
              <h3 className="font-display text-[1.45rem] leading-snug font-semibold">{x.t}</h3>
              <p className="mt-4 text-[16px] leading-[1.85] text-sub">{x.d}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Dialog({ locale }: { locale: Locale }) {
  const d = tm(locale);
  return (
    <section className="grain on-dark relative overflow-hidden bg-ink py-28 text-paper sm:py-36">
      <div className={`${wrap} relative grid gap-16 lg:grid-cols-12 lg:items-center`}>
        <Reveal className="lg:col-span-5">
          <Kicker dark>{d.dialog.kicker}</Kicker>
          <H2 dark>{d.dialog.title}</H2>
          <p className="mt-7 text-[16px] leading-[1.85] text-paper/80">{d.dialog.lead}</p>
          <dl className="mt-12 border-t border-paper/15">
            <div className="flex items-baseline justify-between gap-6 border-b border-paper/15 py-5">
              <dt className="text-[13px] text-paper/75">{d.hero.goalLabel}</dt>
              <dd className="font-display text-right text-[17px] font-medium">{d.hero.goal}</dd>
            </div>
            <div className="border-b border-paper/15 py-5">
              <div className="flex items-baseline justify-between gap-6 text-[13px] text-paper/75">
                <span>{d.hero.goalNow}</span>
                <span className="font-display text-[22px] text-brass">31%</span>
              </div>
              <div className="mt-3 h-px w-full bg-paper/15">
                <div className="h-px w-[31%] bg-brass" />
              </div>
            </div>
            <div className="flex items-baseline justify-between gap-6 border-b border-paper/15 py-5">
              <dt className="text-[13px] text-paper/75">{d.hero.weekLabel}</dt>
              <dd className="font-display text-right text-[17px] font-medium">{d.hero.week}</dd>
            </div>
          </dl>
        </Reveal>
        <Reveal delay={150} className="lg:col-span-6 lg:col-start-7">
          <div className="rounded-[30px] bg-paper/[0.06] p-2 ring-1 ring-paper/10">
            <div className="rounded-[24px] bg-paper p-5 text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] sm:p-7">
              <div className="flex items-center gap-3 border-b border-line pb-5">
                <Image src={COACHES[0].photo} alt={COACHES[0].name[locale]} width={80} height={80} className="h-10 w-10 shrink-0 rounded-full object-cover" />
                <div className="min-w-0">
                  <p className="font-medium">{d.chat.title}</p>
                  <p className="text-[12px] text-mute">{d.chat.status}</p>
                </div>
              </div>
              <div className="space-y-3 pt-6">
                {d.chat.msgs.map((m, i) => (
                  <div key={i} className={`flex ${m.me ? "justify-end" : "justify-start"}`}>
                    <p
                      className={`max-w-[85%] rounded-[20px] px-4 py-3 text-[14.5px] leading-relaxed ${
                        m.me ? "rounded-br-md bg-ink text-paper" : "rounded-bl-md bg-soft text-ink"
                      }`}
                    >
                      {m.text}
                    </p>
                  </div>
                ))}
              </div>
              <p className="mt-6 flex items-center gap-2.5 border-t border-line pt-5 text-[13px] text-sub">
                <IconCheck className="h-4 w-4 shrink-0 text-brand" />
                {d.chat.note}
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

const PILLAR_ICONS = [IconTarget, IconQuestion, IconMemory, IconRhythm];

function Method({ locale }: { locale: Locale }) {
  const d = tm(locale).pillars;
  return (
    <section id="method" className="scroll-mt-6 py-28 sm:py-40">
      <div className={wrap}>
        <Reveal className="max-w-3xl">
          <Kicker>{d.kicker}</Kicker>
          <H2>{d.title}</H2>
        </Reveal>
        <div className="mt-16 border-b border-line sm:mt-20">
          {d.items.map((x, i) => {
            const Icon = PILLAR_ICONS[i];
            return (
              <Reveal key={x.t} className="grid gap-5 border-t border-line py-10 sm:py-12 lg:grid-cols-12 lg:gap-8">
                <span className="font-display text-[3.4rem] leading-none font-extralight text-brass lg:col-span-1 lg:text-[4.4rem]">{i + 1}</span>
                <div className="flex items-start gap-4 lg:col-span-5 lg:pt-2">
                  <h3 className="font-display text-[1.65rem] leading-snug font-semibold sm:text-[2rem]">{x.t}</h3>
                  <Icon className="mt-2 h-6 w-6 shrink-0 text-brand" />
                </div>
                <p className="text-[16px] leading-[1.9] text-sub lg:col-span-5 lg:col-start-8 lg:pt-3">{x.d}</p>
              </Reveal>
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
    <section className="bg-soft py-28 sm:py-36">
      <div className={wrap}>
        <Reveal className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Kicker>{d.kicker}</Kicker>
            <H2>{d.title}</H2>
          </div>
          <p className="text-[16px] leading-[1.85] text-sub lg:col-span-4 lg:col-start-9">{d.lead}</p>
        </Reveal>
        <ol className="mt-16 grid gap-12 sm:grid-cols-2 sm:mt-20 lg:grid-cols-4 lg:gap-10">
          {d.steps.map((s, i) => (
            <Reveal as="li" key={s.t} delay={i * 110}>
              <div className="flex items-center gap-3">
                <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${i === 0 ? "bg-brand" : "border border-brand"}`} />
                <span className="h-px flex-1 bg-ink/20" />
              </div>
              <p className="mt-6 text-[13px] font-medium text-brand">{s.day}</p>
              <h3 className="font-display mt-2 text-[1.35rem] leading-snug font-semibold">{s.t}</h3>
              <p className="mt-3 text-[15px] leading-[1.85] text-sub">{s.d}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Showcase({ locale }: { locale: Locale }) {
  const d = tm(locale).showcase;
  return (
    <section className="py-28 sm:py-40">
      <div className={`${wrap} grid gap-16 lg:grid-cols-12 lg:items-center`}>
        <Reveal className="lg:col-span-5">
          <Kicker>{d.kicker}</Kicker>
          <H2>{d.title}</H2>
          <p className="mt-7 text-[16px] leading-[1.85] text-sub">{d.lead}</p>
          <ul className="mt-10 border-t border-line">
            {d.points.map((p) => (
              <li key={p} className="flex gap-3 border-b border-line py-4 text-[15px]">
                <IconCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
                {p}
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={150} className="lg:col-span-6 lg:col-start-7">
          <div className="rounded-[30px] bg-soft p-2 ring-1 ring-line">
            <div className="rounded-[24px] bg-white shadow-[0_40px_80px_-50px_rgba(23,18,14,0.45)]">
              <div className="flex items-center justify-between gap-3 border-b border-line px-6 py-5 sm:px-8">
                <span className="font-display text-[1.15rem] font-semibold">{d.docTitle}</span>
                <span className="text-[12px] text-mute">{d.docUpdated}</span>
              </div>
              <dl>
                {d.rows.map((r, i) => (
                  <div
                    key={r.k}
                    className={`grid gap-1.5 px-6 py-6 sm:grid-cols-[7rem_1fr] sm:gap-6 sm:px-8 ${i > 0 ? "border-t border-line" : ""}`}
                  >
                    <dt className="text-[13px] text-mute">{r.k}</dt>
                    <dd className="font-display text-[16px] leading-[1.75]">{r.v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Compare({ locale }: { locale: Locale }) {
  const d = tm(locale).compare;
  return (
    <section className="border-t border-line py-28 sm:py-36">
      <div className={wrap}>
        <Reveal className="max-w-3xl">
          <Kicker>{d.kicker}</Kicker>
          <H2>{d.title}</H2>
        </Reveal>
        <Reveal className="mt-14 overflow-x-auto sm:mt-16">
          <table className="w-full min-w-[700px] border-collapse text-left">
            <thead>
              <tr>
                {d.cols.map((c, i) => (
                  <th
                    key={i}
                    scope="col"
                    className={`px-5 pb-5 text-[13px] font-medium ${
                      i === 3 ? "font-deco rounded-t-[20px] bg-wine pt-6 text-[15px] tracking-[0.2em] text-paper uppercase" : "text-mute"
                    }`}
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
                      <th key={i} scope="row" className="font-display px-5 py-6 text-[16px] font-semibold">
                        {c}
                      </th>
                    ) : (
                      <td
                        key={i}
                        className={`px-5 py-6 text-[15px] ${
                          i === 3
                            ? `border-t border-paper/10 bg-wine text-paper ${ri === d.rows.length - 1 ? "rounded-b-[20px]" : ""}`
                            : "text-sub"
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
        </Reveal>
        <p className="mt-8 max-w-3xl text-[13px] leading-relaxed text-mute">{d.note}</p>
      </div>
    </section>
  );
}

function Principles({ locale }: { locale: Locale }) {
  const d = tm(locale).principles;
  return (
    <section id="principles" className="grain on-dark relative scroll-mt-6 overflow-hidden bg-wine py-28 text-paper sm:py-40">
      <div className={`${wrap} relative`}>
        <Reveal className="mx-auto max-w-3xl text-center">
          <Kicker dark center>{d.kicker}</Kicker>
          <H2 dark>{d.title}</H2>
          <p className="mx-auto mt-7 max-w-2xl text-[16px] leading-[1.85] text-paper/80">{d.lead}</p>
        </Reveal>
        <ol className="mx-auto mt-16 grid max-w-5xl gap-x-14 sm:mt-20 md:grid-cols-2">
          {PRINCIPLES.map((p, i) => (
            <li key={p.id} className="border-t border-paper/15 last:border-b md:[&:nth-last-child(2)]:border-b">
              <Link href="/principles" className="group flex items-center gap-6 py-6">
                <span className="font-display w-7 shrink-0 text-[1.6rem] leading-none font-extralight text-brass">{i + 1}</span>
                <span className="font-display flex-1 text-[17px] leading-snug font-medium sm:text-[18px]">{p[locale].title}</span>
                <IconChevron className="h-4 w-4 shrink-0 text-paper/60 transition-transform duration-500 ease-out-quint group-hover:translate-x-1 group-hover:text-paper" />
              </Link>
            </li>
          ))}
        </ol>
        <div className="mt-14 text-center">
          <Link
            href="/principles"
            className="text-[15px] text-paper/75 underline decoration-paper/25 underline-offset-[7px] transition-colors hover:text-paper hover:decoration-paper"
          >
            {d.link}
          </Link>
        </div>
      </div>
    </section>
  );
}

function Pricing({ locale, paymentsLive }: { locale: Locale; paymentsLive: boolean }) {
  const d = tm(locale).pricing;
  return (
    <section id="pricing" className="scroll-mt-6 py-28 sm:py-40">
      <div className={`${wrap} grid gap-16 lg:grid-cols-12 lg:items-center`}>
        <Reveal className="lg:col-span-5">
          <Kicker>{d.kicker}</Kicker>
          <H2>{d.title}</H2>
          <p className="mt-7 text-[16px] leading-[1.85] text-sub">{d.lead}</p>
          {!paymentsLive && (
            <p role="note" className="mt-5 rounded-2xl border border-brand/25 bg-brand-soft px-4 py-3 text-[14px] leading-relaxed text-ink">
              {d.notLive}
            </p>
          )}
          <div className="mt-12 border-t border-line pt-6">
            <p className="text-[13px] font-medium text-brand">{d.voiceTitle}</p>
            <p className="font-display mt-1.5 text-[17px] font-medium">{d.voice}</p>
          </div>
        </Reveal>
        <Reveal delay={150} className="lg:col-span-6 lg:col-start-7">
          <div className="rounded-[34px] bg-soft p-2 ring-1 ring-line">
            <div className="grain on-dark relative overflow-hidden rounded-[28px] bg-ink p-8 text-paper sm:p-12">
              <div className="relative">
                <div className="flex items-center justify-between gap-4">
                  <Wordmark className="text-[14px] text-brass" />
                  <span className="rounded-full border border-paper/20 px-3 py-1 text-[12px] text-paper/70">{d.planName}</span>
                </div>
                <p className="mt-10 flex items-end gap-3">
                  <span className="font-display text-[5rem] leading-[0.9] font-bold tracking-[-0.06em]">${PRO_PLAN.priceUsd}</span>
                  <span className="mb-2 text-paper/75">{d.perMonth}</span>
                </p>
                <p className="mt-4 text-[13px] text-paper/70">{d.priceNote}</p>
                <ul className="mt-10 border-t border-paper/15">
                  {d.features.map((f) => (
                    <li key={f} className="flex gap-3 border-b border-paper/10 py-3.5 text-[15px] text-paper/85">
                      <IconCheck className="mt-0.5 h-5 w-5 shrink-0 text-brass" />
                      {f}
                    </li>
                  ))}
                </ul>
                <PillCta href="/login" className="mt-10 w-full justify-between">
                  {paymentsLive ? d.cta : d.ctaFree}
                </PillCta>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Faq({ locale }: { locale: Locale }) {
  const d = tm(locale).faq;
  return (
    <section id="faq" className="scroll-mt-6 border-t border-line py-28 sm:py-36">
      <div className={`${wrap} grid gap-12 lg:grid-cols-12`}>
        <div className="lg:col-span-4">
          <H2 className="!mt-0">{d.title}</H2>
        </div>
        <div className="border-b border-ink/80 lg:col-span-8">
          {d.items.map((x) => (
            <details key={x.q} className="group border-t border-ink/80">
              <summary className="font-display flex cursor-pointer list-none items-center justify-between gap-6 py-7 text-[1.15rem] font-semibold sm:text-[1.3rem] [&::-webkit-details-marker]:hidden">
                {x.q}
                <IconPlus className="h-5 w-5 shrink-0 text-brand transition-transform duration-500 ease-out-quint group-open:rotate-45" />
              </summary>
              <p className="max-w-2xl pb-8 text-[16px] leading-[1.9] text-sub">{x.a}</p>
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
    <section className="grain on-dark relative isolate overflow-hidden bg-ink pt-32 pb-48 text-paper sm:pt-40 sm:pb-64">
      <Sunrise animate={false} className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[75%] w-full opacity-80" />
      <Reveal className={`${wrap} flex flex-col items-center text-center`}>
        <h2 className="font-display max-w-4xl text-[2.1rem] leading-[1.2] font-bold tracking-[-0.05em] text-balance sm:text-[3.4rem] lg:text-[3.9rem]">
          {d.title}
        </h2>
        <p className="mt-7 text-[16px] text-paper/80 sm:text-[17px]">{d.lead}</p>
        <PillCta href="/login" className="mt-11">
          {d.cta}
        </PillCta>
      </Reveal>
    </section>
  );
}

function Footer({ locale }: { locale: Locale }) {
  const d = tm(locale).footer;
  return (
    <footer className="on-dark bg-ink text-paper">
      <div className={`${wrap} border-t border-paper/10 py-14`}>
        <div className="flex flex-col gap-10 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Wordmark className="text-[22px]" />
            <p className="font-display mt-3 text-[15px] text-paper/75">{d.tagline}</p>
          </div>
          <div className="flex items-center gap-7 text-[13px] text-paper/75">
            <Link href="/principles" className="hover:text-paper">{d.principles}</Link>
            <Link href="/login" className="hover:text-paper">{d.login}</Link>
            <LocaleSwitch locale={locale} dark />
          </div>
        </div>
        <p className="mt-12 text-[12px] text-paper/60">© {new Date().getFullYear()} FounderCoach</p>
      </div>
    </footer>
  );
}
