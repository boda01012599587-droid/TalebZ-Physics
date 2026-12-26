"use client";

import Link from "next/link";
import { GROUPS, LESSONS } from "@/lib/content";
import Formula from "./Formula";
import { GlassIcon, Icon } from "./Icons";
import { useProgress } from "./ProgressProvider";

const COLS = ["lg:grid-cols-3", "lg:grid-cols-3", "lg:grid-cols-4"];
const pad = (n: number) => String(n).padStart(2, "0");

export function ResumeCTA() {
  const { lessons, status } = useProgress();
  const ready = status === "ready";
  const next = LESSONS.find((l) => !lessons[l.slug]?.completed);
  const any = LESSONS.some((l) => lessons[l.slug]?.completed);
  if (ready && !next)
    return (
      <Link href="/exam" className="btn btn-ink">
        كل المحطات اتقفلت — ادخل الامتحان
        <Icon name="arrow" size={18} />
      </Link>
    );
  const target = ready && next ? next : LESSONS[0];
  return (
    <Link href={`/lesson/${target.slug}`} className="btn btn-ink">
      {ready && any ? `كمّل: المحطة ${target.n}` : "ابدأ المحطة 1"}
      <Icon name="arrow" size={18} />
    </Link>
  );
}

export default function PathMap() {
  const { lessons, status, retry } = useProgress();

  return (
    <div className="flex flex-col gap-10">
      {status === "error" && (
        <div className="glass-soft flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm font-bold" role="alert">
          تعذّر تحميل تقدّمك. المحطات شغّالة عادي، بس العلامات مش ظاهرة.
          <button type="button" className="btn btn-sm btn-glass" onClick={retry}>
            حاول تاني
          </button>
        </div>
      )}
      {GROUPS.map((g, gi) => {
        const items = LESSONS.filter((l) => l.group === gi);
        const doneCount = items.filter((l) => lessons[l.slug]?.completed).length;
        return (
          <section key={g.title} aria-label={g.title}>
            <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
              <div>
                <p className="text-sm font-extrabold text-ink3"><span className="num">0{gi + 1}</span></p>
                <h3 className="text-xl font-extrabold sm:text-2xl">{g.title}</h3>
              </div>
              <p className="rounded-full bg-white/60 px-3.5 py-1.5 text-xs font-bold text-ink2">
                {g.note} · <span className="num">{doneCount}/{items.length}</span>
              </p>
            </div>
            <div className={`grid gap-3 sm:grid-cols-2 ${COLS[gi]}`}>
              {items.map((l) => {
                const p = lessons[l.slug];
                const done = Boolean(p?.completed);
                return (
                  <Link key={l.slug} href={`/lesson/${l.slug}`} className="glass station group">
                    <span className={`rail ${done ? "on" : ""}`} />
                    <div className="flex items-start justify-between gap-3">
                      <GlassIcon name={l.slug} tone={String(gi) as "0" | "1" | "2"} />
                      {done ? (
                        <span className="flex h-8 items-center gap-1.5 rounded-full bg-frc/15 px-3 text-xs font-extrabold text-frc">
                          <Icon name="check" size={15} />
                          اتقفلت
                        </span>
                      ) : p ? (
                        <span className="num flex h-8 items-center rounded-full bg-ink/5 px-3 text-xs font-extrabold text-ink2">
                          {p.bestScore}/{p.total}
                        </span>
                      ) : null}
                    </div>
                    <div>
                      <p className="text-xs font-extrabold text-ink3">محطة <span className="num">{pad(l.n)}</span></p>
                      <h4 className="mt-0.5 text-lg font-extrabold leading-snug">{l.title}</h4>
                    </div>
                    <div className="scroll-x mt-auto rounded-2xl bg-white/55 px-3 py-2.5 text-center">
                      <Formula tex={l.formulas[0]} className="text-[1.02rem]" />
                    </div>
                    <span className="flex items-center justify-between text-sm font-bold text-ink2">
                      {done ? "راجعها" : p ? "كمّل" : "ابدأ"}
                      <span className="grid h-9 w-9 place-items-center rounded-full bg-ink text-white transition-transform group-hover:-translate-x-1">
                        <Icon name="arrow" size={17} />
                      </span>
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
