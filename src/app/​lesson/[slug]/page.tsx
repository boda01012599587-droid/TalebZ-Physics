import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import Formula, { Rich } from "@/components/Formula";
import { GlassIcon, Icon, type IconName } from "@/components/Icons";
import Quiz from "@/components/Quiz";
import SolveSteps from "@/components/SolveSteps";
import Stage from "@/components/Stage";
import { GROUPS, LESSONS, getLesson } from "@/lib/content";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return LESSONS.map((l) => ({ slug: l.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const l = getLesson(slug);
  return l ? { title: `محطة ${l.n}: ${l.title}`, description: l.idea } : {};
}

function Block({ icon, tone, title, children, id }: { icon: IconName; tone: "0" | "1" | "2" | "3" | "ink"; title: string; children: ReactNode; id?: string }) {
  return (
    <section id={id} className="mt-14">
      <h2 className="mb-5 flex items-center gap-3 text-2xl font-extrabold sm:text-3xl">
        <GlassIcon name={icon} tone={tone} size="sm" />
        {title}
      </h2>
      {children}
    </section>
  );
}

export default async function LessonPage({ params }: Props) {
  const { slug } = await params;
  const l = getLesson(slug);
  if (!l) notFound();

  const tone = String(l.group) as "0" | "1" | "2";
  const prev = LESSONS[l.n - 2];
  const next = LESSONS[l.n];
  const yt = `https://www.youtube.com/results?search_query=${encodeURIComponent(`شرح ${l.title} فيزياء تالتة ثانوي`)}`;

  return (
    <main className="mx-auto max-w-6xl px-4 pt-28 lg:pt-32">
      <header className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="flex items-start gap-4 sm:gap-5">
          <GlassIcon name={l.slug} tone={tone} size="lg" className="reveal mt-1" />
          <div className="min-w-0">
            <p className="reveal text-sm font-extrabold text-ink2">
              <Link href="/#path" className="underline decoration-ink/20 underline-offset-4 hover:decoration-ink">
                المسار
              </Link>{" "}
              · محطة <span className="num">{l.n}</span> من <span className="num">{LESSONS.length}</span> · {GROUPS[l.group].title}
            </p>
            <h1 className="reveal reveal-2 mt-2 text-[clamp(2rem,5.6vw,3.6rem)] font-extrabold leading-[1.2]">{l.title}</h1>
            <p className="reveal reveal-3 mt-2 max-w-2xl text-lg font-semibold leading-relaxed text-ink2 sm:text-xl">{l.idea}</p>
          </div>
        </div>
        <a href={yt} target="_blank" rel="noopener noreferrer" className="btn btn-glass btn-sm self-start md:self-auto">
          <Icon name="youtube" size={18} />
          شروحات فيديو على يوتيوب
        </a>
      </header>

      <div className="reveal reveal-3 mt-8">
        <Stage slug={l.slug} />
      </div>

      <Block icon="bolt" tone="2" title="القانون" id="law">
        <div className="grid gap-3 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
          <div className="glass flex flex-col justify-center gap-4 p-5 sm:p-7">
            {l.formulas.map((f, i) => (
              <div key={f} className={`scroll-x rounded-3xl px-4 text-center ${i === 0 ? "bg-white/75 py-7" : "bg-white/45 py-4"}`}>
                <Formula tex={f} className={i === 0 ? "text-[clamp(1.55rem,4.6vw,2.5rem)]" : "text-[clamp(1.1rem,3vw,1.5rem)]"} />
              </div>
            ))}
          </div>
          <dl className="glass grid content-center gap-1.5 p-3 sm:p-4">
            {l.symbols.map((s) => (
              <div key={s.s} className="grid grid-cols-[minmax(64px,auto)_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl bg-white/50 px-3.5 py-2.5">
                <dt className="text-xl">
                  <Formula tex={s.s} />
                </dt>
                <dd className="font-bold leading-snug"><Rich text={s.name} /></dd>
                <dd className="rounded-full bg-ink/6 px-2.5 py-1 text-xs font-extrabold text-ink2">
                  <bdi>{s.unit}</bdi>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </Block>

      {l.parts && (
        <Block icon="galvo" tone="2" title="التركيب: كل جزء وليه موجود">
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {l.parts.map((p, i) => (
              <li key={p.name} className="glass flex flex-col gap-2 p-5">
                <span className="num self-start text-sm font-extrabold text-ink3">0{i + 1}</span>
                <h3 className="text-lg font-extrabold leading-snug">{p.name}</h3>
                <p className="font-semibold leading-relaxed text-ink2">{p.why}</p>
              </li>
            ))}
          </ul>
        </Block>
      )}

      {l.direction && (
        <Block icon="compass" tone="0" title={l.direction.name}>
          <ol className="grid gap-3 md:grid-cols-3">
            {l.direction.steps.map((s, i) => (
              <li key={s} className="glass flex items-center gap-4 p-5">
                <span className="num grid h-11 w-11 flex-none place-items-center rounded-full bg-ink text-lg font-extrabold text-white">{i + 1}</span>
                <span className="text-lg font-bold leading-relaxed">{s}</span>
              </li>
            ))}
          </ol>
        </Block>
      )}

      <Block icon="path" tone="1" title="لو… يبقى…">
        <ul className="grid gap-3 md:grid-cols-2">
          {l.rules.map((r) => (
            <li key={r.if} className="glass grid grid-cols-[auto_minmax(0,1fr)] items-baseline gap-x-4 gap-y-1.5 p-5">
              <span className="text-sm font-extrabold text-ink3">لو</span>
              <span className="text-lg font-bold leading-relaxed">
                <Rich text={r.if} />
              </span>
              <span className="text-sm font-extrabold text-frc">يبقى</span>
              <span className="text-lg font-extrabold leading-relaxed">
                <Rich text={r.then} />
              </span>
            </li>
          ))}
        </ul>
      </Block>

      <Block icon="summary" tone="0" title="إزاي تحل">
        <SolveSteps example={l.example} />
      </Block>

      <Block icon="trap" tone="3" title="فخاخ الامتحان">
        <ul className="grid gap-3 md:grid-cols-3">
          {l.traps.map((t) => (
            <li key={t} className="glass flex items-start gap-3 p-5">
              <span className="mt-1 grid h-7 w-7 flex-none place-items-center rounded-full bg-north/15 text-north">
                <Icon name="trap" size={16} />
              </span>
              <span className="font-bold leading-relaxed">
                <Rich text={t} />
              </span>
            </li>
          ))}
        </ul>
      </Block>

      <Block icon="exam" tone="3" title="اقفل المحطة" id="quiz">
        <Quiz slug={l.slug} nextHref={next ? `/lesson/${next.slug}` : "/exam"} nextLabel={next ? `المحطة ${next.n}: ${next.title}` : "امتحان الباب"} />
      </Block>

      <nav className="mt-14 grid gap-3 sm:grid-cols-2" aria-label="التنقل بين المحطات">
        {prev ? (
          <Link href={`/lesson/${prev.slug}`} className="glass-soft flex min-h-[72px] items-center gap-3 px-4 py-3 transition-colors hover:bg-white/80">
            <Icon name="prev" size={20} />
            <span>
              <span className="block text-xs font-extrabold text-ink3">السابقة</span>
              <span className="block font-extrabold">{prev.title}</span>
            </span>
          </Link>
        ) : (
          <span className="hidden sm:block" />
        )}
        <Link href={next ? `/lesson/${next.slug}` : "/exam"} className="glass-soft flex min-h-[72px] items-center justify-end gap-3 px-4 py-3 text-end transition-colors hover:bg-white/80">
          <span>
            <span className="block text-xs font-extrabold text-ink3">الجاية</span>
            <span className="block font-extrabold">{next ? next.title : "امتحان الباب"}</span>
          </span>
          <Icon name="next" size={20} />
        </Link>
      </nav>
    </main>
  );
}
