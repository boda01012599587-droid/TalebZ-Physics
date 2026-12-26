import Link from "next/link";
import Formula from "@/components/Formula";
import { GlassIcon, Icon, type IconName } from "@/components/Icons";
import LawCompass from "@/components/LawCompass";
import PathMap, { ResumeCTA } from "@/components/PathMap";
import Stage from "@/components/Stage";
import { EXAM_SIZE, STATS } from "@/lib/content";

const MOVES: { icon: IconName; tone: "0" | "1" | "2" | "3"; title: string; line: string }[] = [
  { icon: "play", tone: "0", title: "شوف", line: "مشهد 3D بيتحرك ويشرح نفسه." },
  { icon: "bolt", tone: "2", title: "القانون", line: "قانون واحد. كل رمز بلونه ووحدته." },
  { icon: "summary", tone: "1", title: "حل", line: "مثال محلول خطوة خطوة." },
  { icon: "exam", tone: "3", title: "اقفل", line: "٤ أسئلة. عدّيتهم؟ المحطة اتقفلت." },
];

export default function Home() {
  const stats = [
    { n: STATS.lessons, label: "محطة" },
    { n: STATS.lessons, label: "مشهد 3D" },
    { n: STATS.questions, label: "سؤال" },
    { n: STATS.cards, label: "بطاقة حفظ" },
  ];

  return (
    <main>
      {/* ───── الواجهة ───── */}
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 pt-28 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:gap-6 lg:pt-36">
        <div>
          <p className="kicker reveal">فيزياء ٣ ثانوي · الباب الثاني</p>
          <h1 className="display reveal reveal-2 mt-4">
            شوفها مرّة.
            <br />
            <span className="grad-text pb-3">تحفظها للأبد.</span>
          </h1>
          <p className="reveal reveal-3 mt-5 max-w-xl text-lg font-semibold leading-relaxed text-ink2">
            التأثير المغناطيسي للتيار وأجهزة القياس في {STATS.lessons} محطات. كل محطة: مشهد 3D يشرح، قانون واحد، مثال محلول، واختبار يقفلها.
          </p>
          <div className="reveal reveal-4 mt-7 flex flex-wrap gap-3">
            <ResumeCTA />
            <Link href="/summary" className="btn btn-glass">
              الخلاصة في صفحة
            </Link>
          </div>
          <dl className="reveal reveal-4 mt-9 grid max-w-lg grid-cols-4 gap-2">
            {stats.map((s) => (
              <div key={s.label} className="glass-soft px-2 py-3 text-center">
                <dd className="num text-2xl font-extrabold sm:text-3xl">{s.n}</dd>
                <dt className="mt-0.5 text-[0.72rem] font-bold text-ink2 sm:text-xs">{s.label}</dt>
              </div>
            ))}
          </dl>
        </div>

        <div className="reveal reveal-2 relative mx-auto w-full max-w-[520px]">
          <div className="glass aspect-square overflow-hidden rounded-[48px]">
            <Stage slug="torque" variant="hero" />
          </div>
          <div className="glass-soft absolute -top-4 start-5 flex items-center gap-2.5 rounded-full py-2 ps-2 pe-4 shadow-lg">
            <GlassIcon name="torque" tone="1" size="sm" />
            <span className="text-sm font-extrabold">عزم الازدواج · شغّال قدامك</span>
          </div>
          <div className="glass absolute -bottom-5 end-4 rounded-3xl px-5 py-3">
            <Formula tex="τ = B I A N sinθ" className="text-xl sm:text-2xl" />
          </div>
        </div>
      </section>

      {/* ───── لغة الألوان ───── */}
      <section className="mx-auto mt-16 max-w-6xl px-4" aria-label="لغة الألوان">
        <div className="glass-soft flex flex-wrap items-center justify-center gap-x-8 gap-y-3 rounded-full px-6 py-3.5 text-sm font-bold">
          <span className="text-ink2">لغة واحدة في الموقع كله:</span>
          <span className="flex items-center gap-2"><i className="h-3.5 w-3.5 rounded-full bg-cur shadow-[0_0_12px_var(--I)]" />التيار <Formula tex="I" /></span>
          <span className="flex items-center gap-2"><i className="h-3.5 w-3.5 rounded-full bg-fld shadow-[0_0_12px_var(--B)]" />المجال <Formula tex="B" /></span>
          <span className="flex items-center gap-2"><i className="h-3.5 w-3.5 rounded-full bg-frc shadow-[0_0_12px_var(--F)]" />القوة والعزم <Formula tex="F" /></span>
        </div>
      </section>

      {/* ───── المسار ───── */}
      <section id="path" className="mx-auto mt-20 max-w-6xl px-4">
        <p className="kicker">المسار</p>
        <h2 className="h2 mt-2">{STATS.lessons} محطات. دايرة واحدة.</h2>
        <p className="mt-2 max-w-xl font-semibold text-ink2">امشي بالترتيب. كل محطة تقفلها، التيار يوصل للي بعدها.</p>
        <div className="mt-8">
          <PathMap />
        </div>
      </section>

      {/* ───── ٤ حركات ───── */}
      <section className="mx-auto mt-24 max-w-6xl px-4">
        <p className="kicker">جوّه كل محطة</p>
        <h2 className="h2 mt-2">أربع حركات. مفيش كلام زيادة.</h2>
        <ol className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {MOVES.map((m, i) => (
            <li key={m.title} className="glass flex flex-col gap-4 p-5">
              <div className="flex items-center justify-between">
                <GlassIcon name={m.icon} tone={m.tone} size="lg" />
                <span className="num text-5xl font-extrabold text-ink/10">{i + 1}</span>
              </div>
              <div>
                <h3 className="text-2xl font-extrabold">{m.title}</h3>
                <p className="mt-1 font-semibold leading-relaxed text-ink2">{m.line}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* ───── بوصلة القوانين ───── */}
      <section className="mx-auto mt-24 max-w-6xl px-4">
        <p className="kicker">بوصلة القوانين</p>
        <h2 className="h2 mt-2">محتار تستخدم أنهي قانون؟</h2>
        <p className="mt-2 max-w-xl font-semibold text-ink2">اختار شكل المسألة، والقانون يطلعلك.</p>
        <div className="mt-8">
          <LawCompass />
        </div>
      </section>

      {/* ───── اقفل الباب ───── */}
      <section className="mx-auto mt-24 grid max-w-6xl gap-3 px-4 md:grid-cols-3">
        {[
          { href: "/plan", icon: "plan" as const, tone: "2" as const, title: "خطة التقفيل", line: "٣ أو ٥ أو ٧ أيام. كل يوم معروف فيه إيه." },
          { href: "/summary#cards", icon: "cards" as const, tone: "0" as const, title: "بطاقات الحفظ", line: `${STATS.cards} بطاقة: لو كذا… يبقى كذا.` },
          { href: "/exam", icon: "exam" as const, tone: "3" as const, title: "امتحان الباب", line: `${EXAM_SIZE} سؤال عشوائي من كل المحطات.` },
        ].map((c) => (
          <Link key={c.href} href={c.href} className="glass station group">
            <GlassIcon name={c.icon} tone={c.tone} size="lg" />
            <div>
              <h3 className="text-2xl font-extrabold">{c.title}</h3>
              <p className="mt-1 font-semibold leading-relaxed text-ink2">{c.line}</p>
            </div>
            <span className="mt-auto grid h-10 w-10 place-items-center self-end rounded-full bg-ink text-white transition-transform group-hover:-translate-x-1">
              <Icon name="arrow" size={18} />
            </span>
          </Link>
        ))}
      </section>
    </main>
  );
}
