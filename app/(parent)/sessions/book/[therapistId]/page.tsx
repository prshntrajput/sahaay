"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { requestSession } from "@/actions/sessions/booking";
import SlotPicker from "@/components/domain/sessions/slot-picker";
import { Loader2, ArrowLeft, AlertCircle } from "lucide-react";

const SESSION_TYPES = [
  { value: "consultation",    label: "Consultation",    desc: "Initial meeting to discuss your child's needs" },
  { value: "therapy",         label: "Therapy",         desc: "Regular therapy session" },
  { value: "assessment",      label: "Assessment",      desc: "Formal developmental assessment" },
  { value: "parent_coaching", label: "Parent coaching", desc: "Guidance for you as a caregiver" },
];

interface BookingData {
  therapist: {
    id: string;
    fullName: string | null;
    avatarUrl: string | null;
    specializations: string[] | null;
    hourlyRateInr: string | null;
    availability: { dayOfWeek: number; startTime: string; endTime: string }[];
  };
  children: { id: string; fullName: string }[];
}

export default function BookSessionPage({ params }: { params: Promise<{ therapistId: string }> }) {
  const router = useRouter();
  const [therapistId, setTherapistId] = useState("");
  const [data, setData] = useState<BookingData | null>(null);
  const [loadError, setLoadError] = useState("");
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [sessionType, setSessionType] = useState("therapy");
  const [childId, setChildId] = useState("");
  const [duration, setDuration] = useState(50);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    params.then(({ therapistId: tid }) => {
      setTherapistId(tid);
      fetch(`/api/booking-data?therapistId=${tid}`)
        .then((r) => r.json())
        .then((d) => {
          setData(d);
          if (d.children?.[0]) setChildId(d.children[0].id);
        })
        .catch(() => setLoadError("Failed to load booking data"));
    });
  }, [params]);

  async function handleBook() {
    if (!selectedSlot || !childId) return;
    setError(""); setLoading(true);
    try {
      await requestSession({
        childId,
        therapistId,
        scheduledAt: selectedSlot,
        durationMinutes: duration,
        sessionType,
      });
      router.push("/sessions");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  if (loadError) {
    return (
      <div className="text-center py-12 text-destructive text-sm">{loadError}</div>
    );
  }

  if (!data) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 size={30} className="animate-spin text-primary" aria-hidden="true" />
      </div>
    );
  }

  const initials = (data.therapist.fullName ?? "T")
    .split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();

  return (
    <div className="max-w-xl space-y-6">
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => router.back()} className="text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft size={20} aria-hidden="true" />
        </button>
        <h1 className="text-xl font-semibold text-foreground">Book a session</h1>
      </div>

      {/* Therapist summary */}
      <div className="flex items-center gap-3 bg-card border border-border rounded-xl p-4">
        {data.therapist.avatarUrl ? (
          <img src={data.therapist.avatarUrl} alt="" className="w-12 h-12 rounded-full object-cover shrink-0" />
        ) : (
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm shrink-0">
            {initials}
          </div>
        )}
        <div>
          <p className="text-sm font-semibold text-foreground">{data.therapist.fullName}</p>
          {data.therapist.hourlyRateInr && (
            <p className="text-xs text-muted-foreground">₹{data.therapist.hourlyRateInr}/hr</p>
          )}
        </div>
      </div>

      {/* Child selector */}
      {data.children.length > 1 && (
        <div className="space-y-2">
          <label className="text-sm font-semibold text-foreground">For which child?</label>
          <div className="flex gap-2 flex-wrap">
            {data.children.map((c) => (
              <button key={c.id} type="button" onClick={() => setChildId(c.id)}
                className={`rounded-full border px-4 py-2 text-sm font-medium transition-all squishy-click ${
                  childId === c.id
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-background text-muted-foreground border-border hover:border-primary hover:text-primary"
                }`}>
                {c.fullName}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Session type */}
      <div className="space-y-2">
        <label className="text-sm font-semibold text-foreground">Session type</label>
        <div className="space-y-2">
          {SESSION_TYPES.map(({ value, label, desc }) => (
            <button key={value} type="button" onClick={() => setSessionType(value)}
              className={`w-full rounded-xl border p-3 text-left transition-all squishy-click ${
                sessionType === value
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary"
              }`}>
              <p className={`text-sm font-semibold ${sessionType === value ? "text-primary" : "text-foreground"}`}>{label}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{desc}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Duration */}
      <div className="space-y-2">
        <label className="text-sm font-semibold text-foreground">Duration</label>
        <div className="flex gap-2">
          {[30, 50, 60].map((d) => (
            <button key={d} type="button" onClick={() => setDuration(d)}
              className={`flex-1 rounded-full border py-2 text-sm font-medium transition-all squishy-click ${
                duration === d
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-background text-muted-foreground border-border hover:border-primary hover:text-primary"
              }`}>
              {d} min
            </button>
          ))}
        </div>
      </div>

      {/* Slot picker */}
      <div className="space-y-2">
        <label className="text-sm font-semibold text-foreground">Choose a time</label>
        <SlotPicker
          availability={data.therapist.availability}
          durationMinutes={duration}
          onSelect={setSelectedSlot}
          selectedSlot={selectedSlot}
        />
      </div>

      {error && (
        <div className="flex items-center gap-2 p-3 bg-destructive/10 rounded-xl text-destructive text-sm">
          <AlertCircle size={16} aria-hidden="true" />
          {error}
        </div>
      )}

      <button
        type="button"
        onClick={handleBook}
        disabled={!selectedSlot || !childId || loading}
        className="w-full rounded-full bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-all squishy-click"
      >
        {loading ? "Requesting…" : selectedSlot ? "Request session" : "Select a time slot"}
      </button>
    </div>
  );
}
