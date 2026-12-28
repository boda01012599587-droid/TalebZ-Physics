import type { ReactNode } from "react";

const letter = (ch: string) => (
  <>
    <circle cx="12" cy="12" r="7.5" />
    <path d="M1.8 12h2.7M19.5 12h2.7" />
    <text x="12" y="15.6" textAnchor="middle" fontSize="10" fontWeight="800" fill="currentColor" stroke="none" fontFamily="ui-rounded, system-ui, sans-serif">
      {ch}
    </text>
  </>
);

const PATHS = {
  // محطات المنهج
  wire: (
    <>
      <path d="M12 2.5v19" />
      <path d="M17.6 9.4c1.5.7 2.4 1.6 2.4 2.6 0 2.2-3.6 4-8 4s-8-1.8-8-4c0-1 .9-1.9 2.4-2.6" />
      <path d="M15 12.6c-.6.5-1.7.9-3 .9s-2.4-.4-3-.9" />
    </>
  ),
  loop: (
    <>
      <ellipse cx="12" cy="13" rx="8.5" ry="4.5" />
      <path d="M12 16V4M9 6.8 12 4l3 2.8" />
    </>
  ),
  solenoid: (
    <>
      <path d="M2 12h2.5M19.5 12H22" />
      <ellipse cx="6.5" cy="12" rx="2" ry="5.5" />
      <ellipse cx="10.2" cy="12" rx="2" ry="5.5" />
      <ellipse cx="13.8" cy="12" rx="2" ry="5.5" />
      <ellipse cx="17.5" cy="12" rx="2" ry="5.5" />
    </>
  ),
  force: (
    <>
      <path d="M3 17.5h18" />
      <path d="M12 14V4M8.2 7.6 12 4l3.8 3.6" />
      <path d="M5 21h2M11 21h2M17 21h2" opacity=".6" />
    </>
  ),
  parallel: (
    <>
      <path d="M7 3v18M17 3v18" />
      <path d="M9.6 12h4.8M11.4 9.8 9.4 12l2 2.2M12.6 9.8l2 2.2-2 2.2" />
    </>
  ),
  torque: (
    <>
      <path d="M8.5 6.5 16 8v10.5l-7.5-1.5z" />
      <path d="M12 2.5v3M12 19.5v2" />
      <path d="M4.2 13.5A8 8 0 0 1 6 7.2M4 8.2l2-1.2.9 2.2" />
      <path d="M19.8 10.5a8 8 0 0 1-1.8 6.3M20 15.8l-2 1.2-.9-2.2" />
    </>
  ),
  galvo: (
    <>
      <path d="M3.5 17a8.5 8.5 0 0 1 17 0" />
      <path d="M12 17l4.2-6.6" />
      <circle cx="12" cy="17" r="1.2" fill="currentColor" />
      <path d="M6 20.5h12" />
    </>
  ),
  ammeter: letter("A"),
  voltmeter: letter("V"),
  ohmmeter: letter("Ω"),
  // واجهة
  play: <path d="M8 5.2v13.6a.8.8 0 0 0 1.2.7l11-6.8a.8.8 0 0 0 0-1.4l-11-6.8A.8.8 0 0 0 8 5.2z" fill="currentColor" stroke="none" />,
  pause: <path d="M8 5v14M16 5v14" strokeWidth="3" />,
  prev: <path d="M9 6l6 6-6 6" />,
  next: <path d="M15 6l-6 6 6 6" />,
  replay: (
    <>
      <path d="M4 12a8 8 0 1 0 2.6-5.9" />
      <path d="M4 4.5v4h4" />
    </>
  ),
  sound: (
    <>
      <path d="M4 9.5v5h3.5l4.5 4v-13l-4.5 4z" />
      <path d="M15.5 9a4.2 4.2 0 0 1 0 6M18.2 6.5a7.8 7.8 0 0 1 0 11" />
    </>
  ),
  mute: (
    <>
      <path d="M4 9.5v5h3.5l4.5 4v-13l-4.5 4z" />
      <path d="M16 9.5l5 5M21 9.5l-5 5" />
    </>
  ),
  check: <path d="M5 12.5l4.5 4.5L19 7.5" strokeWidth="2.4" />,
  close: <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" strokeWidth="2.2" />,
  arrow: <path d="M19 12H5M11 6l-6 6 6 6" />,
  path: (
    <>
      <circle cx="5.5" cy="18.5" r="2" />
      <circle cx="18.5" cy="5.5" r="2" />
      <path d="M7.5 18.5H14a3.5 3.5 0 0 0 0-7h-4a3.5 3.5 0 0 1 0-7h6.5" />
    </>
  ),
  summary: (
    <>
      <rect x="4.5" y="3.5" width="15" height="17" rx="3.5" />
      <path d="M8.5 8.5h7M8.5 12h7M8.5 15.5h4" />
    </>
  ),
  plan: (
    <>
      <rect x="3.5" y="5" width="17" height="15.5" rx="3.5" />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
      <path d="M8.5 15l2 2 4-4" />
    </>
  ),
  exam: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="4.5" />
      <circle cx="12" cy="12" r="1" fill="currentColor" />
    </>
  ),
  cards: (
    <>
      <rect x="3.5" y="7" width="13" height="13" rx="3" />
      <path d="M8 4h9.5a3 3 0 0 1 3 3v9.5" />
    </>
  ),
  bolt: <path d="M13 2.5 5 13.5h6l-1 8 8-11h-6z" />,
  hand: (
    <>
      <path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V10" />
      <path d="M12 10V4.5a1.5 1.5 0 0 1 3 0V11" />
      <path d="M15 11V7a1.5 1.5 0 0 1 3 0v7.5a6 6 0 0 1-6 6h-.8a6 6 0 0 1-4.9-2.6L4 13.2a1.5 1.5 0 0 1 2.4-1.7L9 14" />
    </>
  ),
  phone: <path d="M6.5 3.5h3l1.5 4-2 1.5a12 12 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2.2 2A17 17 0 0 1 4.500 5.700 2 2 0 0 1 6.500 3.500z" />,
  trap: (
    <>
      <path d="M12 3.5 2.5 20h19z" />
      <path d="M12 10v4.5M12 17.4v.1" strokeWidth="2.2" />
    </>
  ),
  compass: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="m15.5 8.500-2 5-5 2 2-5z" />
    </>
  ),
  youtube: (
    <>
      <rect x="2.5" y="5.500" width="19" height="13" rx="4" />
      <path d="M10 9.200v5.600l5-2.800z" fill="currentColor" stroke="none" />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 22, className }: { name: IconName; size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      {PATHS[name]}
    </svg>
  );
}

