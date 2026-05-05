import {
  pgTable,
  uuid,
  text,
  date,
  integer,
  jsonb,
  boolean,
  timestamp,
  pgEnum,
} from "drizzle-orm/pg-core";
import { profiles } from "./profiles";
import { sql } from "drizzle-orm";

export const genderEnum = pgEnum("gender", ["male", "female", "other", "prefer_not_to_say"]);

export const caregiverRelationshipEnum = pgEnum("caregiver_relationship", [
  "parent",
  "grandparent",
  "sibling",
  "nanny",
  "school_counselor",
  "other",
]);

export const accessLevelEnum = pgEnum("access_level", ["full", "read_only"]);

export const children = pgTable("children", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  parentId: uuid("parent_id")
    .notNull()
    .references(() => profiles.id, { onDelete: "cascade" }),
  fullName: text("full_name").notNull(),
  dateOfBirth: date("date_of_birth").notNull(),
  gender: genderEnum("gender"),
  primaryConditions: text("primary_conditions").array().default([]),
  secondaryConditions: text("secondary_conditions").array().default([]),
  diagnosisNotes: text("diagnosis_notes"), // encrypted at app layer
  schoolInfo: jsonb("school_info").default({}),
  consentVersion: integer("consent_version").default(1),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
});

export const childCaregivers = pgTable("child_caregivers", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  childId: uuid("child_id")
    .notNull()
    .references(() => children.id, { onDelete: "cascade" }),
  caregiverProfileId: uuid("caregiver_profile_id")
    .notNull()
    .references(() => profiles.id, { onDelete: "cascade" }),
  relationship: caregiverRelationshipEnum("relationship").notNull(),
  accessLevel: accessLevelEnum("access_level").default("read_only"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const careTeamMembers = pgTable("care_team_members", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  childId: uuid("child_id")
    .notNull()
    .references(() => children.id, { onDelete: "cascade" }),
  therapistId: uuid("therapist_id")
    .notNull()
    .references(() => profiles.id),
  addedAt: timestamp("added_at", { withTimezone: true }).defaultNow().notNull(),
  addedBy: uuid("added_by").references(() => profiles.id),
  active: boolean("active").default(true),
});

export type Child = typeof children.$inferSelect;
export type NewChild = typeof children.$inferInsert;
export type CareTeamMember = typeof careTeamMembers.$inferSelect;
