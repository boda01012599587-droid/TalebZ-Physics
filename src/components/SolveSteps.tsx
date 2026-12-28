"use client";

import { useState } from "react";
import type { Lesson } from "@/lib/content";
import Formula, { Rich } from "./Formula";
import { Icon } from "./Icons";

export default function SolveSteps({ example }: { example: Lesson["example"] }) {
  const [shown, setShown] = useState(0);
  const total = example.steps.length;
  const finished = shown >= total;

  return (
    <div className="glass p-5 sm:p-7">
      <p className="text-lg font-extrabold leading-relaxed sm:text-xl"><Rich text={example.ask} /></p>

      <div className="mt-4 flex flex-wrap gap-2">
        <span className="rounded-full bg-ink px-3 py-1.5 text-xs font-extrabold text-white">المعطيات</span>
        {example.given.map((g) => (
          <span key={g} className="rounded-full bg-white/70 px-3 py-1.5 text-sm">
            <Formula tex={g} />
          </span>
        ))}
      </div>

      <ol className="mt-5 flex flex-col gap-2.5">
        {example.steps.slice(0, shown).map((s, i) => (
          <li key={i} className="reveal grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-2 rounded-3xl bg-white/55 p-3.5 sm:grid-cols-[auto_minmax(0,1fr)_auto]">
            <span className="num grid h-8 w-8 place-items-center rounded-full bg-ink text-sm font-extrabold text-white">{i + 1}</span>
            <span className="font-bold"><Rich text={s.do} /></span>
            {s.tex && (
              <span className="scroll-x col-span-2 rounded-2xl bg-white/80 px-4 py-2.5 text-center sm:col-span-1">
                <Formula tex={s.tex} className="text-lg" />
              </span>
            )}
          </li>
        ))}
      </ol>

      {finished ? (
        <div className="reveal mt-4 flex items-center gap-3 rounded-3xl bg-frc/12 p-4">
          <span className="grid h-9 w-9 flex-none place-items-center rounded-full bg-frc text-white">
            <Icon name="check" size={18} />
          </span>
          <span className="scroll-x text-lg font-extrabold">
            <Formula tex={example.answer} />
          </span>
        </div>
      ) : (
        <div className="mt-4 flex flex-wrap gap-2.5">
          <button type="button" className="btn btn-ink" onClick={() => setShown((n) => n + 1)}>
            {shown === 0 ? "ورّيني أول خطوة" : "الخطوة الجاية"}
            <span className="num text-xs opacity-70">
              {shown}/{total}
            </span>
          </button>
          <button type="button" className="btn btn-glass" onClick={() => setShown(total)}>
            الحل كله
          </button>
        </div>
      )}
    </div>
  );
}
