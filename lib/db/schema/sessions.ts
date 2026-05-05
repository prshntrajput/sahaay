import {
  pgTable,
  uuid,
  text,
  integer,
  boolean,
  jsonb,
  timestamp,
  pgEnum,
} from "drizzle-orm/pg-core";
import { profiles } from "./profiles";
import { children } from "./children";
import { sql } from "drizzle-orm";

export const sessionStatusEnum = pgEnum("session_status", [
  "requested",
  "confirmed",
  "in_progress",
  "completed",
  "cancelled",
  "no_show",
]);

export const sessionTypeEnum = pgEnum("session_type", [
  "consultation",
  "therapy",
  "assessment",
  "parent_coaching",
]);

export const videoProviderEnum = pgEnum("video_provider", [
  "daily",
  "meet",
  "zoom",
]);

export const sessions = pgTable("sessions", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  childId: uuid("child_id")
    .notNull()
    .references(() => children.id, { onDelete: "cascade" }),
  therapistId: uuid("therapist_id")
    .notNull()
    .references(() => profiles.id),
  parentId: uuid("parent_id")
    .notNull()
    .references(() => profiles.id),
  scheduledAt: timestamp("scheduled_at", { withTimezone: true }).notNull(),
  durationMinutes: integer("duration_minutes").notNull().default(50),
  status: sessionStatusEnum("status").default("requested").notNull(),
  sessionType: sessionTypeEnum("session_type").notNull(),
  videoRoomUrl: text("video_room_url"),
  videoProvider: videoProviderEnum("video_provider").default("daily"),
  cancellationReason: text("cancellation_reason"),
  cancelledBy: uuid("cancelled_by").references(() => profiles.id),
  parentJoinAt: timestamp("parent_join_at", { withTimezone: true }),
  therapistJoinAt: timestamp("therapist_join_at", { withTimezone: true }),
  endedAt: timestamp("ended_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const sessionNotes = pgTable("session_notes", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: uuid("session_id")
    .notNull()
    .references(() => sessions.id, { onDelete: "cascade" }),
  therapistId: uuid("therapist_id")
    .notNull()
    .references(() => profiles.id),
  subjective: text("subjective"),
  objective: text("objective"),
  assessment: text("assessment"),
  plan: text("plan"),
  goalsAddressed: uuid("goals_addressed").array().default([]),
  nextSteps: text("next_steps"),
  homework: jsonb("homework").default({}),
  isSharedWithParent: boolean("is_shared_with_parent").default(false),
  sharedAt: timestamp("shared_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const sessionSummaries = pgTable("session_summaries", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: uuid("session_id")
    .notNull()
    .references(() => sessions.id, { onDelete: "cascade" }),
  summaryText: text("summary_text").notNull(),
  modelUsed: text("model_used").notNull(),
  generatedAt: timestamp("generated_at", { withTimezone: true }).defaultNow().notNull(),
  approvedByTherapist: boolean("approved_by_therapist").default(false),
});

export type Session = typeof sessions.$inferSelect;
export type NewSession = typeof sessions.$inferInsert;
export type SessionNote = typeof sessionNotes.$inferSelect;
