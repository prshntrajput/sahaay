import {
  pgTable,
  uuid,
  text,
  date,
  jsonb,
  numeric,
  timestamp,
  pgEnum,
} from "drizzle-orm/pg-core";
import { profiles } from "./profiles";
import { children } from "./children";
import { sql } from "drizzle-orm";

export const goalCategoryEnum = pgEnum("goal_category", [
  "speech",
  "motor",
  "social",
  "cognitive",
  "behavioral",
  "academic",
]);

export const goalStatusEnum = pgEnum("goal_status", [
  "active",
  "achieved",
  "paused",
  "archived",
]);

export const moodEnum = pgEnum("mood", [
  "great",
  "good",
  "okay",
  "difficult",
  "crisis",
]);

export const milestoneEventTypeEnum = pgEnum("milestone_event_type", [
  "achieved",
  "regressed",
  "partial",
]);

export const goals = pgTable("goals", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  childId: uuid("child_id")
    .notNull()
    .references(() => children.id, { onDelete: "cascade" }),
  category: goalCategoryEnum("category").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  targetDate: date("target_date"),
  status: goalStatusEnum("status").default("active").notNull(),
  createdBy: uuid("created_by").references(() => profiles.id),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const milestones = pgTable("milestones", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  goalId: uuid("goal_id")
    .notNull()
    .references(() => goals.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  targetValue: numeric("target_value"),
  unit: text("unit"),
  achievedAt: timestamp("achieved_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const progressLogs = pgTable("progress_logs", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  childId: uuid("child_id")
    .notNull()
    .references(() => children.id, { onDelete: "cascade" }),
  authorId: uuid("author_id")
    .notNull()
    .references(() => profiles.id),
  logDate: date("log_date").notNull(),
  category: goalCategoryEnum("category"),
  notes: text("notes"),
  mood: moodEnum("mood"),
  behaviors: text("behaviors").array().default([]),
  triggers: text("triggers").array().default([]),
  interventionsTried: text("interventions_tried").array().default([]),
  attachments: jsonb("attachments").default([]),
  // embedding vector(1536) added via raw migration
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
});

export const milestoneEvents = pgTable("milestone_events", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  milestoneId: uuid("milestone_id")
    .notNull()
    .references(() => milestones.id, { onDelete: "cascade" }),
  eventType: milestoneEventTypeEnum("event_type").notNull(),
  evidence: jsonb("evidence").default({}),
  notedBy: uuid("noted_by").references(() => profiles.id),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const assessments = pgTable("assessments", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  childId: uuid("child_id")
    .notNull()
    .references(() => children.id, { onDelete: "cascade" }),
  assessmentType: text("assessment_type").notNull(),
  scoreData: jsonb("score_data").notNull().default({}),
  administeredBy: uuid("administered_by").references(() => profiles.id),
  administeredAt: timestamp("administered_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export type Goal = typeof goals.$inferSelect;
export type ProgressLog = typeof progressLogs.$inferSelect;
export type NewProgressLog = typeof progressLogs.$inferInsert;
