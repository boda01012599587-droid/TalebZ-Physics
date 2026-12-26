"use client";

import { useMemo, useState } from "react";
import { CARDS } from "@/lib/content";
import Formula, { Rich } from "./Formula";
import { Icon } from "./Icons";
import { useProgress } from "./ProgressProvider";

export default function Flashcards() {
  const { cards, post, status, retry } = useProgress();
  const [onlyLeft, setOnlyLeft] = useState(true);
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(false);

  const deck = useMemo(() => (onlyLeft ? CARDS.filter((c) => !cards[c.id]) : CARDS), [onlyLeft, cards]);
  const known = CARDS.filter((c) => cards[c.id]).length;
  const card = deck.length ? deck[idx % deck.length] : null;

  const mark = async (isKnown: boolean) => {
    if (!card || busy) return;
    setBusy(true);
    setErr(false);
    const ok = await post({ kind: "card", cardId: card.id, known: isKnown });
    setBusy(false);
    if (!ok) return setErr(true);
    setFlipped(false);
    if (!(onlyLeft && isKnown)) setIdx((n) => n + 1);
  };

  if (status === "loading") return <div className="glass grid min-h-[360px] place-items-center p-6 font-bold text-ink2">بنحمّل بطاقاتك…</div>;
  if (status === "error")
    return (
      <div className="glass grid min-h-[240px] place-items-center gap-3 p-6 text-center font-bold" role="alert">
        تعذّر تحميل البطاقات.
        <button type="button" className="btn btn-ink" onClick={retry}>
          حاول تاني
        </button>
      </div>
    );

  return (
    <div className="glass p-4 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="seg" role="group" aria-label="أي بطاقات">
          <button type="button" aria-pressed={onlyLeft} onClick={() => (setOnlyLeft(true), setIdx(0), setFlipped(false))}>
            اللي لسه
          </button>
          <button type="button" aria-pressed={!onlyLeft} onClick={() => (setOnlyLeft(false), setIdx(0), setFlipped(false))}>
            الكل
          </button>
        </div>
        <p className="text-sm font-extrabold text-ink2">
          حفظت <span className="num text-ink">{known}/{CARDS.length}</span>
        </p>
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-ink/10">
        <div className="h-full rounded-full bg-frc transition-all duration-700" style={{ width: `${(known / CARDS.length) * 100}%` }} />
      </div>

      {!card ? (
        <div className="reveal grid min-h-[300px] place-items-center gap-4 py-10 text-center">
          <span className="grid h-16 w-16 place-items-center rounded-full bg-frc text-white">
            <Icon name="check" size={30} />
          </span>
          <p className="text-2xl font-extrabold">حفظت كل البطاقات.</p>
          <button type="button" className="btn btn-glass" onClick={() => (setOnlyLeft(false), setIdx(0))}>
            راجعهم كلهم تاني
          </button>
        </div>
      ) : (
        <>
          <div key={card.id} className={`flip reveal mt-5 ${flipped ? "is-flipped" : ""}`}>
            <div
              className="flip-inner"
              role="button"
              tabIndex={0}
              aria-label={flipped ? "ارجع للسؤال" : "اقلب البطاقة"}
              onClick={() => setFlipped((f) => !f)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setFlipped((f) => !f);
                }
              }}
            >
              <div className="flip-face rounded-[28px] bg-white/75">
                <span className="rounded-full bg-ink/7 px-3 py-1 text-xs font-extrabold text-ink2">محطة <span className="num">{card.n}</span></span>
                <p className="text-2xl font-extrabold leading-relaxed sm:text-3xl"><Rich text={card.front} /></p>
                <span className="text-sm font-bold text-ink3">جاوب في سرّك، وبعدين اقلب</span>
              </div>
              <div className="flip-face flip-back rounded-[28px] bg-ink text-white">
                <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-extrabold">يبقى</span>
                {card.tex ? (
                  <span className="scroll-x max-w-full rounded-3xl bg-white px-5 py-4 text-ink">
                    <Formula tex={card.tex} className="text-[clamp(1.4rem,5vw,2.2rem)]" />
                  </span>
                ) : (
                  <p className="text-2xl font-extrabold leading-relaxed sm:text-3xl">
                    <Rich text={card.back} />
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            {flipped ? (
              <>
                <button type="button" className="btn btn-glass" disabled={busy} onClick={() => void mark(false)}>
                  <Icon name="replay" size={18} />
                  لسه
                </button>
                <button type="button" className="btn btn-ink" disabled={busy} onClick={() => void mark(true)}>
                  <Icon name="check" size={18} />
                  حفظتها
                </button>
              </>
            ) : (
              <button type="button" className="btn btn-ink" onClick={() => setFlipped(true)}>
                اقلب البطاقة
              </button>
            )}
          </div>
          <p className="mt-3 min-h-5 text-center text-sm font-bold text-north" role="status">
            {err && "ماتحفظتش. اتأكد من النت وجرّب تاني."}
          </p>
        </>
      )}
    </div>
  );
}
