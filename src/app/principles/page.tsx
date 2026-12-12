import Link from "next/link";
import { Suspense } from "react";
import { Loading } from "@/components/Loading";
import { Header } from "@/components/Header";
import { Reveal } from "@/components/landing/Reveal";
import { Sunrise } from "@/components/landing/Sunrise";
import { IconArrowUpRight } from "@/components/landing/Icons";
import { PrincipleGlyph } from "@/components/principles/PrincipleGlyph";
import { PrinciplesCompass } from "@/components/principles/PrinciplesCompass";
import { PrinciplesNav } from "@/components/principles/PrinciplesNav";
import { getUser } from "@/lib/supabase/server";
import { PRINCIPLES } from "@/lib/coach/principles";
import { t } from "@/lib/i18n";
import { requestLocale } from "@/lib/locale";

export default function PrinciplesPage() {
  return (
    <Suspense fallback={<Loading />}>
      <Principles />
    </Suspense>
  );
}

const wrap = "mx-auto w-full max-w-[1240px] px-5 sm:px-10";

/** 원칙 안에 이미 적혀 있는 코치의 질문을 대화 말풍선으로 보여줘요. (원칙 id → 실천 문장 번호) */
const ASK_FROM: Record<string, number> = { "goal-ladder": 2, "session-agreement": 0, awareness: 0 };
function askOf(id: string, practice: string[]) {
  const i = ASK_FROM[id];
  if (i === undefined) return null;
  return practice[i]?.match(/'([^']+)'/)?.[1] ?? null;
}

/** "3. Establishes ... · 8. Facilitates ..." 에서 ICF 역량 번호만 뽑아요. */
function icfNumbers(icf: string) {
  return [...icf.matchAll(/(\d)\.\s/g)].map((m) => Number(m[1]));
}

const pad = (i: number) => String(i + 1).padStart(2, "0");

