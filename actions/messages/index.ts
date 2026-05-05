"use server";

import { db } from "@/lib/db/client";
import { conversations, conversationParticipants, messages } from "@/lib/db/schema";
import { requireRole } from "@/lib/auth/guards";
import { SendMessageSchema, CreateConversationSchema } from "@/lib/validation/messages";
import { isParticipant } from "@/lib/db/queries/messages";
import { AppError } from "@/lib/utils/errors";
import { rateLimits, checkRateLimit } from "@/lib/redis/limits";
import { eq, and } from "drizzle-orm";
import { revalidatePath } from "next/cache";

// Crisis keywords — if matched, flag for admin review
const CRISIS_KEYWORDS = ["hurt myself", "self-harm", "suicide", "want to die", "end my life"];

function containsCrisisKeyword(text: string): boolean {
  const lower = text.toLowerCase();
  return CRISIS_KEYWORDS.some((kw) => lower.includes(kw));
}

export async function sendMessage(raw: unknown) {
  const input = SendMessageSchema.parse(raw);
  const { user } = await requireRole(["parent", "therapist", "doctor", "special_educator", "admin"]);

  await checkRateLimit(rateLimits.message, user.id);

  const ok = await isParticipant(input.conversationId, user.id);
  if (!ok) throw new AppError("FORBIDDEN", "Not a participant", 403);

  const isCrisis = containsCrisisKeyword(input.body);

  const [msg] = await db
    .insert(messages)
    .values({
      conversationId: input.conversationId,
      senderId: user.id,
      body: input.body,
      attachments: input.attachments,
    })
    .returning();

  if (isCrisis) {
    // In production: enqueue a QStash job to alert admin + send helpline info
    // For now we log server-side; the client helpline banner is shown via a separate mechanism
    console.warn(`[CRISIS] Message ${msg.id} from ${user.id} contains crisis keywords`);
  }

  revalidatePath(`/messages/${input.conversationId}`);
  return { ok: true, data: msg, isCrisis };
}

export async function createConversation(raw: unknown) {
  const input = CreateConversationSchema.parse(raw);
  const { user } = await requireRole(["parent", "therapist", "doctor", "special_educator", "admin"]);

  const [conversation] = await db
    .insert(conversations)
    .values({ childId: input.childId, type: input.type })
    .returning();

  const allParticipants = [...new Set([user.id, ...input.participantIds])];
  await db.insert(conversationParticipants).values(
    allParticipants.map((pid) => ({
      conversationId: conversation.id,
      profileId: pid,
      role: pid === user.id ? "admin" : "member",
    } as const))
  );

  revalidatePath("/messages");
  return { ok: true, data: conversation };
}

export async function markAsRead(conversationId: string) {
  const { user } = await requireRole(["parent", "therapist", "doctor", "special_educator", "admin"]);

  await db
    .update(conversationParticipants)
    .set({ lastReadAt: new Date() })
    .where(
      and(
        eq(conversationParticipants.conversationId, conversationId),
        eq(conversationParticipants.profileId, user.id)
      )
    );

  return { ok: true };
}
