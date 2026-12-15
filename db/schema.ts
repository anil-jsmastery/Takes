import { doublePrecision, integer, jsonb, numeric, pgTable, text, timestamp, uuid, type AnyPgColumn } from "drizzle-orm/pg-core";

// One row per take (one video generation), whichever route made it.
export const generations = pgTable("generations", {
  id: uuid("id").primaryKey().defaultRandom(),
  // The take whose video was used as input (an edit). Empty for an original.
  parentId: uuid("parent_id").references((): AnyPgColumn => generations.id, { onDelete: "set null" }),
  userId: text("user_id"), // Clerk user id of whoever made it. Empty for takes from before sign-in, and for MCP and CLI takes.
  ipHash: text("ip_hash"), // No longer used (removed in step 13). Takes from steps 11 and 12 still have a value.
  source: text("source").$type<"api" | "mcp" | "cli">().notNull().default("api"),
  kind: text("kind").notNull(), // e.g. text-to-video, image-to-video, video-extend
  model: text("model").notNull(), // Higgsfield model path
  prompt: text("prompt"),
  input: jsonb("input").$type<Record<string, unknown>>().notNull(), // the exact body we sent
  inputImageUrl: text("input_image_url"),
  requestId: text("request_id").unique(),
  statusUrl: text("status_url"),
  status: text("status").notNull().default("submitting"),
  resultUrl: text("result_url"),
  // Read from the video file itself when the take completes (lib/video-file.ts). Empty when it couldn't be read.
  videoWidth: integer("video_width"),
  videoHeight: integer("video_height"),
  videoSeconds: doublePrecision("video_seconds"),
  videoBytes: doublePrecision("video_bytes"),
  error: text("error"),
  estimatedUsd: numeric("estimated_usd", { precision: 10, scale: 4 }),
  idempotencyKey: text("idempotency_key").unique(), // one take per Generate click
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  submittedAt: timestamp("submitted_at", { withTimezone: true }),
  completedAt: timestamp("completed_at", { withTimezone: true }),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
  checkedAt: timestamp("checked_at", { withTimezone: true }), // last time we asked Higgsfield
});

export type Take = typeof generations.$inferSelect;
export type NewTake = typeof generations.$inferInsert;
