import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth/guards";
import { getMessages, getConversationParticipants, isParticipant } from "@/lib/db/queries/messages";
import { db } from "@/lib/db/client";
import { children, conversations } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import ChatWindow from "@/components/domain/messages/chat-window";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default async function ConversationPage({ params }: { params: Promise<{ conversationId: string }> }) {
  const { conversationId } = await params;
  const { user } = await requireRole(["parent", "therapist", "doctor", "special_educator", "admin"]);

  const ok = await isParticipant(conversationId, user.id);
  if (!ok) notFound();

  const [msgs, participants, convoRows] = await Promise.all([
    getMessages(conversationId),
    getConversationParticipants(conversationId),
    db.select().from(conversations).where(eq(conversations.id, conversationId)).limit(1),
  ]);

  const convo = convoRows[0];
  if (!convo) notFound();

  const childRow = convo.childId
    ? await db.select({ fullName: children.fullName }).from(children).where(eq(children.id, convo.childId)).limit(1).then((r) => r[0] ?? null)
    : null;

  const title = childRow
    ? `${childRow.fullName}'s care team`
    : participants.filter((p) => p.profileId !== user.id).map((p) => p.fullName).filter(Boolean).join(", ") || "Conversation";

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      {/* Header */}
      <div className="flex items-center gap-3 pb-3 border-b border-border">
        <Link href="/messages" className="text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft size={20} aria-hidden="true" />
        </Link>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-foreground truncate">{title}</p>
          <p className="text-xs text-muted-foreground">
            {participants.length} participant{participants.length !== 1 ? "s" : ""}
          </p>
        </div>
      </div>

      {/* Chat */}
      <ChatWindow
        conversationId={conversationId}
        myProfileId={user.id}
        initialMessages={msgs.map((m) => ({
          id: m.id,
          senderId: m.senderId,
          senderName: m.senderName,
          senderAvatar: m.senderAvatar,
          body: m.body,
          createdAt: m.createdAt,
          attachments: m.attachments as unknown[],
        }))}
      />
    </div>
  );
}
