import { getDb } from "@/db";
import { cardMarks, lessonProgress, studyPlans } from "@/db/schema";
import { CARD_IDS, EXAM_SIZE, LESSONS, PASS_RATIO } from "@/lib/content";
import { and, eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

const DEVICE_RE = /^[a-zA-Z0-9-]{8,64}$/;
const bad = (message: string, status = 400) => Response.json({ ok: false, message }, { status });

async function snapshot(device: string) {
  const db = getDb();
  const [lessons, cards, plans] = await Promise.all([
    db.select().from(lessonProgress).where(eq(lessonProgress.deviceId, device)),
    db.select().from(cardMarks).where(eq(cardMarks.deviceId, device)),
    db.select().from(studyPlans).where(eq(studyPlans.deviceId, device)),
  ]);
  return {
    ok: true,
    lessons: lessons.map((l) => ({ slug: l.slug, bestScore: l.bestScore, total: l.total, completed: l.completed })),
    cards: cards.map((c) => ({ cardId: c.cardId, known: c.known })),
    plan: plans[0] ? { days: plans[0].days, startedAt: plans[0].startedAt.toISOString() } : null,
  };
}

export async function GET(req: Request) {
  const device = new URL(req.url).searchParams.get("device") ?? "";
  if (!DEVICE_RE.test(device)) return bad("معرّف الجهاز غير صالح");
  try {
    return Response.json(await snapshot(device));
  } catch {
    return bad("تعذّر قراءة التقدّم", 500);
  }
}

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return bad("طلب غير صالح");
  }
  const device = typeof body.device === "string" ? body.device : "";
  if (!DEVICE_RE.test(device)) return bad("معرّف الجهاز غير صالح");

  try {
    const db = getDb();
    if (body.kind === "quiz") {
      const slug = typeof body.slug === "string" ? body.slug : "";
      const score = Number(body.score);
      const total = Number(body.total);
      const lesson = LESSONS.find((l) => l.slug === slug);
      const expected = slug === "final" ? EXAM_SIZE : lesson?.quiz.length;
      if (!expected) return bad("محطة غير معروفة");
      if (!Number.isInteger(score) || total !== expected || score < 0 || score > total) return bad("نتيجة غير صالحة");

      const [prev] = await db
        .select()
        .from(lessonProgress)
        .where(and(eq(lessonProgress.deviceId, device), eq(lessonProgress.slug, slug)));
      const bestScore = Math.max(prev?.bestScore ?? 0, score);
      const completed = Boolean(prev?.completed) || score / total >= PASS_RATIO;
      await db
        .insert(lessonProgress)
        .values({ deviceId: device, slug, bestScore, total, completed })
        .onConflictDoUpdate({
          target: [lessonProgress.deviceId, lessonProgress.slug],
          set: { bestScore, total, completed, updatedAt: new Date() },
        });
    } else if (body.kind === "card") {
      const cardId = typeof body.cardId === "string" ? body.cardId : "";
      if (!CARD_IDS.includes(cardId)) return bad("بطاقة غير معروفة");
      const known = body.known === true;
      await db
        .insert(cardMarks)
        .values({ deviceId: device, cardId, known })
        .onConflictDoUpdate({
          target: [cardMarks.deviceId, cardMarks.cardId],
          set: { known, updatedAt: new Date() },
        });
    } else if (body.kind === "plan") {
      const days = Number(body.days);
      if (days === 0) {
        await db.delete(studyPlans).where(eq(studyPlans.deviceId, device));
      } else if ([3, 5, 7].includes(days)) {
        const startedAt = new Date();
        await db
          .insert(studyPlans)
          .values({ deviceId: device, days, startedAt })
          .onConflictDoUpdate({ target: studyPlans.deviceId, set: { days, startedAt } });
      } else {
        return bad("عدد أيام غير صالح");
      }
    } else {
      return bad("نوع غير معروف");
    }
    return Response.json(await snapshot(device));
  } catch {
    return bad("تعذّر الحفظ", 500);
  }
}
