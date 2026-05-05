import { db } from "../client";
import { therapistProfiles, therapistAvailability } from "../schema/therapists";
import { profiles } from "../schema/profiles";
import { sessions } from "../schema/sessions";
import { eq, and, gte, desc, or, inArray, ilike } from "drizzle-orm";

export async function getVerifiedTherapists(limit = 20) {
  return db
    .select({
      id: therapistProfiles.id,
      profileId: therapistProfiles.profileId,
      fullName: profiles.fullName,
      avatarUrl: profiles.avatarUrl,
      specializations: therapistProfiles.specializations,
      languages: therapistProfiles.languages,
      yearsExperience: therapistProfiles.yearsExperience,
      hourlyRateInr: therapistProfiles.hourlyRateInr,
      bio: therapistProfiles.bio,
      verificationStatus: therapistProfiles.verificationStatus,
    })
    .from(therapistProfiles)
    .innerJoin(profiles, eq(therapistProfiles.profileId, profiles.id))
    .where(eq(therapistProfiles.verificationStatus, "verified"))
    .limit(limit);
}

export async function getSessionsWithTherapist(parentId: string) {
  return db
    .select({
      id: sessions.id,
      scheduledAt: sessions.scheduledAt,
      durationMinutes: sessions.durationMinutes,
      status: sessions.status,
      sessionType: sessions.sessionType,
      videoRoomUrl: sessions.videoRoomUrl,
      therapistProfileId: therapistProfiles.id,
      therapistName: profiles.fullName,
      therapistAvatar: profiles.avatarUrl,
      therapistSpecializations: therapistProfiles.specializations,
    })
    .from(sessions)
    .leftJoin(therapistProfiles, eq(sessions.therapistId, therapistProfiles.profileId))
    .leftJoin(profiles, eq(therapistProfiles.profileId, profiles.id))
    .where(eq(sessions.parentId, parentId))
    .orderBy(desc(sessions.scheduledAt));
}

export async function getUpcomingSessionWithTherapist(parentId: string) {
  const [session] = await db
    .select({
      id: sessions.id,
      scheduledAt: sessions.scheduledAt,
      durationMinutes: sessions.durationMinutes,
      status: sessions.status,
      sessionType: sessions.sessionType,
      videoRoomUrl: sessions.videoRoomUrl,
      therapistName: profiles.fullName,
      therapistAvatar: profiles.avatarUrl,
      therapistSpecializations: therapistProfiles.specializations,
    })
    .from(sessions)
    .leftJoin(therapistProfiles, eq(sessions.therapistId, therapistProfiles.profileId))
    .leftJoin(profiles, eq(therapistProfiles.profileId, profiles.id))
    .where(
      and(
        eq(sessions.parentId, parentId),
        gte(sessions.scheduledAt, new Date()),
        or(eq(sessions.status, "confirmed"), eq(sessions.status, "in_progress"))
      )
    )
    .orderBy(sessions.scheduledAt)
    .limit(1);

  return session ?? null;
}

export async function getTherapistByProfileId(profileId: string) {
  const [row] = await db
    .select({
      id: therapistProfiles.id,
      profileId: therapistProfiles.profileId,
      fullName: profiles.fullName,
      avatarUrl: profiles.avatarUrl,
      specializations: therapistProfiles.specializations,
      languages: therapistProfiles.languages,
      yearsExperience: therapistProfiles.yearsExperience,
      hourlyRateInr: therapistProfiles.hourlyRateInr,
      bio: therapistProfiles.bio,
      qualifications: therapistProfiles.qualifications,
      verificationStatus: therapistProfiles.verificationStatus,
      verifiedAt: therapistProfiles.verifiedAt,
    })
    .from(therapistProfiles)
    .innerJoin(profiles, eq(therapistProfiles.profileId, profiles.id))
    .where(eq(therapistProfiles.profileId, profileId))
    .limit(1);
  return row ?? null;
}

export async function getTherapistById(therapistProfileId: string) {
  const [row] = await db
    .select({
      id: therapistProfiles.id,
      profileId: therapistProfiles.profileId,
      fullName: profiles.fullName,
      avatarUrl: profiles.avatarUrl,
      specializations: therapistProfiles.specializations,
      languages: therapistProfiles.languages,
      yearsExperience: therapistProfiles.yearsExperience,
      hourlyRateInr: therapistProfiles.hourlyRateInr,
      bio: therapistProfiles.bio,
      qualifications: therapistProfiles.qualifications,
      verificationStatus: therapistProfiles.verificationStatus,
      verifiedAt: therapistProfiles.verifiedAt,
    })
    .from(therapistProfiles)
    .innerJoin(profiles, eq(therapistProfiles.profileId, profiles.id))
    .where(eq(therapistProfiles.id, therapistProfileId))
    .limit(1);
  return row ?? null;
}

export async function getTherapistAvailability(therapistProfileId: string) {
  return db
    .select()
    .from(therapistAvailability)
    .where(eq(therapistAvailability.therapistId, therapistProfileId))
    .orderBy(therapistAvailability.dayOfWeek, therapistAvailability.startTime);
}

export async function getPendingTherapists() {
  return db
    .select({
      id: therapistProfiles.id,
      profileId: therapistProfiles.profileId,
      fullName: profiles.fullName,
      avatarUrl: profiles.avatarUrl,
      specializations: therapistProfiles.specializations,
      yearsExperience: therapistProfiles.yearsExperience,
      bio: therapistProfiles.bio,
      qualifications: therapistProfiles.qualifications,
      verificationStatus: therapistProfiles.verificationStatus,
      createdAt: therapistProfiles.createdAt,
    })
    .from(therapistProfiles)
    .innerJoin(profiles, eq(therapistProfiles.profileId, profiles.id))
    .where(eq(therapistProfiles.verificationStatus, "pending"))
    .orderBy(therapistProfiles.createdAt);
}

export type TherapistSearchFilters = {
  specializations?: string[];
  languages?: string[];
  maxHourlyRateInr?: number;
  nameQuery?: string;
  limit?: number;
};

export async function searchTherapists(filters: TherapistSearchFilters = {}) {
  const { specializations, languages, nameQuery, limit = 20 } = filters;

  const rows = await db
    .select({
      id: therapistProfiles.id,
      profileId: therapistProfiles.profileId,
      fullName: profiles.fullName,
      avatarUrl: profiles.avatarUrl,
      specializations: therapistProfiles.specializations,
      languages: therapistProfiles.languages,
      yearsExperience: therapistProfiles.yearsExperience,
      hourlyRateInr: therapistProfiles.hourlyRateInr,
      bio: therapistProfiles.bio,
      verificationStatus: therapistProfiles.verificationStatus,
    })
    .from(therapistProfiles)
    .innerJoin(profiles, eq(therapistProfiles.profileId, profiles.id))
    .where(eq(therapistProfiles.verificationStatus, "verified"))
    .limit(limit);

  // Post-filter in JS — pgvector hybrid search added in Phase 7
  return rows.filter((t) => {
    if (specializations?.length && !specializations.some((s) => t.specializations?.includes(s))) return false;
    if (languages?.length && !languages.some((l) => t.languages?.includes(l))) return false;
    if (nameQuery && !t.fullName?.toLowerCase().includes(nameQuery.toLowerCase())) return false;
    return true;
  });
}
