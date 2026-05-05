"use client";

import { useEffect, useState } from "react";
import { subscribeToPresence } from "@/lib/realtime/chat";

interface TypingIndicatorProps {
  conversationId: string;
  myProfileId: string;
}

export default function TypingIndicator({ conversationId, myProfileId }: TypingIndicatorProps) {
  const [othersOnline, setOthersOnline] = useState(false);

  useEffect(() => {
    const unsub = subscribeToPresence(conversationId, (state) => {
      const others = Object.keys(state).filter((k) => k !== myProfileId);
      setOthersOnline(others.length > 0);
    });
    return unsub;
  }, [conversationId, myProfileId]);

  if (!othersOnline) return null;

  return (
    <div className="flex items-center gap-2 px-4 py-1">
      <div className="flex gap-1">
        <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: "0ms" }} />
        <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: "150ms" }} />
        <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: "300ms" }} />
      </div>
      <span className="text-xs text-muted-foreground">Online</span>
    </div>
  );
}
