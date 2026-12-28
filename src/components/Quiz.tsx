"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { EXAM_SIZE, LESSONS, PASS_RATIO, getLesson, type Question } from "@/lib/content";
import { Rich } from "./Formula";
import { Icon } from "./Icons";
import { useProgress } from "./ProgressProvider";

const LETTERS = ["أ", "ب", "ج", "د"];

function pickExam(): Question[] {
  const all = LESSONS.flatMap((l) => l.quiz);
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [all[i], all[j]] = [all[j], all[i]];
  }
  return all.slice(0, EXAM_SIZE);
}

export default function Quiz({ slug, nextHref, nextLabel }: { slug: string; nextHref?: string; nextLabel?: string }) {
  const { post, lessons } = useProgress();
  const isFinal = slug === "final";
  const [qs, setQs] = useState<Question[] | null>(isFinal ? null : (getLesson(slug)?.quiz ?? []));
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [save, setSave] = useState<"idle" | "saving" | "saved" | "error">("idle");

  useEffect(() => {
    if (isFinal) setQs(pickExam());
  }, [isFinal]);

  if (!qs) return <div className="glass grid min-h-[320px] place-items-center p-6 font-bold text-ink2">بنجهّز الأسئلة…</div>;
  const total = qs.length;
  const q = qs[i];

  const submit = async (finalScore: number) => {
    setSave("saving");
    const ok = await post({ kind: "quiz", slug, score: finalScore, total });
    setSave(ok ? "saved" : "error");
  };
  const choose = (k: number) => {
    if (picked !== null) return;
    setPicked(k);
    if (k === q.answer) setScore((s) => s + 1);
  };
  const next = () => {
    if (i < total - 1) {
      setI(i + 1);
      setPicked(null);
    } else {
      setDone(true);
      void submit(score);
    }
  };
  const restart = () => {
    if (isFinal) setQs(pickExam());
    setI(0);
    setPicked(null);
    setScore(0);
    setDone(false);
    setSave("idle");
  };

  if (done) {
    const passed = score / total >= PASS_RATIO;
    const best = lessons[slug]?.bestScore;
    const C = 2 * Math.PI * 52;
    return (
      <div className="glass reveal flex flex-col items-center gap-5 p-6 text-center sm:p-10">
        <div className="relative grid h-36 w-36 place-items-center">
          <svg viewBox="0 0 120 120" className="absolute inset-0" aria-hidden="true">
            <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(23,20,31,.08)" strokeWidth="10" />
            <circle cx="60" cy="60" r="52" fill="none" stroke={passed ? "var(--F)" : "var(--I)"} strokeWidth="10" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - score / total)} transform="rotate(-90 60 60)" />
          </svg>
          <span className="num text-4xl font-extrabold">
            {score}/{total}
          </span>
        </div>
        <div>
          <h3 className="text-2xl font-extrabold">{passed ? (isFinal ? "الباب اتقفل." : "المحطة اتقفلت.") : "قرّبت. راجع وعيد."}</h3>
          <p className="mt-1.5 font-semibold text-ink2">
            {passed ? "جاوبت صح على المطلوب وزيادة." : `محتاج ${Math.ceil(total * PASS_RATIO)} إجابات صح على الأقل عشان تتقفل.`}
          </p>
        </div>
        <p className="min-h-6 text-sm font-bold" role="status">
          {save === "saving" && <span className="text-ink2">بنحفظ نتيجتك…</span>}
          {save === "saved" && (
            <span className="text-frc">
              النتيجة اتحفظت{typeof best === "number" ? ` · أفضل نتيجة ليك ${best}/${total}` : ""}
            </span>
          )}
          {save === "error" && (
            <span className="flex flex-wrap items-center justify-center gap-2 text-north">
              النتيجة ماتحفظتش.
              <button type="button" className="btn btn-sm btn-glass" onClick={() => void submit(score)}>
                احفظ تاني
              </button>
            </span>
          )}
        </p>
        <div className="flex flex-wrap justify-center gap-2.5">
          {passed && nextHref && (
            <Link href={nextHref} className="btn btn-ink">
              {nextLabel ?? "المحطة الجاية"}
              <Icon name="arrow" size={18} />
            </Link>
          )}
          <button type="button" className={`btn ${passed && nextHref ? "btn-glass" : "btn-ink"}`} onClick={restart}>
            <Icon name="replay" size={18} />
            {isFinal ? "امتحان جديد" : "عيد الاختبار"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="glass p-4 sm:p-7">
      <div className="mb-5 flex items-center gap-3">
        <div className="story flex-1">
          {qs.map((_, k) => (
            <span key={k}>
              <i style={{ width: k < i || (k === i && picked !== null) ? "100%" : "0%", transition: "width .4s" }} />
            </span>
          ))}
        </div>
        <span className="num text-sm font-extrabold text-ink2">
          {i + 1}/{total}
        </span>
      </div>

      <h3 key={i} className="reveal text-lg font-extrabold leading-relaxed sm:text-xl">
        <Rich text={q.q} />
      </h3>

      <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
        {q.options.map((o, k) => {
          const state = picked === null ? "" : k === q.answer ? "right" : k === picked ? "wrong" : "dim";
          return (
            <button key={`${i}-${k}`} type="button" className={`opt ${state}`} disabled={picked !== null} onClick={() => choose(k)}>
              <b>{LETTERS[k]}</b>
              <Rich text={o} />
            </button>
          );
        })}
      </div>

      <div className="mt-5 flex min-h-[56px] flex-wrap items-center justify-between gap-3" aria-live="polite">
        {picked !== null && (
          <>
            <p className="reveal flex min-w-0 flex-1 items-start gap-2.5 text-[0.95rem] font-bold">
              <span className={`mt-0.5 grid h-6 w-6 flex-none place-items-center rounded-full text-white ${picked === q.answer ? "bg-frc" : "bg-north"}`}>
                <Icon name={picked === q.answer ? "check" : "close"} size={14} />
              </span>
              <Rich text={q.why} />
            </p>
            <button type="button" className="btn btn-ink" onClick={next}>
              {i < total - 1 ? "السؤال الجاي" : "النتيجة"}
              <Icon name="arrow" size={18} />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
