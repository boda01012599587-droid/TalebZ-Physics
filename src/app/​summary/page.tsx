import type { Metadata } from "next";
import Link from "next/link";
import Flashcards from "@/components/Flashcards";
import Formula, { Rich } from "@/components/Formula";
import { GlassIcon } from "@/components/Icons";
import { DEVICE_TABLE, LESSONS, STATS } from "@/lib/content";

export const metadata: Metadata = { title: "الخلاصة", description: "كل قوانين الباب الثاني وقواعد الاتجاه ومقارنة الأجهزة في صفحة واحدة." };

export default function SummaryPage() {
  const dirs = LESSONS.filter((l) => l.direction);
  return (
    <main className="mx-auto max-w-6xl px-4 pt-28 lg:pt-36">
      <p className="kicker reveal">الخلاصة</p>
      <h1 className="display reveal reveal-2 mt-3">
        الباب كله.
        <br />
        <span className="grad-text pb-3">في صفحة.</span>
      </h1>

      {/* القوانين */}
      <section className="mt-14" aria-label="القوانين">
        <h2 className="h2">{STATS.formulas} قانون. مفيش غيرهم.</h2>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {LESSONS.map((l) => (
            <li key={l.slug}>
              <Link href={`/lesson/${l.slug}`} className="glass station">
                <div className="flex items-center gap-3">
                  <GlassIcon name={l.slug} tone={String(l.group) as "0" | "1" | "2"} size="sm" />
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-ink3">محطة <span className="num">{l.n}</span></p>
                    <h3 className="font-extrabold leading-snug">{l.title}</h3>
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  {l.formulas.map((f, i) => (
                    <div key={f} className={`scroll-x rounded-2xl px-3 text-center ${i === 0 ? "bg-white/75 py-4" : "bg-white/45 py-2.5"}`}>
                      <Formula tex={f} className={i === 0 ? "text-xl" : "text-base"} />
                    </div>
                  ))}
                </div>
                <p className="mt-auto text-[0.92rem] font-bold leading-relaxed text-ink2">
                  <Rich text={l.rules[0].if} /> ← <span className="text-ink"><Rich text={l.rules[0].then} /></span>
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* قواعد الاتجاه */}
      <section className="mt-20" aria-label="قواعد الاتجاه">
        <h2 className="h2">قواعد الاتجاه</h2>
        <p className="mt-2 font-semibold text-ink2">اليمين للمجال. الشمال للقوة.</p>
        <ul className="mt-6 grid gap-3 md:grid-cols-2">
          {dirs.map((l) => (
            <li key={l.slug} className="glass p-5">
              <div className="flex items-center gap-3">
                <GlassIcon name={l.slug} tone={String(l.group) as "0" | "1" | "2"} size="sm" />
                <div>
                  <h3 className="text-lg font-extrabold">{l.direction!.name}</h3>
                  <p className="text-xs font-bold text-ink3">{l.title}</p>
                </div>
              </div>
              <ol className="mt-4 flex flex-col gap-1.5">
                {l.direction!.steps.map((s, i) => (
                  <li key={s} className="flex items-center gap-3 rounded-2xl bg-white/50 px-3 py-2.5 font-bold">
                    <span className="num grid h-6 w-6 flex-none place-items-center rounded-full bg-ink text-xs font-extrabold text-white">{i + 1}</span>
                    {s}
                  </li>
                ))}
              </ol>
            </li>
          ))}
        </ul>
      </section>

      {/* مقارنة الأجهزة */}
      <section className="mt-20" aria-label="مقارنة أجهزة القياس">
        <h2 className="h2">الأجهزة التلاتة جنب بعض</h2>
        <p className="mt-2 font-semibold text-ink2">أميتر: صغيرة توازي. فولتميتر: كبيرة توالي.</p>
        <div className="glass scroll-x mt-6 p-2 sm:p-3">
          <table className="w-full min-w-[620px] border-separate border-spacing-1.5 text-start">
            <thead>
              <tr>
                <th className="w-[22%]" />
                {(["ammeter", "voltmeter", "ohmmeter"] as const).map((k) => (
                  <th key={k} scope="col" className="rounded-2xl bg-ink px-3 py-3 text-white">
                    <span className="flex items-center justify-center gap-2.5 text-lg font-extrabold">
                      <GlassIcon name={k} tone="2" size="sm" />
                      {LESSONS.find((l) => l.slug === k)!.title}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {DEVICE_TABLE.map((r) => (
                <tr key={r.k}>
                  <th scope="row" className="rounded-2xl bg-white/45 px-3.5 py-3 text-start text-sm font-extrabold text-ink2">
                    {r.k}
                  </th>
                  {[r.a, r.v, r.o].map((c, i) => (
                    <td key={i} className="rounded-2xl bg-white/70 px-3.5 py-3 text-center font-bold">
                      <Rich text={c} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* بطاقات الحفظ */}
      <section id="cards" className="mt-20" aria-label="بطاقات الحفظ">
        <h2 className="h2">بطاقات الحفظ</h2>
        <p className="mt-2 font-semibold text-ink2">{STATS.cards} بطاقة. اقلب، قيّم نفسك، واللي حفظته يختفي.</p>
        <div className="mx-auto mt-6 max-w-2xl">
          <Flashcards />
        </div>
      </section>
    </main>
  );
}
