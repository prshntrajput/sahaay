import { requireRole } from "@/lib/auth/guards";
import { getChildrenForParent } from "@/lib/db/queries/children";
import { redirect } from "next/navigation";
import ChatInterface from "@/components/domain/ai/chat-interface";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default async function NewSaathiChatPage() {
  const { user } = await requireRole(["parent"]);
  const childList = await getChildrenForParent(user.id);

  if (childList.length === 0) redirect("/saathi");

  const firstChild = childList[0];

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] max-w-2xl mx-auto">
      <div className="flex items-center gap-3 pb-3 border-b border-border">
        <Link href="/saathi" className="text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft size={20} aria-hidden="true" />
        </Link>
        <div>
          <p className="text-sm font-semibold text-foreground">New conversation</p>
          <p className="text-xs text-muted-foreground">Saathi · AI parenting guide</p>
        </div>
      </div>

      <ChatInterface
        childId={firstChild.id}
        childName={firstChild.fullName}
        children={childList.map((c) => ({ id: c.id, fullName: c.fullName }))}
      />
    </div>
  );
}