async function Principles() {
  const { supabase, user } = await getUser();
  const { data } = user ? await supabase.from("profiles").select("locale").eq("id", user.id).maybeSingle() : { data: null };
  const locale = await requestLocale(data?.locale);
  const d = t(locale).principles;
  const items = PRINCIPLES.map((p, i) => ({ id: p.id, n: pad(i), title: p[locale].title }));

  return (
    <>
      <Header locale={locale} signedIn={Boolean(user)} />
      <main className="bg-paper text-ink">
        {/* 1. 첫 화면: 제목 + 원칙 나침반 */}
        <section className="grain relative isolate overflow-hidden bg-wine text-paper">
          <div className={`${wrap} grid items-center gap-10 pt-14 pb-16 sm:pt-20 sm:pb-24 lg:grid-cols-12 lg:gap-8 lg:pt-24 lg:pb-28`}>
            <div className="lg:col-span-6">
              <p className="animate-rise flex items-center gap-3 text-[13px] font-medium tracking-[0.01em] text-brass">
                <span className="h-px w-6 bg-brass/60" />
                {d.kicker}
              </p>
              <h1
                className="font-display animate-rise mt-6 text-[2.4rem] leading-[1.14] font-bold tracking-[-0.05em] text-balance min-[400px]:text-[2.75rem] sm:text-[4rem] lg:text-[4.4rem]"
                style={{ animationDelay: "120ms" }}
              >
                <span className="block">{d.heroTitle1}</span>
                <span className="block text-brass">{d.heroTitle2}</span>
              </h1>
              <p className="animate-rise mt-7 max-w-[34rem] text-[16px] leading-[1.85] font-light text-paper/70 sm:text-[17px]" style={{ animationDelay: "240ms" }}>
                {d.lead}
              </p>
            </div>
            <div className="animate-rise mx-auto w-full max-w-[340px] sm:max-w-[420px] lg:col-span-5 lg:col-start-8 lg:max-w-none" style={{ animationDelay: "200ms" }}>
              <PrinciplesCompass items={items} center={d.compassCenter} className="h-auto w-full" />
            </div>
          </div>
          <div className={`${wrap} pb-10 sm:pb-14`}>
            <dl className="grid grid-cols-3 border-t border-paper/15">
              {d.stats.map((s, i) => (
                <div key={i} className={`pt-6 pr-3 ${i > 0 ? "border-l border-paper/15 pl-4 sm:pl-8" : ""}`}>
                  <dt className="sr-only">{s.l}</dt>
                  <dd className="font-display text-[2rem] leading-none font-light text-brass sm:text-[3rem]">{s.n}</dd>
                  <dd className="mt-3 text-[12px] leading-snug text-paper/60 sm:text-[14px]">{s.l}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* 2. 원칙 여덟 장 */}
        <div className="relative">
          <PrinciplesNav items={items} label={d.toc} variant="chips" />
          <div className={`${wrap} lg:grid lg:grid-cols-12 lg:gap-8`}>
            <aside className="hidden lg:col-span-3 lg:block">
              <PrinciplesNav items={items} label={d.toc} variant="rail" />
            </aside>
            <ol className="lg:col-span-9">
              {PRINCIPLES.map((p, i) => {
                const c = p[locale];
                const ask = askOf(p.id, c.practice);
                return (
                  <li key={p.id} id={p.id} className="scroll-mt-32 border-b border-line py-16 last:border-b-0 sm:py-24 lg:scroll-mt-20">
                    <Reveal>
                      <div className="flex items-start justify-between gap-6">
                        <div>
                          <p className="text-[13px] font-medium text-brand">
                            {d.principleLabel} {pad(i)}
                          </p>
                          <span
                            aria-hidden="true"
                            className="font-display mt-2 block text-[5.5rem] leading-[0.85] font-extralight tracking-[-0.06em] text-transparent sm:text-[8.5rem]"
                            style={{ WebkitTextStroke: "1.2px var(--color-brass)" }}
                          >
                            {pad(i)}
                          </span>
                        </div>
                        <div className="grain relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-[22px] bg-wine text-brass sm:h-32 sm:w-32 sm:rounded-[28px]">
                          <PrincipleGlyph id={p.id} className="h-14 w-14 sm:h-[4.5rem] sm:w-[4.5rem]" />
                        </div>
                      </div>
                      <h2 className="font-display mt-8 text-[1.9rem] leading-[1.2] font-bold text-balance sm:text-[2.7rem]">{c.title}</h2>
                      <p className="mt-6 border-l-2 border-brass pl-5 text-[17px] leading-[1.8] text-sub sm:text-[19px]">{c.summary}</p>
                    </Reveal>

                    {ask && (
                      <Reveal delay={100} className="mt-10 max-w-xl">
                        <p className="mb-3 text-[12px] font-medium tracking-[0.08em] text-mute">{d.askLabel}</p>
                        <div className="flex items-end gap-3">
                          <span aria-hidden="true" className="font-deco flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-wine text-[11px] text-brass">
                            CS
                          </span>
                          <p className="rounded-[20px] rounded-bl-md bg-ink px-5 py-3.5 text-[15.5px] leading-relaxed text-paper shadow-[0_24px_50px_-30px_rgba(23,18,14,0.6)]">
                            {ask}
                          </p>
                        </div>
                      </Reveal>
                    )}

                    <Reveal delay={150} className="mt-10 rounded-[24px] bg-white/70 p-2 ring-1 ring-line">
                      <div className="rounded-[18px] bg-white px-5 py-2 sm:px-7">
                        <p className="border-b border-line py-4 text-[12px] font-medium tracking-[0.08em] text-mute">{d.practiceLabel}</p>
                        <ol>
                          {c.practice.map((x, j) => (
                            <li key={j} className={`flex gap-4 py-5 ${j > 0 ? "border-t border-line" : ""}`}>
                              <span className="font-display mt-0.5 w-6 shrink-0 text-[15px] text-brand">{j + 1}</span>
                              <span className="text-[15.5px] leading-[1.8]">{x}</span>
                            </li>
                          ))}
                        </ol>
                      </div>
                    </Reveal>

                    <p className="mt-6 flex flex-wrap items-center gap-2 text-[12px] text-mute">
                      <span>{d.basis}</span>
                      {icfNumbers(p.icf).map((n) => (
                        <span key={n} className="rounded-full border border-line px-2.5 py-1">
                          ICF {n} · {d.icfNames[n - 1]}
                        </span>
                      ))}
                    </p>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>

        {/* 3. ICF 핵심 역량과의 연결 */}
        <section className="bg-soft py-20 sm:py-28">
          <div className={wrap}>
            <Reveal className="max-w-3xl">
              <p className="flex items-center gap-3 text-[13px] font-medium text-brand">
                <span className="h-px w-6 bg-brand/40" />
                {d.icfKicker}
              </p>
              <h2 className="font-display mt-5 text-[1.9rem] leading-[1.22] font-bold text-balance sm:text-[2.6rem]">{d.icfTitle}</h2>
              <p className="mt-5 text-[16px] leading-[1.85] font-light text-sub">{d.icfLead}</p>
            </Reveal>
            <Reveal delay={120} className="mt-12 rounded-[24px] bg-white p-4 ring-1 ring-line sm:p-8">
              <div className="grid grid-cols-8 gap-y-0 md:grid-cols-[minmax(0,2.4fr)_repeat(8,minmax(0,1fr))]">
                <div className="hidden md:block" />
                {d.icfNames.map((name, k) => (
                  <div key={k} className="flex flex-col items-center gap-1.5 pb-4 text-center">
                    <span className="font-display text-[15px] text-brand">{k + 1}</span>
                    <span className="hidden text-[11.5px] leading-tight text-mute md:block">{name}</span>
                  </div>
                ))}
                {PRINCIPLES.map((p, i) => {
                  const ns = icfNumbers(p.icf);
                  return (
                    <div key={p.id} className="contents">
                      <a href={`#${p.id}`} className="col-span-8 border-t border-line pt-3 text-[13.5px] leading-snug hover:text-brand md:col-span-1 md:py-3.5 md:pr-4 md:text-[14.5px]">
                        <span className="font-display mr-2 text-brass">{pad(i)}</span>
                        {p[locale].title}
                      </a>
                      {d.icfNames.map((_, k) => {
                        const on = ns.includes(k + 1);
                        return (
                          <div key={k} className="flex items-center justify-center py-3 md:border-t md:border-line">
                            <span
                              className={`block rounded-full ${on ? "h-3.5 w-3.5 bg-wine ring-4 ring-brass/25" : "h-1.5 w-1.5 bg-line"}`}
                              aria-label={on ? `ICF ${k + 1}` : undefined}
                            />
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
              <ol className="mt-6 grid grid-cols-2 gap-x-4 gap-y-1.5 border-t border-line pt-5 text-[12px] text-mute md:hidden">
                {d.icfNames.map((name, k) => (
                  <li key={k}>
                    <span className="font-display mr-1.5 text-brand">{k + 1}</span>
                    {name}
                  </li>
                ))}
              </ol>
            </Reveal>
          </div>
        </section>

        {/* 4. 마무리 */}
        <section className="grain relative isolate overflow-hidden bg-ink pt-24 pb-40 text-paper sm:pt-32 sm:pb-52">
          <Sunrise animate={false} className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[75%] w-full opacity-80" />
          <Reveal className={`${wrap} flex flex-col items-center text-center`}>
            <h2 className="font-display max-w-3xl text-[2rem] leading-[1.2] font-bold tracking-[-0.05em] text-balance sm:text-[3.2rem]">{d.ctaTitle}</h2>
            <p className="mt-6 text-[16px] font-light text-paper/65 sm:text-[17px]">{d.ctaLead}</p>
            <Link
              href={user ? "/" : "/login"}
              className="group mt-10 inline-flex items-center gap-4 rounded-full bg-paper py-1.5 pr-1.5 pl-7 text-[16px] font-medium text-ink transition-[background-color,transform] duration-500 ease-out-quint hover:bg-white active:scale-[0.98]"
            >
              {user ? d.ctaHome : d.ctaStart}
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ink text-paper transition-transform duration-500 ease-out-quint group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                <IconArrowUpRight className="h-[18px] w-[18px]" />
              </span>
            </Link>
          </Reveal>
        </section>
      </main>
    </>
  );
}
