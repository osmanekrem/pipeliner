import { relations } from "drizzle-orm";
import { jsonb, pgEnum, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { user } from "./auth";
import { credential } from "./credential";

export const pipeline = pgTable("pipeline", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  name: text("name").notNull(),
  createdAt: timestamp("created_at")
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: timestamp("updated_at")
    .notNull()
    .$onUpdateFn(() => new Date()),

  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
});

export const nodeType = pgEnum("node_type", [
  "INITIAL",
  "MANUAL_TRIGGER",
  "HTTP_REQUEST",
  "WEBHOOK_TRIGGER",
  "GEMINI",
  "JAVASCRIPT",
  "IF",
]);

export const node = pgTable("node", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  pipelineId: text("pipeline_id")
    .notNull()
    .references(() => pipeline.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  type: nodeType("type").notNull(),
  data: jsonb("data").default({}),
  position: jsonb("position").notNull(),

  createdAt: timestamp("created_at")
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: timestamp("updated_at")
    .notNull()
    .$onUpdateFn(() => new Date()),
  credentialId: text("credential_id").references(() => credential.id, {
    onDelete: "set null",
  }),
});

export const edge = pgTable("edge", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  pipelineId: text("pipeline_id")
    .notNull()
    .references(() => pipeline.id, { onDelete: "cascade" }),
  sourceNodeId: text("source_node_id")
    .notNull()
    .references(() => node.id, { onDelete: "cascade" }),
  targetNodeId: text("target_node_id")
    .notNull()
    .references(() => node.id, { onDelete: "cascade" }),
  sourceOutput: text("source_output_id").default("main"),
  targetInput: text("target_input_id").default("main"),

  createdAt: timestamp("created_at")
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: timestamp("updated_at")
    .notNull()
    .$onUpdateFn(() => new Date()),
});

export const pipelineRelations = relations(pipeline, ({ many }) => ({
  nodes: many(node),
  edges: many(edge),
}));

export const nodeRelations = relations(node, ({ one, many }) => ({
  pipeline: one(pipeline, {
    fields: [node.pipelineId],
    references: [pipeline.id],
  }),
  edges: many(edge),
}));

export const edgeRelations = relations(edge, ({ one }) => ({
  pipeline: one(pipeline, {
    fields: [edge.pipelineId],
    references: [pipeline.id],
  }),
  sourceNode: one(node, {
    fields: [edge.sourceNodeId],
    references: [node.id],
  }),
  targetNode: one(node, {
    fields: [edge.targetNodeId],
    references: [node.id],
  }),
}));

export type Pipeline = typeof pipeline.$inferSelect;
export type Node = typeof node.$inferSelect;
export type Edge = typeof edge.$inferSelect;
