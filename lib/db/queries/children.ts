import { db } from "../client";
import { children, childCaregivers, careTeamMembers, profiles } from "../schema";
import { eq, and, isNull } from "drizzle-orm";

export async function getChildrenForParent(parentId: string) {
  return db
    .select()
    .from(children)
    .where(and(eq(children.parentId, parentId), isNull(children.deletedAt)));
}

export async function getChildById(childId: string) {
  const [child] = await db
    .select()
    .from(children)
    .where(and(eq(children.id, childId), isNull(children.deletedAt)))
    .limit(1);

  return child ?? null;
}

export async function getChildCareTeam(childId: string) {
  return db
    .select({
      id: careTeamMembers.id,
      therapistId: careTeamMembers.therapistId,
      addedAt: careTeamMembers.addedAt,
      active: careTeamMembers.active,
      therapistName: profiles.fullName,
      therapistAvatar: profiles.avatarUrl,
    })
    .from(careTeamMembers)
    .innerJoin(profiles, eq(profiles.id, careTeamMembers.therapistId))
    .where(and(eq(careTeamMembers.childId, childId), eq(careTeamMembers.active, true)));
}

export async function getAccessibleChildIds(profileId: string): Promise<string[]> {
  const owned = await db
    .select({ id: children.id })
    .from(children)
    .where(and(eq(children.parentId, profileId), isNull(children.deletedAt)));

  const caregiving = await db
    .select({ childId: childCaregivers.childId })
    .from(childCaregivers)
    .where(eq(childCaregivers.caregiverProfileId, profileId));

  return [
    ...owned.map((c) => c.id),
    ...caregiving.map((c) => c.childId),
  ];
}
