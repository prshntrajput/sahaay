"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { markAllRead } from "@/actions/notifications/index";

export default function MarkAllReadButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleClick() {
    setLoading(true);
    await markAllRead();
    router.refresh();
    setLoading(false);
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={loading}
      className="text-xs font-medium text-primary hover:underline disabled:opacity-50"
    >
      {loading ? "Marking…" : "Mark all read"}
    </button>
  );
}
