"use server";

import { z } from "zod";
import { db } from "@/lib/db/client";
import { aiConversations, aiMessages } from "@/lib/db/schema/ai";
import { children } from "@/lib/db/schema/children";
import { requireRole } from "@/lib/auth/guards";
import { runSaathiRag } from "@/lib/ai/rag";
import { rateLimits, checkRateLimit } from "@/lib/redis/limits";
import { eq, asc, isNull, and } from "drizzle-orm";

const SendMessageSchema = z.object({
  conversationId: z.string().uuid().optional(),
  childId: z.string().uuid(),
  message: z.string().min(1).max(4000),
});

function computeAge(dateOfBirth: string): number {
  const ms = Date.now() - new Date(dateOfBirth).getTime();
  return Math.floor(ms / (365.25 * 24 * 60 * 60 * 1000));
}

export async function sendSaathiMessage(raw: unknown) {
  const { user } = await requireRole(["parent"]);
  const input = SendMessageSchema.parse(raw);

  await checkRateLimit(rateLimits.aiChatFree, user.id);

  // Load child context
  const [child] = await db
    .select()
    .from(children)
    .where(and(eq(children.id, input.childId), isNull(children.deletedAt)))
    .limit(1);

  if (!child || child.parentId !== user.id) {
    throw new Error("Child not found.");
  }

  const childAge = computeAge(child.dateOfBirth);
  const conditions = [
    ...((child.primaryConditions as string[]) ?? []),
    ...((child.secondaryConditions as string[]) ?? []),
  ];

  // Resolve or create conversation
  let conversationId = input.conversationId;
  if (!conversationId) {
    const [newConvo] = await db
      .insert(aiConversations)
      .values({
        parentId: user.id,
        childId: input.childId,
        title: input.message.slice(0, 60),
        lastMessageAt: new Date(),
      })
      .returning({ id: aiConversations.id });
    conversationId = newConvo.id;
  }

  // Load conversation history (last 10 turns)
  const history = await db
    .select({ role: aiMessages.role, content: aiMessages.content })
    .from(aiMessages)
    .where(eq(aiMessages.conversationId, conversationId))
    .orderBy(asc(aiMessages.createdAt))
    .limit(20);

  const conversationHistory = history
    .filter((m) => m.role !== "system")
    .map((m) => ({ role: m.role as "user" | "assistant", content: m.content }));

  // Persist user message
  await db.insert(aiMessages).values({
    conversationId,
    role: "user",
    content: input.message,
  });

  // Run RAG pipeline
  const { response, provider, wasGuardrailed } = await runSaathiRag({
    childId: input.childId,
    childName: child.fullName,
    childAge,
    conditions,
    conversationHistory,
    userMessage: input.message,
  });

  // Persist assistant response
  const [saved] = await db
    .insert(aiMessages)
    .values({
      conversationId,
      role: "assistant",
      content: response,
      model: provider,
    })
    .returning({ id: aiMessages.id });

  // Update conversation's last_message_at
  await db
    .update(aiConversations)
    .set({ lastMessageAt: new Date() })
    .where(eq(aiConversations.id, conversationId));

  return {
    conversationId,
    messageId: saved.id,
    response,
    wasGuardrailed,
  };
}

export async function getConversationsForParent() {
  const { user } = await requireRole(["parent"]);
  return db
    .select()
    .from(aiConversations)
    .where(eq(aiConversations.parentId, user.id))
    .orderBy(aiConversations.lastMessageAt);
}

export async function getConversationMessages(conversationId: string) {
  const { user } = await requireRole(["parent"]);
  const [convo] = await db
    .select({ parentId: aiConversations.parentId })
    .from(aiConversations)
    .where(eq(aiConversations.id, conversationId))
    .limit(1);

  if (!convo || convo.parentId !== user.id) throw new Error("Not found.");

  return db
    .select()
    .from(aiMessages)
    .where(eq(aiMessages.conversationId, conversationId))
    .orderBy(asc(aiMessages.createdAt));
}

const FeedbackSchema = z.object({
  messageId: z.string().uuid(),
  rating: z.enum(["helpful", "not_helpful", "harmful"]),
  feedbackText: z.string().max(500).optional(),
});

export async function submitAiFeedback(raw: unknown) {
  await requireRole(["parent"]);
  const input = FeedbackSchema.parse(raw);
  const { aiFeedback } = await import("@/lib/db/schema/ai");
  await db.insert(aiFeedback).values({
    messageId: input.messageId,
    rating: input.rating,
    feedbackText: input.feedbackText,
  });
}
