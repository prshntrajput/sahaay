import {
  pgTable,
  uuid,
  text,
  timestamp,
  pgEnum,
} from "drizzle-orm/pg-core";

export const roleEnum = pgEnum("role", [
  "parent",
  "therapist",
  "doctor",
  "special_educator",
  "admin",
]);

export const languageEnum = pgEnum("preferred_language", [
  "en",
  "hi",
  "ta",
  "bn",
  "mr",
  "te",
  "kn",
  "ml",
]);

export const profiles = pgTable("profiles", {
  id: uuid("id").primaryKey(), // mirrors auth.users.id
  fullName: text("full_name"),
  avatarUrl: text("avatar_url"),
  phone: text("phone"),
  preferredLanguage: languageEnum("preferred_language").default("en"),
  role: roleEnum("role").notNull(),
  timezone: text("timezone").default("Asia/Kolkata"),
  onboardedAt: timestamp("onboarded_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
});

export type Profile = typeof profiles.$inferSelect;
export type NewProfile = typeof profiles.$inferInsert;
