import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth/guards";
import { getTherapistById, getTherapistAvailability } from "@/lib/db/queries/therapists";
import { getChildrenForParent } from "@/lib/db/queries/children";

export async function GET(req: NextRequest) {
  try {
    const { user } = await requireRole(["parent"]);
    const therapistId = req.nextUrl.searchParams.get("therapistId");
    if (!therapistId) return NextResponse.json({ error: "Missing therapistId" }, { status: 400 });

    const [therapist, availability, childRows] = await Promise.all([
      getTherapistById(therapistId),
      getTherapistAvailability(therapistId),
      getChildrenForParent(user.id),
    ]);

    if (!therapist) return NextResponse.json({ error: "Not found" }, { status: 404 });

    return NextResponse.json({
      therapist: {
        id: therapist.id,
        fullName: therapist.fullName,
        avatarUrl: therapist.avatarUrl,
        specializations: therapist.specializations,
        hourlyRateInr: therapist.hourlyRateInr,
        availability: availability.map((a) => ({
          dayOfWeek: a.dayOfWeek,
          startTime: a.startTime,
          endTime: a.endTime,
        })),
      },
      children: childRows.map((c) => ({ id: c.id, fullName: c.fullName })),
    });
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}
