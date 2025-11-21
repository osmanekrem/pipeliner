CREATE TYPE "public"."execution_status" AS ENUM('running', 'success', 'failed');--> statement-breakpoint
ALTER TYPE "public"."node_type" ADD VALUE 'WEBHOOK_TRIGGER';--> statement-breakpoint
CREATE TABLE "execution" (
	"id" text PRIMARY KEY NOT NULL,
	"pipeline_id" text NOT NULL,
	"inngest_event_id" text NOT NULL,
	"started_at" timestamp DEFAULT now() NOT NULL,
	"completed_at" timestamp,
	"status" "execution_status" DEFAULT 'running' NOT NULL,
	"error" text,
	"error_stack" text,
	"result" jsonb
);
--> statement-breakpoint
ALTER TABLE "execution" ADD CONSTRAINT "execution_pipeline_id_pipeline_id_fk" FOREIGN KEY ("pipeline_id") REFERENCES "public"."pipeline"("id") ON DELETE cascade ON UPDATE no action;