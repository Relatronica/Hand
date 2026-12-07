"use client";

import { chatSeedMessages } from "@/lib/content";
import { useFeedStore } from "@/lib/feed/store";
import type { SessionPayload } from "@/lib/stroke/types";

export function ChatThread() {
  const feedItems = useFeedStore((state) => state.items);
  const selectedConversationId = useFeedStore((state) => state.selectedConversationId);
  const dynamicMessages = feedItems
    .filter((item) =>
      selectedConversationId ? item.targetConversationId === selectedConversationId : true
    )
    .map(toMessage);
  const messages = [...chatSeedMessages, ...dynamicMessages];

  return (
    <section
      style={{
        borderRadius: 24,
        border: "1px solid rgba(255,255,255,0.08)",
        background: "rgba(251,248,243,0.92)",
        padding: "1.25rem",
        display: "flex",
        flexDirection: "column",
        gap: "1rem",
        minHeight: 520
      }}
    >
      <header style={{ display: "flex", justifyContent: "space-between" }}>
        <div>
          <p className="status" style={{ marginBottom: "0.3rem" }}>
            Thread · Costellazioni
          </p>
          <h3 style={{ margin: 0 }}>Canale jam</h3>
        </div>
        <div style={{ textAlign: "right" }}>
          <p className="status">Custodi presenti</p>
          <p style={{ margin: 0 }}>Marta, Kazuo, Sofi</p>
        </div>
      </header>

      <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: "0.9rem" }}>
        {messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} />
        ))}
      </div>
    </section>
  );
}

interface ThreadMessage {
  id: string;
  author: string;
  role?: string;
  content: string;
  duration: string;
  strokes: number;
  time: string;
}

function MessageBubble({ message }: { message: ThreadMessage }) {
  return (
    <article
      style={{
        borderRadius: 20,
        padding: "0.9rem 1rem",
        border: "1px solid rgba(255,255,255,0.08)",
        background: "rgba(255,255,255,0.03)"
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.3rem" }}>
        <div>
          <p style={{ margin: 0 }}>{message.author}</p>
          {message.role ? (
            <p className="status" style={{ margin: 0 }}>
              {message.role}
            </p>
          ) : null}
        </div>
        <span className="status">{message.time}</span>
      </div>
      <p style={{ margin: "0.2rem 0 0.5rem" }}>{message.content}</p>
      <p className="status">
        {message.duration} · {message.strokes} stroke
      </p>
    </article>
  );
}

function toMessage(item: {
  id: string;
  author: string;
  payload: SessionPayload;
  createdAt: number;
}): ThreadMessage {
  return {
    id: item.id,
    author: item.author,
    role: "Autore",
    content: "Nuova sessione firmata",
    duration: `${Math.round(
      (item.payload.stats.totalDurationMs || 0) / 1000
    )}s`,
    strokes: item.payload.strokes.length,
    time: new Date(item.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  };
}

