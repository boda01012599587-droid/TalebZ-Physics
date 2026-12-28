import type { Metadata } from "next";
import PlanBoard from "@/components/PlanBoard";

export const metadata: Metadata = { title: "خطة التقفيل", description: "خطة ٣ أو ٥ أو ٧ أيام لتقفيل الباب الثاني كامل." };

export default function PlanPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 pt-28 lg:pt-36">
      <p className="kicker reveal">خطة التقفيل</p>
      <h1 className="display reveal reveal-2 mt-3">
        مش محتار.
        <br />
        <span className="grad-text pb-3">عارف هتعمل إيه.</span>
      </h1>
      <p className="reveal reveal-3 mt-4 max-w-xl text-lg font-semibold leading-relaxed text-ink2">اختار المدة. كل يوم فيه محطاته، وآخر يوم امتحان الباب.</p>
      <div className="reveal reveal-4 mt-10">
        <PlanBoard />
      </div>
    </main>
  );
}
