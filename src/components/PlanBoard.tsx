"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { LESSONS, PLANS } from "@/lib/content";
import { GlassIcon, Icon } from "./Icons";
import { useProgress } from "./ProgressProvider";

const DAY_MS = 86_400_000;
const CHOICES = [
  { days: 3, tag: "الامتحان قرّب" },
  { days: 5, tag: "المتوازنة" },
  { days: 7, tag: "على مهلك" },
];

export default function PlanBoard() {
  const { plan, lessons, post, status, retry } = useProgress();
  const [pick, setPick] = useState(5);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(false);
  const [today, setToday] = useState(1);

  useEffect(() => {
    if (plan) setToday(Math.min(plan.days, Math.floor((Date.now() - new Date(plan.startedAt).getTime()) / DAY_MS) + 1));
  }, [plan]);

  const send = async (days: number) => {
    setBusy(true);
    setErr(false);
    const ok = await post({ kind: "plan", days });
    setBusy(false);
    if (!ok) setErr(true);
  };

  if (status === "loading") return <div className="glass grid min-h-[320px] place-items-center p-6 font-bold text-ink2">بنحمّل خطتك…</div>;
  if (status === "error")
    return (
      <div className="glass grid min-h-[240px] place-items-center gap-3 p-6 text-center font-bold" role="alert">
        تعذّر تحميل الخطة.
        <button type="button" className="btn btn-ink" onClick={retry}>
          حاول تاني
        </button>
      </div>
    );

  const days = plan?.days ?? pick;
  const schedule = PLANS[days];

  return (
    <div className="flex flex-col gap-5">
      {!plan ? (
        <div className="glass p-4 sm:p-6">
          <p className="text-lg font-extrabold">عندك كام يوم؟</p>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-3" role="group" aria-label="مدة الخطة">
            {CHOICES.map((c) => (
              <button
                key={c.days}
                type="button"
                aria-pressed={pick === c.days}
                onClick={() => setPick(c.days)}
                className={`flex min-h-[84px] items-center justify-between gap-3 rounded-3xl px-5 py-3 text-start transition-all ${pick === c.days ? "bg-ink text-white shadow-xl" : "bg-white/55 hover:bg-white/85"}`}
              >
                <span>
                  <span className="block text-sm font-bold opacity-70">{c.tag}</span>
                  <span className="block text-xl font-extrabold">{c.days} أيام</span>
                </span>
                <span className="num text-5xl font-extrabold opacity-25">{c.days}</span>
              </button>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button type="button" className="btn btn-ink" disabled={busy} onClick={() => void send(pick)}>
              {busy ? "بنحفظ…" : "ابدأ الخطة دي النهارده"}
            </button>
            {err && <span className="text-sm font-bold text-north" role="alert">الخطة ماتحفظتش. جرّب تاني.</span>}
          </div>
        </div>
      ) : (
        <div className="glass-ink flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
          <div>
            <p className="text-sm font-bold opacity-70">خطة {plan.days} أيام شغّالة</p>
            <p className="text-2xl font-extrabold sm:text-3xl">
              النهارده اليوم <span className="num">{today}</span> من <span className="num">{plan.days}</span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {err && <span className="text-sm font-bold text-[#ff9aa4]" role="alert">ماتغيّرتش. جرّب تاني.</span>}
            <button type="button" className="btn btn-sm bg-white/15 text-white hover:bg-white/25" disabled={busy} onClick={() => void send(0)}>
              غيّر الخطة
            </button>
          </div>
        </div>
      )}

      <ol className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {schedule.map((d, i) => {
          const items = d.lessons.map((n) => LESSONS[n - 1]);
          const examDone = Boolean(lessons.final?.completed);
          const allDone = items.every((l) => lessons[l.slug]?.completed) && (!d.extra || examDone);
          const isToday = Boolean(plan) && i + 1 === today;
          return (
            <li key={i} className={`glass flex flex-col gap-3 p-4 sm:p-5 ${isToday ? "ring-2 ring-ink" : ""}`}>
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-extrabold text-ink3">
                  اليوم <span className="num">{i + 1}</span>
                </p>
                {allDone ? (
                  <span className="flex items-center gap-1.5 rounded-full bg-frc/15 px-3 py-1 text-xs font-extrabold text-frc">
                    <Icon name="check" size={14} />
                    خلص
                  </span>
                ) : isToday ? (
                  <span className="rounded-full bg-ink px-3 py-1 text-xs font-extrabold text-white">النهارده</span>
                ) : null}
              </div>
              <h3 className="text-xl font-extrabold leading-snug">{d.title}</h3>
              <ul className="mt-auto flex flex-col gap-1.5">
                {items.map((l) => {
                  const ok = Boolean(lessons[l.slug]?.completed);
                  return (
                    <li key={l.slug}>
                      <Link href={`/lesson/${l.slug}`} className="flex min-h-[52px] items-center gap-3 rounded-2xl bg-white/55 px-2.5 py-1.5 font-bold transition-colors hover:bg-white/90">
                        <GlassIcon name={l.slug} tone={ok ? (String(l.group) as "0" | "1" | "2") : "off"} size="sm" />
                        <span className="min-w-0 flex-1 text-[0.95rem]">{l.title}</span>
                        {ok && <Icon name="check" size={18} className="text-frc" />}
                      </Link>
                    </li>
                  );
                })}
                {d.extra && (
                  <>
                    {d.lessons.length === 0 && (
                      <li>
                        <Link href="/summary#cards" className="flex min-h-[52px] items-center gap-3 rounded-2xl bg-white/55 px-2.5 py-1.5 font-bold hover:bg-white/90">
                          <GlassIcon name="cards" tone="off" size="sm" />
                          <span className="flex-1 text-[0.95rem]">بطاقات الحفظ</span>
                        </Link>
                      </li>
                    )}
                    <li>
                      <Link href="/exam" className="flex min-h-[52px] items-center gap-3 rounded-2xl bg-ink px-2.5 py-1.5 font-bold text-white">
                        <GlassIcon name="exam" tone={examDone ? "1" : "3"} size="sm" />
                        <span className="flex-1 text-[0.95rem]">امتحان الباب</span>
                        {examDone && <Icon name="check" size={18} />}
                      </Link>
                    </li>
                  </>
                )}
              </ul>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
