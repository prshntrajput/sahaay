import { requireRole } from "@/lib/auth/guards";
import { getConversationsForUser } from "@/lib/db/queries/messages";
import { db } from "@/lib/db/client";
import { messages, conversationParticipants, profiles, children } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";
import Link from "next/link";
import { MessageCircle, Users, ChevronRight } from "lucide-react";

export default async function MessagesPage() {
  const { user } = await requireRole(["parent"]);
  const convos = await getConversationsForUser(user.id);

  // Load last message + participant names for each conversation
  const enriched = await Promise.all(
    convos.map(async (c) => {
      const [lastMsg, participants, child] = await Promise.all([
        db
          .select({ body: messages.body, createdAt: messages.createdAt })
          .from(messages)
          .where(eq(messages.conversationId, c.id))
          .orderBy(desc(messages.createdAt))
          .limit(1)
          .then((r) => r[0] ?? null),
        db
          .select({ fullName: profiles.fullName })
          .from(conversationParticipants)
          .innerJoin(profiles, eq(conversationParticipants.profileId, profiles.id))
          .where(eq(conversationParticipants.conversationId, c.id))
          .then((r) => r.filter((p) => p.fullName)),
        c.childId
          ? db.select({ fullName: children.fullName }).from(children).where(eq(children.id, c.childId)).limit(1).then((r) => r[0] ?? null)
          : Promise.resolve(null),
      ]);

      const othersNames = participants
        .map((p) => p.fullName)
        .filter(Boolean)
        .filter((n) => n !== user.id)
        .slice(0, 2)
        .join(", ");

      return { ...c, lastMsg, othersNames, childName: child?.fullName };
    })
  );

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-foreground">Messages</h1>
        <p className="text-sm text-muted-foreground">{convos.length} conversation{convos.length !== 1 ? "s" : ""}</p>
      </div>

      {convos.length === 0 ? (
        <div className="bg-card border border-border rounded-xl p-8 text-center">
          <MessageCircle size={40} className="text-muted-foreground mb-3 mx-auto" aria-hidden="true" />
          <p className="text-sm font-medium text-muted-foreground">No conversations yet.</p>
          <p className="text-xs text-muted-foreground mt-1">Book a session and your therapist will be added to your care team chat.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {enriched.map((c) => (
            <Link
              key={c.id}
              href={`/messages/${c.id}`}
              className="flex items-center gap-3 bg-card border border-border rounded-xl p-4 hover:border-primary hover:shadow-sm transition-all group"
            >
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm shrink-0">
                {c.type === "care_team" ? <Users size={18} aria-hidden="true" /> : <MessageCircle size={18} aria-hidden="true" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-foreground truncate">
                  {c.childName ? `${c.childName}'s care team` : (c.othersNames || "Conversation")}
                </p>
                {c.lastMsg && (
                  <p className="text-xs text-muted-foreground truncate mt-0.5">
                    {c.lastMsg.body?.slice(0, 60)}
                    {c.lastMsg.body && c.lastMsg.body.length > 60 ? "…" : ""}
                  </p>
                )}
              </div>
              <ChevronRight size={18} className="text-muted-foreground group-hover:text-primary transition-colors" aria-hidden="true" />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
