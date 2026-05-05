"use client";

import { useState } from "react";
import { ThumbsUp, ThumbsDown } from "lucide-react";
import { submitAiFeedback } from "@/actions/ai/chat";

export default function FeedbackThumbs({ messageId }: { messageId: string }) {
  const [submitted, setSubmitted] = useState<"helpful" | "not_helpful" | null>(null);

  async function rate(rating: "helpful" | "not_helpful") {
    if (submitted) return;
    setSubmitted(rating);
    await submitAiFeedback({ messageId, rating }).catch(() => {});
  }

  return (
    <div className="flex items-center gap-2 mt-1">
      <button
        type="button"
        onClick={() => rate("helpful")}
        disabled={!!submitted}
        className={`p-1 rounded transition-colors ${
          submitted === "helpful"
            ? "text-primary"
            : "text-muted-foreground hover:text-primary disabled:opacity-40"
        }`}
        aria-label="Helpful"
      >
        <ThumbsUp size={13} aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={() => rate("not_helpful")}
        disabled={!!submitted}
        className={`p-1 rounded transition-colors ${
          submitted === "not_helpful"
            ? "text-destructive"
            : "text-muted-foreground hover:text-destructive disabled:opacity-40"
        }`}
        aria-label="Not helpful"
      >
        <ThumbsDown size={13} aria-hidden="true" />
      </button>
    </div>
  );
}
