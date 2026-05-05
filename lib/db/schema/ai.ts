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

export const evidenceLevelEnum = pgEnum("evidence_level", [
  "clinical_guideline",
  "peer_reviewed",
  "expert_opinion",
  "community",
]);

export const aiRoleEnum = pgEnum("ai_role", ["user", "assistant", "system"]);

export const aiFeedbackRatingEnum = pgEnum("ai_feedback_rating", [
  "helpful",
  "not_helpful",
  "harmful",
]);

export const aiDocuments = pgTable("ai_documents", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  body: text("body").notNull(),
  tags: text("tags").array().default([]),
  conditionRelevance: text("condition_relevance").array().default([]),
  ageRangeMin: integer("age_range_min"),
  ageRangeMax: integer("age_range_max"),
  source: text("source"),
  evidenceLevel: evidenceLevelEnum("evidence_level").default("expert_opinion"),
  // embedding vector(1536) added via raw migration
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const aiConversations = pgTable("ai_conversations", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  parentId: uuid("parent_id")
    .notNull()
    .references(() => profiles.id, { onDelete: "cascade" }),
  childId: uuid("child_id").references(() => children.id),
  title: text("title"),
  lastMessageAt: timestamp("last_message_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const aiMessages = pgTable("ai_messages", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  conversationId: uuid("conversation_id")
    .notNull()
    .references(() => aiConversations.id, { onDelete: "cascade" }),
  role: aiRoleEnum("role").notNull(),
  content: text("content").notNull(),
  tokensUsed: integer("tokens_used"),
  model: text("model"),
  toolsCalled: jsonb("tools_called").default([]),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const aiFeedback = pgTable("ai_feedback", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  messageId: uuid("message_id")
    .notNull()
    .references(() => aiMessages.id, { onDelete: "cascade" }),
  rating: aiFeedbackRatingEnum("rating").notNull(),
  feedbackText: text("feedback_text"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export type AiDocument = typeof aiDocuments.$inferSelect;
export type AiConversation = typeof aiConversations.$inferSelect;
export type AiMessage = typeof aiMessages.$inferSelect;
