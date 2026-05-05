"use client";

import { getSupabaseClient } from "@/lib/auth/supabase-client";
import type { RealtimeChannel } from "@supabase/supabase-js";

export interface RealtimeMessage {
  id: string;
  conversation_id: string;
  sender_id: string;
  body: string | null;
  attachments: unknown[];
  created_at: string;
}

export function subscribeToConversation(
  conversationId: string,
  onMessage: (msg: RealtimeMessage) => void
): () => void {
  const supabase = getSupabaseClient();
  const channel: RealtimeChannel = supabase
    .channel(`messages:${conversationId}`)
    .on(
      "postgres_changes",
      {
        event: "INSERT",
        schema: "public",
        table: "messages",
        filter: `conversation_id=eq.${conversationId}`,
      },
      (payload: { new: unknown }) => {
        onMessage(payload.new as RealtimeMessage);
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}

export function subscribeToPresence(
  conversationId: string,
  onUpdate: (state: Record<string, unknown[]>) => void
): () => void {
  const supabase = getSupabaseClient();
  const channel = supabase.channel(`presence:${conversationId}`, {
    config: { presence: { key: conversationId } },
  });

  channel
    .on("presence", { event: "sync" }, () => {
      onUpdate(channel.presenceState());
    })
    .subscribe(async (status: string) => {
      if (status === "SUBSCRIBED") {
        await channel.track({ online_at: new Date().toISOString() });
      }
    });

  return () => {
    supabase.removeChannel(channel);
  };
}
