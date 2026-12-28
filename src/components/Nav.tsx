"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LESSONS } from "@/lib/content";
import { Icon, Logo, type IconName } from "./Icons";
import { useProgress } from "./ProgressProvider";

const TABS: { href: string; label: string; icon: IconName }[] = [
  { href: "/", label: "المسار", icon: "path" },
  { href: "/summary", label: "الخلاصة", icon: "summary" },
  { href: "/plan", label: "الخطة", icon: "plan" },
  { href: "/exam", label: "الامتحان", icon: "exam" },
];

export default function Nav() {
  const pathname = usePathname();
  const { lessons, status } = useProgress();
  const total = LESSONS.length;
  const done = LESSONS.filter((l) => lessons[l.slug]?.completed).length;
  const active = (href: string) => (href === "/" ? pathname === "/" || pathname.startsWith("/lesson") : pathname.startsWith(href));
  const C = 2 * Math.PI * 15;

  return (
    <>
      <header className="fixed inset-x-0 top-3 z-50 px-3">
        <div className="glass mx-auto flex h-[60px] max-w-5xl items-center justify-between gap-2 rounded-full ps-2.5 pe-2.5">
          <Link href="/" className="flex items-center gap-2.5 rounded-full pe-3" aria-label="عزم — الرئيسية">
            <Logo size={40} />
            <span className="leading-tight">
              <span className="block text-lg font-extrabold">عَزْم</span>
              <span className="block text-[0.68rem] font-bold text-ink2">فيزياء ٣ث · الباب الثاني</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="التنقل الرئيسي">
            {TABS.map((t) => (
              <Link
                key={t.href}
                href={t.href}
                aria-current={active(t.href) ? "page" : undefined}
                className={`flex h-11 items-center gap-2 rounded-full px-4 text-sm font-bold transition-colors ${active(t.href) ? "bg-ink text-white" : "text-ink2 hover:bg-white/70 hover:text-ink"}`}
              >
                <Icon name={t.icon} size={18} />
                {t.label}
              </Link>
            ))}
          </nav>

          <Link href="/#path" className="flex h-11 items-center gap-2 rounded-full bg-white/70 ps-3 pe-1.5 text-sm font-extrabold" aria-label={`اتقفل ${done} من ${total} محطة`}>
            <span className="num">{status === "loading" ? "·· " : `${done}/${total}`}</span>
            <svg width="34" height="34" viewBox="0 0 36 36" aria-hidden="true">
              <circle cx="18" cy="18" r="15" fill="none" stroke="rgba(23,20,31,.1)" strokeWidth="4" />
              <circle
                cx="18"
                cy="18"
                r="15"
                fill="none"
                stroke="url(#ring-g)"
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray={C}
                strokeDashoffset={C * (1 - done / total)}
                transform="rotate(-90 18 18)"
                style={{ transition: "stroke-dashoffset .8s cubic-bezier(.2,.8,.2,1)" }}
              />
              <defs>
                <linearGradient id="ring-g" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#ffb648" />
                  <stop offset="1" stopColor="#f0364a" />
                </linearGradient>
              </defs>
            </svg>
          </Link>
        </div>
      </header>

      <nav className="fixed inset-x-0 bottom-3 z-50 px-3 md:hidden" aria-label="التنقل السفلي">
        <div className="glass mx-auto flex max-w-md items-stretch justify-between gap-1 rounded-full p-1.5">
          {TABS.map((t) => (
            <Link
              key={t.href}
              href={t.href}
              aria-current={active(t.href) ? "page" : undefined}
              className={`flex min-h-[52px] flex-1 flex-col items-center justify-center gap-0.5 rounded-full text-[0.7rem] font-bold transition-colors ${active(t.href) ? "bg-ink text-white" : "text-ink2"}`}
            >
              <Icon name={t.icon} size={21} />
              {t.label}
            </Link>
          ))}
        </div>
      </nav>
    </>
  );
}
