import {
  pgTable,
  uuid,
  text,
  integer,
  boolean,
  jsonb,
  timestamp,
  pgEnum,
  numeric,
  time,
  date,
} from "drizzle-orm/pg-core";
import { profiles } from "./profiles";
import { sql } from "drizzle-orm";

export const verificationStatusEnum = pgEnum("verification_status", [
  "pending",
  "verified",
  "rejected",
]);

export const therapistProfiles = pgTable("therapist_profiles", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  profileId: uuid("profile_id")
    .notNull()
    .references(() => profiles.id, { onDelete: "cascade" }),
  specializations: text("specializations").array().default([]),
  qualifications: jsonb("qualifications").default({}),
  yearsExperience: integer("years_experience").default(0),
  languages: text("languages").array().default([]),
  bio: text("bio"),
  hourlyRateInr: numeric("hourly_rate_inr", { precision: 10, scale: 2 }),
  verificationStatus: verificationStatusEnum("verification_status")
    .default("pending")
    .notNull(),
  verifiedAt: timestamp("verified_at", { withTimezone: true }),
  verifiedBy: uuid("verified_by").references(() => profiles.id),
  // vector(1536) added via raw migration for pgvector
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const therapistCredentials = pgTable("therapist_credentials", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  therapistId: uuid("therapist_id")
    .notNull()
    .references(() => therapistProfiles.id, { onDelete: "cascade" }),
  documentUrl: text("document_url").notNull(),
  documentType: text("document_type").notNull(),
  verified: boolean("verified").default(false),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const therapistAvailability = pgTable("therapist_availability", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  therapistId: uuid("therapist_id")
    .notNull()
    .references(() => therapistProfiles.id, { onDelete: "cascade" }),
  dayOfWeek: integer("day_of_week").notNull(), // 0=Sun, 6=Sat
  startTime: time("start_time").notNull(),
  endTime: time("end_time").notNull(),
  recurring: boolean("recurring").default(true),
  validFrom: date("valid_from"),
  validTo: date("valid_to"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const availabilityOverrides = pgTable("availability_overrides", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  therapistId: uuid("therapist_id")
    .notNull()
    .references(() => therapistProfiles.id, { onDelete: "cascade" }),
  overrideDate: date("override_date").notNull(),
  isAvailable: boolean("is_available").notNull(),
  startTime: time("start_time"),
  endTime: time("end_time"),
  reason: text("reason"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export type TherapistProfile = typeof therapistProfiles.$inferSelect;
export type TherapistCredential = typeof therapistCredentials.$inferSelect;
export type TherapistAvailability = typeof therapistAvailability.$inferSelect;
