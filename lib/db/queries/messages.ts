import { db } from "../client";
import { conversations, conversationParticipants, messages, profiles } from "../schema";
import { eq, and, desc, lt, isNull, inArray } from "drizzle-orm";

const PAGE_SIZE = 40;

export async function getConversationsForUser(profileId: string) {
  const participations = await db
    .select({ conversationId: conversationParticipants.conversationId })
    .from(conversationParticipants)
    .where(eq(conversationParticipants.profileId, profileId));

  if (participations.length === 0) return [];

  const conversationIds = participations.map((p) => p.conversationId);

  return db
    .select({
      id: conversations.id,
      childId: conversations.childId,
      type: conversations.type,
      createdAt: conversations.createdAt,
    })
    .from(conversations)
    .where(inArray(conversations.id, conversationIds))
    .orderBy(desc(conversations.createdAt));
}

export async function getMessages(conversationId: string, cursor?: string) {
  return db
    .select({
      id: messages.id,
      conversationId: messages.conversationId,
      senderId: messages.senderId,
      senderName: profiles.fullName,
      senderAvatar: profiles.avatarUrl,
      body: messages.body,
      attachments: messages.attachments,
      editedAt: messages.editedAt,
      createdAt: messages.createdAt,
    })
    .from(messages)
    .innerJoin(profiles, eq(messages.senderId, profiles.id))
    .where(
      and(
        eq(messages.conversationId, conversationId),
        isNull(messages.deletedAt),
        cursor ? lt(messages.createdAt, new Date(cursor)) : undefined
      )
    )
    .orderBy(desc(messages.createdAt))
    .limit(PAGE_SIZE);
}

export async function getConversationParticipants(conversationId: string) {
  return db
    .select({
      profileId: conversationParticipants.profileId,
      role: conversationParticipants.role,
      lastReadAt: conversationParticipants.lastReadAt,
      fullName: profiles.fullName,
      avatarUrl: profiles.avatarUrl,
    })
    .from(conversationParticipants)
    .innerJoin(profiles, eq(conversationParticipants.profileId, profiles.id))
    .where(eq(conversationParticipants.conversationId, conversationId));
}

export async function isParticipant(conversationId: string, profileId: string): Promise<boolean> {
  const [row] = await db
    .select({ id: conversationParticipants.id })
    .from(conversationParticipants)
    .where(
      and(
        eq(conversationParticipants.conversationId, conversationId),
        eq(conversationParticipants.profileId, profileId)
      )
    )
    .limit(1);
  return !!row;
}
