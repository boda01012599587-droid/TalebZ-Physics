CREATE TABLE "card_marks" (
	"id" serial PRIMARY KEY,
	"device_id" text NOT NULL,
	"card_id" text NOT NULL,
	"known" boolean DEFAULT false NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "lesson_progress" (
	"id" serial PRIMARY KEY,
	"device_id" text NOT NULL,
	"slug" text NOT NULL,
	"best_score" integer DEFAULT 0 NOT NULL,
	"total" integer DEFAULT 0 NOT NULL,
	"completed" boolean DEFAULT false NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "study_plans" (
	"device_id" text PRIMARY KEY,
	"days" integer NOT NULL,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "card_marks_device_card" ON "card_marks" ("device_id","card_id");--> statement-breakpoint
CREATE UNIQUE INDEX "lesson_progress_device_slug" ON "lesson_progress" ("device_id","slug");