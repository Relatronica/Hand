"use client";

import { useState } from "react";
import { chatConversations } from "@/lib/content";
import { useFeedStore } from "@/lib/feed/store";

export function ChatSidebar() {
  const selectedConversationId = useFeedStore((state) => state.selectedConversationId);
  const selectConversation = useFeedStore((state) => state.selectConversation);
  const conversations = useFeedStore((state) => state.conversations);
  const addConversation = useFeedStore((state) => state.addConversation);
  const [isCreating, setIsCreating] = useState(false);
  const [newTitle, setNewTitle] = useState("");

  const allConversations = [...conversations, ...chatConversations];

  const handleCreateNew = () => {
    setIsCreating(true);
  };

  const handleSubmitNew = () => {
    if (!newTitle.trim()) {
      setIsCreating(false);
      return;
    }

    const now = new Date();
    const timeStr = `${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}`;

    addConversation({
      id: crypto.randomUUID(),
      title: newTitle.trim(),
      lastSnippet: "Nuova conversazione",
      time: timeStr,
      unread: 0,
      verified: false,
      createdAt: Date.now()
    });

    setNewTitle("");
    setIsCreating(false);
  };

  const handleCancelNew = () => {
    setNewTitle("");
    setIsCreating(false);
  };

  return (
    <aside
      style={{
        borderRadius: 20,
        border: "1px solid rgba(255,255,255,0.08)",
        background: "rgba(251,248,243,0.9)",
        display: "flex",
        flexDirection: "column",
        height: "100%",
        overflow: "hidden"
      }}
    >
      <div
        style={{
          padding: "1rem 1.25rem",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center"
        }}
      >
        <div>
          <p className="status" style={{ margin: 0 }}>
            Conversazioni
          </p>
          <p style={{ margin: 0, fontWeight: 600 }}>Jam & DM</p>
        </div>
        {!isCreating ? (
          <button type="button" onClick={handleCreateNew} style={newButtonStyle}>
            + Nuova sessione
          </button>
        ) : (
          <div style={{ display: "flex", gap: "0.4rem" }}>
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSubmitNew();
                if (e.key === "Escape") handleCancelNew();
              }}
              placeholder="Nome..."
              autoFocus
              style={{
                padding: "0.35rem 0.6rem",
                borderRadius: "8px",
                border: "1px solid rgba(255,255,255,0.12)",
                background: "rgba(255,255,255,0.05)",
                color: "#f4f1ec",
                fontSize: "0.85rem",
                width: "120px"
              }}
            />
            <button
              type="button"
              onClick={handleSubmitNew}
              style={{
                ...newButtonStyle,
                padding: "0.35rem 0.6rem",
                fontSize: "0.8rem"
              }}
            >
              ✓
            </button>
            <button
              type="button"
              onClick={handleCancelNew}
              style={{
                ...newButtonStyle,
                padding: "0.35rem 0.6rem",
                fontSize: "0.8rem",
                background: "rgba(241,70,104,0.1)"
              }}
            >
              ✕
            </button>
          </div>
        )}
      </div>
      <div style={{ padding: "0.75rem 0", flex: 1, overflowY: "auto", minHeight: 0 }}>
        {allConversations.map((conv) => (
          <div
            key={conv.id}
            style={{
              padding: "0.85rem 1.25rem",
              borderLeft: conv.unread ? "3px solid #f14668" : "3px solid transparent",
              cursor: "pointer",
              background: selectedConversationId === conv.id ? "rgba(255,255,255,0.04)" : "transparent",
              borderRadius: selectedConversationId === conv.id ? "0 20px 20px 0" : 0
            }}
            onClick={() => {
              if (selectedConversationId === conv.id) {
                selectConversation(undefined);
              } else {
                selectConversation(conv.id);
              }
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.2rem" }}>
              <p style={{ margin: 0 }}>{conv.title}</p>
              <span className="status">{conv.time}</span>
            </div>
            <p style={{ margin: 0, opacity: 0.75 }}>{conv.lastSnippet}</p>
            {conv.unread ? (
              <span className="pill" style={{ marginTop: "0.35rem", fontSize: "0.75rem" }}>
                {conv.unread} nuovi
              </span>
            ) : null}
          </div>
        ))}
      </div>
    </aside>
  );
}

const newButtonStyle: React.CSSProperties = {
  borderRadius: 999,
  border: "1px solid rgba(255,255,255,0.12)",
  background: "rgba(244,241,236,0.08)",
  color: "#f4f1ec",
  padding: "0.35rem 0.85rem",
  fontSize: "0.85rem",
  cursor: "pointer"
};

