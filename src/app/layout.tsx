import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import Nav from "@/components/Nav";
import { Icon, Logo } from "@/components/Icons";
import { ProgressProvider } from "@/components/ProgressProvider";
import { DEV } from "@/lib/content";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "عَزْم — فيزياء ٣ ثانوي · الباب الثاني", template: "%s · عَزْم" },
  description: "التأثير المغناطيسي للتيار الكهربي وأجهزة القياس: ١٠ محطات، كل محطة مشهد 3D يشرح، قانون، مثال محلول، واختبار.",
};

export const viewport: Viewport = { themeColor: "#f4efe8", width: "device-width", initialScale: 1 };

function Footer() {
  return (
    <footer className="mx-auto mt-24 max-w-6xl px-4 pb-28 md:pb-10">
      <div className="glass-ink flex flex-col gap-7 p-6 sm:p-9 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <Logo size={56} />
          <div>
            <p className="text-2xl font-extrabold">عَزْم</p>
            <p className="mt-0.5 text-sm font-semibold text-white/60">فيزياء ٣ ثانوي · الباب الثاني · التأثير المغناطيسي للتيار وأجهزة القياس</p>
          </div>
        </div>
        <div className="flex flex-col gap-3 md:items-end">
          <p className="text-sm font-bold text-white/60">
            مطوّر الموقع: <span className="text-lg font-extrabold text-white">{DEV.name}</span>
          </p>
          <div className="flex flex-wrap gap-2.5">
            <a href={`tel:${DEV.phone}`} className="btn bg-white text-ink">
              <Icon name="phone" size={18} />
              تواصل <span className="num">{DEV.phone}</span>
            </a>
            <a href={`https://wa.me/${DEV.wa}`} target="_blank" rel="noopener noreferrer" className="btn bg-white/12 text-white hover:bg-white/20">
              واتساب
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Inter:wght@500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body>
        <div className="bg-mesh" aria-hidden="true" />
        <svg className="bg-field" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" fill="none" stroke="#17141f" strokeWidth="1.2" aria-hidden="true">
          {[60, 120, 190, 270, 360, 460].map((r) => (
            <g key={r}>
              <ellipse cx="330" cy="400" rx={r * 1.25} ry={r} />
              <ellipse cx="870" cy="400" rx={r * 1.25} ry={r} />
            </g>
          ))}
        </svg>
        <ProgressProvider>
          <Nav />
          {children}
          <Footer />
        </ProgressProvider>
      </body>
    </html>
  );
}
