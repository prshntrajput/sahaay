import { z } from "zod";

export const ParentOnboardingSchema = z.object({
  fullName: z.string().min(2, "Name must be at least 2 characters").max(100),
  phone: z.string().optional(),
  preferredLanguage: z.enum(["en", "hi", "ta", "bn", "mr", "te", "kn", "ml"]).default("en"),
  timezone: z.string().default("Asia/Kolkata"),
});

export const TherapistOnboardingSchema = z.object({
  fullName: z.string().min(2).max(100),
  specializations: z.array(z.string()).min(1, "Select at least one specialization"),
  languages: z.array(z.string()).min(1, "Select at least one language"),
  yearsExperience: z.number().int().min(0).max(50),
  hourlyRateInr: z.number().positive().optional(),
  bio: z.string().max(1000).optional(),
  qualifications: z.record(z.string(), z.unknown()).default({}),
});

export type ParentOnboardingInput = z.infer<typeof ParentOnboardingSchema>;
export type TherapistOnboardingInput = z.infer<typeof TherapistOnboardingSchema>;
