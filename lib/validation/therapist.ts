import { z } from "zod";

export const UpdateTherapistProfileSchema = z.object({
  fullName: z.string().min(2).max(100).optional(),
  bio: z.string().max(1000).optional(),
  specializations: z.array(z.string()).min(1, "Select at least one specialization").optional(),
  languages: z.array(z.string()).min(1).optional(),
  yearsExperience: z.number().int().min(0).max(50).optional(),
  hourlyRateInr: z.number().positive().optional().nullable(),
  qualifications: z.record(z.string(), z.unknown()).optional(),
});

export const SetAvailabilitySchema = z.object({
  slots: z.array(
    z.object({
      dayOfWeek: z.number().int().min(0).max(6),
      startTime: z.string().regex(/^\d{2}:\d{2}$/, "Must be HH:MM"),
      endTime: z.string().regex(/^\d{2}:\d{2}$/, "Must be HH:MM"),
      recurring: z.boolean().default(true),
      validFrom: z.string().optional(),
      validTo: z.string().optional(),
    })
  ).min(1, "Add at least one availability slot"),
});

export const TherapistSearchSchema = z.object({
  specializations: z.array(z.string()).optional(),
  languages: z.array(z.string()).optional(),
  maxHourlyRateInr: z.number().positive().optional(),
  nameQuery: z.string().max(100).optional(),
});

export type UpdateTherapistProfileInput = z.infer<typeof UpdateTherapistProfileSchema>;
export type SetAvailabilityInput = z.infer<typeof SetAvailabilitySchema>;
export type TherapistSearchInput = z.infer<typeof TherapistSearchSchema>;
