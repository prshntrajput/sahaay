"use client";

import { useEffect, useRef, useState } from "react";
import MessageBubble from "./message-bubble";
import TypingIndicator from "./typing-indicator";
import { subscribeToConversation, type RealtimeMessage } from "@/lib/realtime/chat";
import { sendMessage, markAsRead } from "@/actions/messages/index";
import { Send } from "lucide-react";

interface Message {
  id: string;
  senderId: string;
  senderName: string | null;
  senderAvatar: string | null;
  body: string | null;
  createdAt: Date | string;
  attachments?: unknown[];
}

interface ChatWindowProps {
  conversationId: string;
  myProfileId: string;
  initialMessages: Message[];
}

export default function ChatWindow({ conversationId, myProfileId, initialMessages }: ChatWindowProps) {
  const [msgs, setMsgs] = useState<Message[]>([...initialMessages].reverse());
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    markAsRead(conversationId);
    const unsub = subscribeToConversation(conversationId, (newMsg: RealtimeMessage) => {
      setMsgs((prev) => [...prev, {
        id: newMsg.id,
        senderId: newMsg.sender_id,
        senderName: null,
        senderAvatar: null,
        body: newMsg.body,
        createdAt: newMsg.created_at,
        attachments: newMsg.attachments as unknown[],
      }]);
    });
    return unsub;
  }, [conversationId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    setError(""); setSending(true);
    const body = text.trim();
    setText("");
    try {
      await sendMessage({ conversationId, body });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send");
      setText(body);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="flex flex-col h-full">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
        {msgs.map((msg) => (
          <MessageBubble
            key={msg.id}
            body={msg.body}
            senderName={msg.senderName}
            senderAvatar={msg.senderAvatar}
            isMine={msg.senderId === myProfileId}
            createdAt={msg.createdAt}
            attachments={msg.attachments}
          />
        ))}
        <div ref={bottomRef} />
      </div>

      <TypingIndicator conversationId={conversationId} myProfileId={myProfileId} />

      {error && (
        <div className="mx-4 mb-2 text-xs text-destructive">{error}</div>
      )}

      {/* Composer */}
      <form onSubmit={handleSend} className="flex items-end gap-2 p-4 border-t border-border">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSend(e as unknown as React.FormEvent);
            }
          }}
          rows={1}
          maxLength={4000}
          placeholder="Type a message…"
          className="flex-1 rounded-xl border border-input bg-background px-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all resize-none"
          style={{ minHeight: "42px", maxHeight: "120px" }}
          aria-label="Message input"
        />
        <button
          type="submit"
          disabled={!text.trim() || sending}
          className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-all squishy-click shrink-0"
          aria-label="Send message"
        >
          <Send size={18} aria-hidden="true" />
        </button>
      </form>
    </div>
  );
}
