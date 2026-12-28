import { boolean, integer, pgTable, serial, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";

// نتيجة اختبار كل محطة لكل جهاز (بدون تسجيل دخول)
export const lessonProgress = pgTable(
  "lesson_progress",
  {
    id: serial("id").primaryKey(),
    deviceId: text("device_id").notNull(),
    slug: text("slug").notNull(),
    bestScore: integer("best_score").notNull().default(0),
    total: integer("total").notNull().default(0),
    completed: boolean("completed").notNull().default(false),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("lesson_progress_device_slug").on(t.deviceId, t.slug)],
);

// حالة كل بطاقة حفظ
export const cardMarks = pgTable(
  "card_marks",
  {
    id: serial("id").primaryKey(),
    deviceId: text("device_id").notNull(),
    cardId: text("card_id").notNull(),
    known: boolean("known").notNull().default(false),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("card_marks_device_card").on(t.deviceId, t.cardId)],
);

// خطة التقفيل المختارة
export const studyPlans = pgTable("study_plans", {
  deviceId: text("device_id").primaryKey(),
  days: integer("days").notNull(),
  startedAt: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
});
