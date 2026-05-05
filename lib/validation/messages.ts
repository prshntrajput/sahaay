import { z } from "zod";

export const SendMessageSchema = z.object({
  conversationId: z.string().uuid(),
  body: z.string().min(1).max(4000),
  attachments: z.array(z.object({ url: z.string(), name: z.string(), type: z.string() })).max(5).default([]),
});

export const CreateConversationSchema = z.object({
  childId: z.string().uuid().optional(),
  type: z.enum(["dm", "care_team"]),
  participantIds: z.array(z.string().uuid()).min(1),
});

export type SendMessageInput = z.infer<typeof SendMessageSchema>;
export type CreateConversationInput = z.infer<typeof CreateConversationSchema>;
