"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { verifyTherapist, rejectTherapist } from "@/actions/admin/verification";
import { CheckCircle2, AlertCircle } from "lucide-react";

export default function VerificationActions({
  therapistId,
  currentStatus,
}: {
  therapistId: string;
  currentStatus: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState<"verify" | "reject" | null>(null);
  const [error, setError] = useState("");

  async function handleVerify() {
    setError(""); setLoading("verify");
    try {
      await verifyTherapist(therapistId);
      router.push("/admin/therapists");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setLoading(null);
    }
  }

  async function handleReject() {
    setError(""); setLoading("reject");
    try {
      await rejectTherapist(therapistId);
      router.push("/admin/therapists");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setLoading(null);
    }
  }

  if (currentStatus === "verified") {
    return (
      <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-xl text-green-800 text-sm">
        <CheckCircle2 size={16} aria-hidden="true" />
        This therapist is verified and visible to families.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {error && (
        <div className="flex items-center gap-2 p-3 bg-destructive/10 rounded-xl text-destructive text-sm">
          <AlertCircle size={16} aria-hidden="true" />
          {error}
        </div>
      )}
      <div className="flex gap-3">
        <button
          onClick={handleVerify}
          disabled={!!loading}
          className="flex-1 rounded-full bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-all squishy-click"
        >
          {loading === "verify" ? "Verifying…" : "Approve & verify"}
        </button>
        <button
          onClick={handleReject}
          disabled={!!loading}
          className="flex-1 rounded-full border border-destructive/50 px-4 py-3 text-sm font-semibold text-destructive hover:bg-destructive/5 disabled:opacity-50 transition-all squishy-click"
        >
          {loading === "reject" ? "Rejecting…" : "Reject"}
        </button>
      </div>
    </div>
  );
}
