import type { ReactNode } from "react";

// صيغة مصغّرة: {بسط}/{مقام} · _x أو _{..} للسفلي · ^ للعلوي
type Node = { t: "txt"; v: string } | { t: "frac"; a: Node[]; b: Node[] } | { t: "sub" | "sup"; v: Node[] };

function parse(s: string): Node[] {
  let i = 0;
  const group = (): string => {
    let depth = 0;
    const start = i + 1;
    for (; i < s.length; i++) {
      if (s[i] === "{") depth++;
      else if (s[i] === "}") {
        depth--;
        if (depth === 0) {
          const inner = s.slice(start, i);
          i++;
          return inner;
        }
      }
    }
    return s.slice(start);
  };
  const out: Node[] = [];
  let buf = "";
  const flush = () => {
    if (buf) out.push({ t: "txt", v: buf });
    buf = "";
  };
  while (i < s.length) {
    const ch = s[i];
    if (ch === "{") {
      const a = group();
      flush();
      if (s[i] === "/" && s[i + 1] === "{") {
        i++;
        const b = group();
        out.push({ t: "frac", a: parse(a), b: parse(b) });
      } else out.push(...parse(a));
    } else if (ch === "_" || ch === "^") {
      flush();
      i++;
      let inner = "";
      if (s[i] === "{") inner = group();
      else {
        inner = s[i] ?? "";
        i++;
      }
      out.push({ t: ch === "_" ? "sub" : "sup", v: parse(inner) });
    } else {
      buf += ch;
      i++;
    }
  }
  flush();
  return out;
}

// لغة الألوان: المجال بنفسجي · التيار برتقالي · القوة والعزم أخضر
const TONE: Record<string, string> = { B: "fx-B", I: "fx-I", F: "fx-F", "τ": "fx-F" };

function paint(text: string, key: string): ReactNode {
  const parts: ReactNode[] = [];
  let plain = "";
  [...text].forEach((ch, i) => {
    const prev = text[i - 1] ?? " ";
    const next = text[i + 1] ?? " ";
    const isolated = !/[A-Za-z]/.test(prev) && !/[A-Za-z]/.test(next);
    if (TONE[ch] && isolated) {
      if (plain) parts.push(plain);
      plain = "";
      parts.push(
        <span key={`${key}-${i}`} className={TONE[ch]}>
          {ch}
        </span>,
      );
    } else plain += ch;
  });
  if (plain) parts.push(plain);
  return parts;
}

function render(nodes: Node[], key: string, color: boolean): ReactNode[] {
  return nodes.map((n, i) => {
    const k = `${key}.${i}`;
    if (n.t === "txt") return <span key={k}>{color ? paint(n.v, k) : n.v}</span>;
    if (n.t === "frac")
      return (
        <span key={k} className="fx-frac">
          <span>{render(n.a, `${k}a`, color)}</span>
          <span>{render(n.b, `${k}b`, color)}</span>
        </span>
      );
    return n.t === "sub" ? <sub key={k}>{render(n.v, k, false)}</sub> : <sup key={k}>{render(n.v, k, false)}</sup>;
  });
}

export default function Formula({ tex, className = "" }: { tex: string; className?: string }) {
  return <span className={`fx ${className}`}>{render(parse(tex), "f", true)}</span>;
}

/** نص عادي: يحدد الاتجاه (عربي ← RTL) ويحوّل X_y إلى رمز سفلي */
export function Rich({ text, className }: { text: string; className?: string }) {
  const rtl = /[\u0600-\u06FF]/.test(text);
  const parts = text.split(/([A-Za-zτθ])_([A-Za-z0-9])/g);
  const out: ReactNode[] = [];
  for (let i = 0; i < parts.length; i += 3) {
    if (parts[i]) out.push(parts[i]);
    if (parts[i + 1])
      out.push(
        <span key={i}>
          {parts[i + 1]}
          <sub className="text-[0.68em]">{parts[i + 2]}</sub>
        </span>,
      );
  }
  return (
    <span dir={rtl ? "rtl" : "ltr"} className={className}>
      {out}
    </span>
  );
}
