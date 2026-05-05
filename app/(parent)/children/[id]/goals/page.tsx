import { requireRole } from "@/lib/auth/guards";
import { db } from "@/lib/db/client";
import { goals, milestones } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { getChildById } from "@/lib/db/queries/children";
import { getAccessibleChildIds } from "@/lib/db/queries/children";
import { notFound } from "next/navigation";
import GoalCard from "@/components/domain/progress/goal-card";
import Link from "next/link";
import AddGoalModal from "./add-goal-modal";
import { Icon } from "@/components/ui/icon";

export default async function GoalsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { user } = await requireRole(["parent", "therapist", "doctor", "special_educator"]);

  const accessible = await getAccessibleChildIds(user.id);
  if (!accessible.includes(id)) notFound();

  const child = await getChildById(id);
  if (!child) notFound();

  const goalRows = await db
    .select()
    .from(goals)
    .where(eq(goals.childId, id));

  const milestoneRows = await db
    .select()
    .from(milestones)
    .where(
      goalRows.length > 0
        ? undefined
        : undefined
    );

  const goalIds = goalRows.map((g) => g.id);
  const milestonesMap: Record<string, typeof milestoneRows> = {};
  if (goalIds.length > 0) {
    const allMilestones = await db
      .select()
      .from(milestones);
    for (const m of allMilestones) {
      if (goalIds.includes(m.goalId)) {
        if (!milestonesMap[m.goalId]) milestonesMap[m.goalId] = [];
        milestonesMap[m.goalId].push(m);
      }
    }
  }

  const activeGoals = goalRows.filter((g) => g.status === "active");
  const otherGoals = goalRows.filter((g) => g.status !== "active");

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href={`/children/${id}`} className="text-muted-foreground hover:text-foreground transition-colors">
          <Icon name="arrow_back" size={20} />
        </Link>
        <div className="flex-1">
          <h1 className="text-xl font-semibold text-foreground">{child.fullName}&apos;s goals</h1>
          <p className="text-sm text-muted-foreground">{goalRows.length} goals · {activeGoals.length} active</p>
        </div>
        <AddGoalModal childId={id} />
      </div>

      {goalRows.length === 0 ? (
        <div className="bg-card border border-border rounded-xl p-8 text-center">
          <Icon name="flag" size={40} className="text-muted-foreground mb-3 block" />
          <p className="text-sm font-medium text-muted-foreground mb-1">No goals yet</p>
          <p className="text-xs text-muted-foreground">Set developmental goals to track {child.fullName}&apos;s progress.</p>
        </div>
      ) : (
        <>
          {activeGoals.length > 0 && (
            <section>
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">Active</h2>
              <div className="space-y-3">
                {activeGoals.map((g) => (
                  <GoalCard
                    key={g.id}
                    goal={g}
                    milestones={(milestonesMap[g.id] ?? []).map((m) => ({
                      id: m.id,
                      title: m.title,
                      achievedAt: m.achievedAt,
                    }))}
                  />
                ))}
              </div>
            </section>
          )}

          {otherGoals.length > 0 && (
            <section>
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">Other</h2>
              <div className="space-y-3">
                {otherGoals.map((g) => (
                  <GoalCard
                    key={g.id}
                    goal={g}
                    milestones={(milestonesMap[g.id] ?? []).map((m) => ({
                      id: m.id,
                      title: m.title,
                      achievedAt: m.achievedAt,
                    }))}
                  />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
