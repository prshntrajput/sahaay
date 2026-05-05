"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { sendSaathiMessage } from "@/actions/ai/chat";
import { Send, Bot, User, AlertTriangle, Loader2 } from "lucide-react";
import FeedbackThumbs from "./feedback-thumbs";

interface Message {
  id?: string;
  role: "user" | "assistant";
  content: string;
  wasGuardrailed?: boolean;
}

interface Child {
  id: string;
  fullName: string;
}

interface ChatInterfaceProps {
  conversationId?: string;
  childId: string;
  childName: string;
  initialMessages?: Message[];
  children: Child[];
}

export default function ChatInterface({
  conversationId: initialConversationId,
  childId: initialChildId,
  childName,
  initialMessages = [],
  children,
}: ChatInterfaceProps) {
  const router = useRouter();
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [conversationId, setConversationId] = useState(initialConversationId);
  const [selectedChildId, setSelectedChildId] = useState(initialChildId);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const text = input.trim();
    setInput("");
    setError("");
    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setLoading(true);

    try {
      const result = await sendSaathiMessage({
        conversationId,
        childId: selectedChildId,
        message: text,
      });

      setConversationId(result.conversationId);
      setMessages((prev) => [
        ...prev,
        {
          id: result.messageId,
          role: "assistant",
          content: result.response,
          wasGuardrailed: result.wasGuardrailed,
        },
      ]);

      if (!initialConversationId) {
        router.replace(`/saathi/${result.conversationId}`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setMessages((prev) => prev.slice(0, -1));
      setInput(text);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col h-full">
      {/* Child selector (only on new conversation) */}
      {!initialConversationId && children.length > 1 && (
        <div className="px-4 py-2 border-b border-border bg-muted/40 flex items-center gap-2 flex-wrap">
          <span className="text-xs font-semibold text-muted-foreground">Context:</span>
          {children.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setSelectedChildId(c.id)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-all ${
                selectedChildId === c.id
                  ? "bg-primary text-primary-foreground"
                  : "bg-background border border-border text-muted-foreground hover:border-primary hover:text-primary"
              }`}
            >
              {c.fullName}
            </button>
          ))}
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center py-12 space-y-3">
            <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center">
              <Bot size={28} className="text-primary" aria-hidden="true" />
            </div>
            <p className="text-base font-semibold text-foreground">Hi, I&apos;m Saathi</p>
            <p className="text-sm text-muted-foreground max-w-xs">
              Ask me anything about {childName}&apos;s care, development strategies, or how to
              handle challenging moments.
            </p>
            <div className="flex flex-col gap-2 w-full max-w-xs mt-2">
              {[
                `How can I help ${childName} with transitions?`,
                "What are some sensory calming strategies?",
                `How has ${childName}'s progress been lately?`,
              ].map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => { setInput(suggestion); }}
                  className="text-left text-xs text-primary border border-primary/30 rounded-xl px-3 py-2 hover:bg-primary/5 transition-colors"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}
          >
            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
              msg.role === "user" ? "bg-primary/10 text-primary" : "bg-secondary/10 text-secondary"
            }`}>
              {msg.role === "user"
                ? <User size={16} aria-hidden="true" />
                : <Bot size={16} aria-hidden="true" />}
            </div>
            <div className={`flex flex-col max-w-[80%] ${msg.role === "user" ? "items-end" : "items-start"}`}>
              <div className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                msg.role === "user"
                  ? "bg-primary text-primary-foreground rounded-tr-sm"
                  : "bg-card border border-border text-foreground rounded-tl-sm"
              }`}>
                {msg.wasGuardrailed && (
                  <div className="flex items-center gap-1.5 text-amber-700 mb-2 text-xs font-medium">
                    <AlertTriangle size={13} aria-hidden="true" />
                    Crisis resources
                  </div>
                )}
                <p className="whitespace-pre-wrap">{msg.content}</p>
              </div>
              {msg.role === "assistant" && msg.id && (
                <FeedbackThumbs messageId={msg.id} />
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-secondary/10 flex items-center justify-center shrink-0">
              <Bot size={16} className="text-secondary" aria-hidden="true" />
            </div>
            <div className="bg-card border border-border rounded-2xl rounded-tl-sm px-4 py-3">
              <Loader2 size={16} className="animate-spin text-muted-foreground" aria-hidden="true" />
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {error && (
        <div className="mx-4 mb-2 text-xs text-destructive flex items-center gap-1">
          <AlertTriangle size={12} aria-hidden="true" />
          {error}
        </div>
      )}

      {/* Disclaimer */}
      <p className="text-center text-[10px] text-muted-foreground px-4 pb-1">
        Saathi is not a doctor or therapist. For medical advice, consult your care team.
      </p>

      {/* Input */}
      <form onSubmit={handleSend} className="flex items-end gap-2 p-4 border-t border-border">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSend(e as unknown as React.FormEvent);
            }
          }}
          rows={1}
          maxLength={4000}
          placeholder={`Ask about ${childName}…`}
          disabled={loading}
          className="flex-1 rounded-xl border border-input bg-background px-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all resize-none disabled:opacity-50"
          style={{ minHeight: "42px", maxHeight: "120px" }}
          aria-label="Message Saathi"
        />
        <button
          type="submit"
          disabled={!input.trim() || loading}
          className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-all squishy-click shrink-0"
          aria-label="Send message"
        >
          <Send size={16} aria-hidden="true" />
        </button>
      </form>
    </div>
  );
}
