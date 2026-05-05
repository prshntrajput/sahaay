"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createSessionNote } from "@/actions/sessions/notes";
import { CheckCircle2, AlertCircle } from "lucide-react";

interface SoapFormProps {
  sessionId: string;
}

export default function SoapForm({ sessionId }: SoapFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [shareWithParent, setShareWithParent] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(""); setLoading(true);
    const fd = new FormData(e.currentTarget);

    try {
      await createSessionNote({
        sessionId,
        subjective: (fd.get("subjective") as string) || undefined,
        objective: (fd.get("objective") as string) || undefined,
        assessment: (fd.get("assessment") as string) || undefined,
        plan: (fd.get("plan") as string) || undefined,
        nextSteps: (fd.get("nextSteps") as string) || undefined,
        isSharedWithParent: shareWithParent,
      });
      setSuccess(true);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <div className="flex items-center gap-2 p-4 bg-green-50 border border-green-200 rounded-xl text-green-800 text-sm">
        <CheckCircle2 size={16} aria-hidden="true" />
        Notes saved successfully.
      </div>
    );
  }

  const fields = [
    { key: "subjective",  label: "S — Subjective",  placeholder: "What the parent/child reported; concerns raised…" },
    { key: "objective",   label: "O — Objective",   placeholder: "Your observations during the session…" },
    { key: "assessment",  label: "A — Assessment",  placeholder: "Your clinical interpretation and analysis…" },
    { key: "plan",        label: "P — Plan",         placeholder: "Planned interventions and next steps for therapy…" },
    { key: "nextSteps",   label: "Next steps (for parent)", placeholder: "Home exercises, parent coaching tips…" },
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {fields.map(({ key, label, placeholder }) => (
        <div key={key} className="space-y-1.5">
          <label htmlFor={`soap-${key}`} className="text-sm font-semibold text-foreground">{label}</label>
          <textarea
            id={`soap-${key}`}
            name={key}
            rows={3}
            maxLength={2000}
            placeholder={placeholder}
            className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all resize-none"
          />
        </div>
      ))}

      <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-xl">
        <button
          type="button"
          role="switch"
          aria-checked={shareWithParent}
          onClick={() => setShareWithParent((v) => !v)}
          className={`w-10 h-6 rounded-full transition-all relative shrink-0 ${shareWithParent ? "bg-primary" : "bg-muted-foreground/30"}`}
        >
          <span className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-all ${shareWithParent ? "left-5" : "left-1"}`} />
        </button>
        <div>
          <p className="text-sm font-medium text-foreground">Share with parent</p>
          <p className="text-xs text-muted-foreground">Parent will see the "Next steps" and plan sections</p>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 p-3 bg-destructive/10 rounded-xl text-destructive text-sm">
          <AlertCircle size={16} aria-hidden="true" />
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-full bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-all squishy-click"
      >
        {loading ? "Saving…" : "Save notes"}
      </button>
    </form>
  );
}
