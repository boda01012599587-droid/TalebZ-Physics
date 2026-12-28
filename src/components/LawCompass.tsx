"use client";

import Link from "next/link";
import { useState } from "react";
import { LESSONS } from "@/lib/content";
import Formula, { Rich } from "./Formula";
import { GlassIcon, Icon } from "./Icons";

export default function LawCompass() {
  const [sel, setSel] = useState(5);
  const l = LESSONS[sel];
  const tone = String(l.group) as "0" | "1" | "2";

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <div className="flex flex-col gap-2" role="group" aria-label="اختار نوع المسألة">
        {LESSONS.map((x, i) => (
          <button
            key={x.slug}
            type="button"
            aria-pressed={i === sel}
            onClick={() => setSel(i)}
            className={`flex min-h-[52px] items-center gap-3 rounded-2xl px-3.5 py-2 text-start text-[0.95rem] font-bold transition-all ${i === sel ? "bg-ink text-white shadow-lg" : "bg-white/50 text-ink hover:bg-white/85"}`}
          >
            <span className={`num grid h-7 w-7 flex-none place-items-center rounded-full text-xs font-extrabold ${i === sel ? "bg-white/20" : "bg-ink/7"}`}>{x.n}</span>
            {x.when}
          </button>
        ))}
      </div>

      <div key={l.slug} className="glass reveal flex flex-col gap-5 p-5 sm:p-7 lg:sticky lg:top-24 lg:self-start">
        <div className="flex items-center gap-3">
          <GlassIcon name={l.slug} tone={tone} />
          <div>
            <p className="text-xs font-extrabold text-ink3">استخدم قانون</p>
            <h3 className="text-xl font-extrabold">{l.title}</h3>
          </div>
        </div>
        <div className="scroll-x rounded-3xl bg-white/70 px-4 py-6 text-center">
          <Formula tex={l.formulas[0]} className="text-[clamp(1.5rem,4.4vw,2.3rem)]" />
        </div>
        <ul className="flex flex-col gap-2">
          {l.rules.slice(0, 3).map((r) => (
            <li key={r.if} className="grid grid-cols-[auto_minmax(0,1fr)] items-baseline gap-x-3 rounded-2xl bg-white/45 px-3.5 py-2.5 text-[0.93rem]">
              <span className="font-extrabold text-ink3">لو</span>
              <span className="font-bold"><Rich text={r.if} /></span>
              <span className="font-extrabold text-frc">يبقى</span>
              <span className="font-extrabold"><Rich text={r.then} /></span>
            </li>
          ))}
        </ul>
        <Link href={`/lesson/${l.slug}`} className="btn btn-ink self-start">
          افتح المحطة {l.n}
          <Icon name="arrow" size={18} />
        </Link>
      </div>
    </div>
  );
}
