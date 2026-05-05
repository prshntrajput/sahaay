"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { cancelSession } from "@/actions/sessions/booking";

export default function CancelSessionButton({ sessionId }: { sessionId: string }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleCancel() {
    setLoading(true);
    try {
      await cancelSession(sessionId, "Cancelled by parent");
      router.push("/sessions");
    } finally {
      setLoading(false);
    }
  }

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="w-full rounded-full border border-border px-4 py-3 text-sm font-semibold text-muted-foreground hover:border-destructive hover:text-destructive transition-all squishy-click"
      >
        Cancel session
      </button>
    );
  }

  return (
    <div className="bg-destructive/5 border border-destructive/20 rounded-xl p-4 space-y-3">
      <p className="text-sm text-foreground font-medium">Are you sure you want to cancel?</p>
      <p className="text-xs text-muted-foreground">This will notify the therapist. You can rebook anytime.</p>
      <div className="flex gap-3">
        <button type="button" onClick={() => setConfirming(false)}
          className="flex-1 rounded-full border border-border px-4 py-2 text-sm font-semibold text-foreground hover:bg-muted transition-all squishy-click">
          Keep it
        </button>
        <button type="button" onClick={handleCancel} disabled={loading}
          className="flex-1 rounded-full bg-destructive px-4 py-2 text-sm font-semibold text-white hover:bg-destructive/90 disabled:opacity-50 transition-all squishy-click">
          {loading ? "Cancelling…" : "Yes, cancel"}
        </button>
      </div>
    </div>
  );
}
