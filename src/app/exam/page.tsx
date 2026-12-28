import type { Metadata } from "next";
import Quiz from "@/components/Quiz";
import { EXAM_SIZE, PASS_RATIO } from "@/lib/content";

export const metadata: Metadata = { title: "امتحان الباب", description: "امتحان عشوائي على كل محطات الباب الثاني." };

export default function ExamPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 pt-28 lg:pt-36">
      <p className="kicker reveal">امتحان الباب</p>
      <h1 className="display reveal reveal-2 mt-3">
        <span className="num">{EXAM_SIZE}</span> سؤال.
        <br />
        <span className="grad-text pb-3">وريني.</span>
      </h1>
      <p className="reveal reveal-3 mt-4 text-lg font-semibold leading-relaxed text-ink2">
        أسئلة عشوائية من كل المحطات. محتاج <span className="num">{Math.ceil(EXAM_SIZE * PASS_RATIO)}</span> صح عشان الباب يتقفل.
      </p>
      <div className="reveal reveal-4 mt-10">
        <Quiz slug="final" nextHref="/summary#cards" nextLabel="راجع بطاقات الحفظ" />
      </div>
    </main>
  );
}
