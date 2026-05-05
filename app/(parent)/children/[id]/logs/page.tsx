import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth/guards";
import { getChildById, getAccessibleChildIds } from "@/lib/db/queries/children";
import { getLogsForChild } from "@/lib/db/queries/progress-logs";
import LogTimeline from "@/components/domain/progress/log-timeline";
import Link from "next/link";
import QuickLogSheet from "./quick-log-sheet";
import { Icon } from "@/components/ui/icon";

export default async function LogsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { user } = await requireRole(["parent", "therapist", "doctor", "special_educator"]);

  const accessible = await getAccessibleChildIds(user.id);
  if (!accessible.includes(id)) notFound();

  const child = await getChildById(id);
  if (!child) notFound();

  const logs = await getLogsForChild(id);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href={`/children/${id}`} className="text-muted-foreground hover:text-foreground transition-colors">
          <Icon name="arrow_back" size={20} />
        </Link>
        <div className="flex-1">
          <h1 className="text-xl font-semibold text-foreground">Progress logs</h1>
          <p className="text-sm text-muted-foreground">{child.fullName} · {logs.length} entries</p>
        </div>
        <QuickLogSheet childId={id} />
      </div>

      <LogTimeline logs={logs.map((l) => ({
        id: l.id,
        logDate: l.logDate,
        mood: l.mood,
        notes: l.notes,
        behaviors: l.behaviors as string[] | null,
        category: l.category,
        createdAt: l.createdAt,
      }))} />
    </div>
  );
}
