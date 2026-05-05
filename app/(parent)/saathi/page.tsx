import { requireRole } from "@/lib/auth/guards";
import { getChildrenForParent } from "@/lib/db/queries/children";
import { db } from "@/lib/db/client";
import { aiConversations } from "@/lib/db/schema/ai";
import { children } from "@/lib/db/schema/children";
import { eq, desc } from "drizzle-orm";
import Link from "next/link";
import { Bot, MessageCircle, Plus, ChevronRight } from "lucide-react";
import ChatInterface from "@/components/domain/ai/chat-interface";

export default async function SaathiPage() {
  const { user } = await requireRole(["parent"]);

  const [childList, recentConvos] = await Promise.all([
    getChildrenForParent(user.id),
    db
      .select({
        id: aiConversations.id,
        title: aiConversations.title,
        lastMessageAt: aiConversations.lastMessageAt,
        childId: aiConversations.childId,
        childName: children.fullName,
      })
      .from(aiConversations)
      .leftJoin(children, eq(aiConversations.childId, children.id))
      .where(eq(aiConversations.parentId, user.id))
      .orderBy(desc(aiConversations.lastMessageAt))
      .limit(10),
  ]);

  const firstChild = childList[0];

  if (!firstChild) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
          <Bot size={32} className="text-primary" aria-hidden="true" />
        </div>
        <div>
          <h1 className="text-xl font-semibold text-foreground">Meet Saathi</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Add a child profile first to start getting personalised guidance.
          </p>
        </div>
        <Link
          href="/children/new"
          className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-all squishy-click"
        >
          <Plus size={16} aria-hidden="true" />
          Add child
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-foreground flex items-center gap-2">
            <Bot size={22} className="text-primary" aria-hidden="true" />
            Saathi
          </h1>
          <p className="text-sm text-muted-foreground">Your AI parenting guide</p>
        </div>
        <Link
          href="/saathi/new"
          className="flex items-center gap-1.5 rounded-full bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90 transition-all squishy-click"
        >
          <Plus size={14} aria-hidden="true" />
          New chat
        </Link>
      </div>

      {/* New chat card */}
      <div className="bg-gradient-to-br from-primary/5 to-secondary/5 border border-primary/20 rounded-xl p-5">
        <p className="text-sm font-semibold text-foreground mb-1">
          What&apos;s on your mind today?
        </p>
        <p className="text-xs text-muted-foreground mb-4">
          Get evidence-based guidance tailored to {firstChild.fullName}&apos;s needs.
        </p>
        <Link
          href="/saathi/new"
          className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-all squishy-click"
        >
          <MessageCircle size={16} aria-hidden="true" />
          Start a conversation
        </Link>
      </div>

      {/* Recent conversations */}
      {recentConvos.length > 0 && (
        <section>
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">
            Recent chats
          </h2>
          <div className="space-y-2">
            {recentConvos.map((c) => (
              <Link
                key={c.id}
                href={`/saathi/${c.id}`}
                className="flex items-center gap-3 bg-card border border-border rounded-xl p-4 hover:border-primary hover:shadow-sm transition-all group"
              >
                <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <Bot size={18} className="text-primary" aria-hidden="true" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">
                    {c.title ?? "Conversation"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {c.childName && <span>{c.childName} · </span>}
                    {c.lastMessageAt
                      ? new Date(c.lastMessageAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                        })
                      : ""}
                  </p>
                </div>
                <ChevronRight
                  size={16}
                  className="text-muted-foreground group-hover:text-primary transition-colors"
                  aria-hidden="true"
                />
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
