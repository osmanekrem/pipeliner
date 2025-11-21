import { jsonb, pgEnum, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { pipeline } from "./pipeline";

export const executionStatus = pgEnum("execution_status", [
  "running",
  "success",
  "failed",
]);

export const execution = pgTable("execution", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  pipelineId: text("pipeline_id")
    .notNull()
    .references(() => pipeline.id, { onDelete: "cascade" }),
  inngestEventId: text("inngest_event_id").notNull(),
  startedAt: timestamp("started_at").notNull().defaultNow(),
  completedAt: timestamp("completed_at"),
  status: executionStatus("status").notNull().default("running"),
  error: text("error"),
  errorStack: text("error_stack"),
  result: jsonb("result"),
});
