import type { db as drizzleDb } from ".";

export type DrizzleType =
  | typeof drizzleDb
  | Parameters<Parameters<typeof drizzleDb.transaction>[0]>[0];
