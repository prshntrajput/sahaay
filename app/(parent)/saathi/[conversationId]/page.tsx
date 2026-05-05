import { requireRole } from "@/lib/auth/guards";
import { getChildrenForParent } from "@/lib/db/queries/children";
import { getConversationMessages } from "@/actions/ai/chat";
import { db } from "@/lib/db/client";
import { aiConversations } from "@/lib/db/schema/ai";
import { children } from "@/lib/db/schema/children";
import { eq, and } from "drizzle-orm";
import { notFound } from "next/navigation";
import ChatInterface from "@/components/domain/ai/chat-interface";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

interface Props {
  params: Promise<{ conversationId: string }>;
}

export default async function SaathiConversationPage({ params }: Props) {
  const { conversationId } = await params;
  const { user } = await requireRole(["parent"]);

  const [convo] = await db
    .select({
      id: aiConversations.id,
      title: aiConversations.title,
      childId: aiConversations.childId,
      parentId: aiConversations.parentId,
      childName: children.fullName,
    })
    .from(aiConversations)
    .leftJoin(children, eq(aiConversations.childId, children.id))
    .where(
      and(
        eq(aiConversations.id, conversationId),
        eq(aiConversations.parentId, user.id),
      ),
    )
    .limit(1);

  if (!convo) notFound();

  const [rawMessages, childList] = await Promise.all([
    getConversationMessages(conversationId),
    getChildrenForParent(user.id),
  ]);

  const initialMessages = rawMessages
    .filter((m) => m.role !== "system")
    .map((m) => ({
      id: m.id,
      role: m.role as "user" | "assistant",
      content: m.content,
    }));

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] max-w-2xl mx-auto">
      <div className="flex items-center gap-3 pb-3 border-b border-border">
        <Link
          href="/saathi"
          className="text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft size={20} aria-hidden="true" />
        </Link>
        <div>
          <p className="text-sm font-semibold text-foreground truncate">
            {convo.title ?? "Conversation"}
          </p>
          <p className="text-xs text-muted-foreground">
            {convo.childName ? `${convo.childName} · ` : ""}Saathi · AI parenting guide
          </p>
        </div>
      </div>

      <ChatInterface
        conversationId={conversationId}
        childId={convo.childId!}
        childName={convo.childName ?? "your child"}
        initialMessages={initialMessages}
        children={childList.map((c) => ({ id: c.id, fullName: c.fullName }))}
      />
    </div>
  );
}
