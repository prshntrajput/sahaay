import { z } from "zod";

export const CreateGoalSchema = z.object({
  childId: z.string().uuid(),
  category: z.enum(["speech", "motor", "social", "cognitive", "behavioral", "academic"]),
  title: z.string().min(3).max(200),
  description: z.string().max(1000).optional(),
  targetDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

export const CreateProgressLogSchema = z.object({
  childId: z.string().uuid(),
  logDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  category: z.enum(["speech", "motor", "social", "cognitive", "behavioral", "academic"]).optional(),
  notes: z.string().max(3000).optional(),
  mood: z.enum(["great", "good", "okay", "difficult", "crisis"]).optional(),
  behaviors: z.array(z.string()).max(20).default([]),
  triggers: z.array(z.string()).max(20).default([]),
  interventionsTried: z.array(z.string()).max(20).default([]),
});

export type CreateGoalInput = z.infer<typeof CreateGoalSchema>;
export type CreateProgressLogInput = z.infer<typeof CreateProgressLogSchema>;
