"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { getSupabaseClient } from "@/lib/auth/supabase-client";

interface NotificationBellProps {
  initialUnread: number;
  profileId: string;
}

export default function NotificationBell({ initialUnread, profileId }: NotificationBellProps) {
  const [unread, setUnread] = useState(initialUnread);

  useEffect(() => {
    const supabase = getSupabaseClient();
    const channel = supabase
      .channel(`notifications:${profileId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "notifications",
          filter: `recipient_id=eq.${profileId}`,
        },
        () => setUnread((n) => n + 1)
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "notifications",
          filter: `recipient_id=eq.${profileId}`,
        },
        () => setUnread((n) => Math.max(0, n - 1))
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [profileId]);

  return (
    <Link href="/notifications" className="relative p-1.5 rounded-full hover:bg-muted transition-colors" aria-label={`Notifications${unread > 0 ? `, ${unread} unread` : ""}`}>
      <Bell size={20} className="text-muted-foreground" aria-hidden="true" />
      {unread > 0 && (
        <span className="absolute top-0 right-0 w-4 h-4 bg-destructive text-white rounded-full text-[9px] font-bold flex items-center justify-center">
          {unread > 9 ? "9+" : unread}
        </span>
      )}
    </Link>
  );
}
