"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

export type LessonState = { bestScore: number; total: number; completed: boolean };
export type Plan = { days: number; startedAt: string } | null;
type Snap = { lessons: Record<string, LessonState>; cards: Record<string, boolean>; plan: Plan };
type Status = "loading" | "ready" | "error";
type Ctx = Snap & { status: Status; post: (body: Record<string, unknown>) => Promise<boolean>; retry: () => void };

const EMPTY: Snap = { lessons: {}, cards: {}, plan: null };
const ProgressCtx = createContext<Ctx>({ ...EMPTY, status: "loading", post: async () => false, retry: () => {} });
const KEY = "azm-device";
let memoryId: string | null = null;

function newId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  return `d-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

function deviceId() {
  try {
    let id = window.localStorage.getItem(KEY);
    if (!id) {
      id = newId();
      window.localStorage.setItem(KEY, id);
    }
    return id;
  } catch {
    if (!memoryId) memoryId = newId();
    return memoryId;
  }
}

type ApiSnap = {
  ok: boolean;
  lessons?: { slug: string; bestScore: number; total: number; completed: boolean }[];
  cards?: { cardId: string; known: boolean }[];
  plan?: Plan;
};

function toSnap(j: ApiSnap): Snap {
  return {
    lessons: Object.fromEntries((j.lessons ?? []).map((l) => [l.slug, { bestScore: l.bestScore, total: l.total, completed: l.completed }])),
    cards: Object.fromEntries((j.cards ?? []).map((c) => [c.cardId, c.known])),
    plan: j.plan ?? null,
  };
}

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [snap, setSnap] = useState<Snap>(EMPTY);
  const [status, setStatus] = useState<Status>("loading");
  const id = useRef<string | null>(null);

  const load = useCallback(async () => {
    setStatus("loading");
    try {
      if (!id.current) id.current = deviceId();
      const res = await fetch(`/api/progress?device=${encodeURIComponent(id.current)}`, { cache: "no-store" });
      const j = (await res.json()) as ApiSnap;
      if (!res.ok || !j.ok) throw new Error("load");
      setSnap(toSnap(j));
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const post = useCallback(async (body: Record<string, unknown>) => {
    try {
      if (!id.current) id.current = deviceId();
      const res = await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...body, device: id.current }),
      });
      const j = (await res.json()) as ApiSnap;
      if (!res.ok || !j.ok) return false;
      setSnap(toSnap(j));
      setStatus("ready");
      return true;
    } catch {
      return false;
    }
  }, []);

  const value = useMemo(() => ({ ...snap, status, post, retry: load }), [snap, status, post, load]);
  return <ProgressCtx.Provider value={value}>{children}</ProgressCtx.Provider>;
}

export const useProgress = () => useContext(ProgressCtx);
