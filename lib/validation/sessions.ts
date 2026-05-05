import { z } from "zod";

export const RequestSessionSchema = z.object({
  childId: z.string().uuid(),
  therapistId: z.string().uuid(),
  scheduledAt: z.string().datetime(),
  durationMinutes: z.number().int().min(30).max(120).default(50),
  sessionType: z.enum(["consultation", "therapy", "assessment", "parent_coaching"]),
});

export const SoapNoteSchema = z.object({
  sessionId: z.string().uuid(),
  subjective: z.string().max(2000).optional(),
  objective: z.string().max(2000).optional(),
  assessment: z.string().max(2000).optional(),
  plan: z.string().max(2000).optional(),
  goalsAddressed: z.array(z.string().uuid()).default([]),
  nextSteps: z.string().max(1000).optional(),
  homework: z.record(z.string(), z.unknown()).default({}),
  isSharedWithParent: z.boolean().default(false),
});

export type RequestSessionInput = z.infer<typeof RequestSessionSchema>;
export type SoapNoteInput = z.infer<typeof SoapNoteSchema>;
