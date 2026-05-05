import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "./supabase-server";
import { db } from "@/lib/db/client";
import { profiles } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import type { Profile } from "@/lib/db/schema";

export type Role = Profile["role"];

export class ForbiddenError extends Error {
  constructor() {
    super("Forbidden");
    this.name = "ForbiddenError";
  }
}

export async function getCurrentUser() {
  const supabase = await createSupabaseServerClient();
  const { data: { user }, error } = await supabase.auth.getUser();

  if (error || !user) return { user: null, profile: null };

  const [profile] = await db
    .select()
    .from(profiles)
    .where(eq(profiles.id, user.id))
    .limit(1);

  return { user, profile: profile ?? null };
}

export async function requireRole(allowed: Role[]) {
  const { user, profile } = await getCurrentUser();

  if (!user) redirect("/sign-in");
  if (!profile || !allowed.includes(profile.role)) throw new ForbiddenError();

  return { user, profile };
}

export async function requireAuth() {
  const { user, profile } = await getCurrentUser();
  if (!user) redirect("/sign-in");
  return { user, profile: profile! };
}
