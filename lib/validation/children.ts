import { z } from "zod";

export const CONDITIONS = [
  "autism",
  "adhd",
  "speech_delay",
  "learning_disability",
  "sensory_processing",
  "down_syndrome",
  "cerebral_palsy",
  "intellectual_disability",
  "anxiety",
  "other",
] as const;

export const CreateChildSchema = z.object({
  fullName: z.string().min(2, "Name must be at least 2 characters").max(100),
  dateOfBirth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD format"),
  gender: z.enum(["male", "female", "other", "prefer_not_to_say"]).optional(),
  primaryConditions: z.array(z.string()).max(5).default([]),
  secondaryConditions: z.array(z.string()).max(5).default([]),
  diagnosisNotes: z.string().max(2000).optional(),
  schoolInfo: z.object({
    name: z.string().optional(),
    grade: z.string().optional(),
    hasIEP: z.boolean().optional(),
  }).default({}),
});

export const UpdateChildSchema = CreateChildSchema.partial();

export type CreateChildInput = z.infer<typeof CreateChildSchema>;
export type UpdateChildInput = z.infer<typeof UpdateChildSchema>;
