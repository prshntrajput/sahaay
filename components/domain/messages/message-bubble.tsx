interface MessageBubbleProps {
  body: string | null;
  senderName: string | null;
  senderAvatar: string | null;
  isMine: boolean;
  createdAt: Date | string;
  attachments?: unknown[];
}

const CRISIS_KEYWORDS = ["hurt myself", "self-harm", "suicide", "want to die"];

export default function MessageBubble({
  body, senderName, senderAvatar, isMine, createdAt, attachments = [],
}: MessageBubbleProps) {
  const time = new Date(createdAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
  const initials = (senderName ?? "?").split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
  const isCrisis = body && CRISIS_KEYWORDS.some((kw) => body.toLowerCase().includes(kw));

  return (
    <div className={`flex items-end gap-2 ${isMine ? "flex-row-reverse" : ""}`}>
      {!isMine && (
        <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center text-[10px] font-bold text-muted-foreground shrink-0">
          {senderAvatar
            ? <img src={senderAvatar} alt="" className="w-7 h-7 rounded-full object-cover" />
            : initials
          }
        </div>
      )}

      <div className={`max-w-[72%] space-y-1 ${isMine ? "items-end" : "items-start"} flex flex-col`}>
        {!isMine && senderName && (
          <p className="text-[10px] text-muted-foreground font-medium px-1">{senderName}</p>
        )}

        <div className={`rounded-2xl px-4 py-2.5 text-sm ${
          isMine
            ? "bg-primary text-primary-foreground rounded-br-sm"
            : "bg-card border border-border text-foreground rounded-bl-sm"
        }`}>
          {body}
        </div>

        {isCrisis && !isMine && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 text-xs text-amber-800 max-w-full">
            <span className="font-semibold">Need help?</span> Call Vandrevala Foundation: 1860-2662-345 (24/7, free)
          </div>
        )}

        <p className="text-[10px] text-muted-foreground px-1">{time}</p>
      </div>
    </div>
  );
}