export function GlassIcon({ name, tone = "0", size = "md", className = "" }: { name: IconName; tone?: "0" | "1" | "2" | "3" | "ink" | "off"; size?: "sm" | "md" | "lg"; className?: string }) {
  const px = size === "sm" ? 20 : size === "lg" ? 34 : 27;
  return (
    <span className={`gicon gicon-${tone} ${size === "sm" ? "gicon-sm" : size === "lg" ? "gicon-lg" : ""} ${className}`}>
      <Icon name={name} size={px} />
    </span>
  );
}

export function Logo({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <defs>
        <linearGradient id="lg-a" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffb648" />
          <stop offset=".5" stopColor="#ff5a6a" />
          <stop offset="1" stopColor="#7a5cff" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="12.500" fill="url(#lg-a)" />
      <rect x="1" y="1" width="38" height="19" rx="11.500" fill="#fff" opacity=".22" />
      <path d="M15 12.500 26 14.500v13L15 25.500z" fill="none" stroke="#fff" strokeWidth="2.400" strokeLinejoin="round" />
      <path d="M20.500 8v24" stroke="#fff" strokeWidth="1.600" strokeLinecap="round" opacity=".7" />
      <path d="M9 22a11 11 0 0 1 2.500-8.500M31 18a11 11 0 0 1-2.500 8.500" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
