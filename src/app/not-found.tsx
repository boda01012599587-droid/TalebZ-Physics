import Link from "next/link";
import { Icon } from "@/components/Icons";

export default function NotFound() {
  return (
    <main className="mx-auto grid min-h-[70vh] max-w-2xl place-items-center px-4 pt-32 text-center">
      <div>
        <p className="num text-[clamp(5rem,20vw,9rem)] font-extrabold leading-none text-ink/10">404</p>
        <h1 className="h2 mt-2">المحطة دي مش على المسار.</h1>
        <p className="mt-3 text-lg font-semibold text-ink2">ارجع للمسار واختار محطة من العشرة.</p>
        <Link href="/#path" className="btn btn-ink mt-7">
          ارجع للمسار
          <Icon name="arrow" size={18} />
        </Link>
      </div>
    </main>
  );
}
