"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import QuickLogForm from "@/components/domain/progress/quick-log-form";
import { Icon } from "@/components/ui/icon";

export default function QuickLogSheet({ childId }: { childId: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex items-center gap-1 rounded-full bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90 transition-all squishy-click"
      >
        <Icon name="add" size={16} />
        Log today
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 p-4">
          <div className="bg-card rounded-2xl border border-border shadow-lg w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-foreground">Today&apos;s log</h2>
              <button type="button" onClick={() => setOpen(false)} className="text-muted-foreground hover:text-foreground">
                <Icon name="close" />
              </button>
            </div>
            <QuickLogForm
              childId={childId}
              onSuccess={() => {
                setOpen(false);
                router.refresh();
              }}
            />
          </div>
        </div>
      )}
    </>
  );
}
