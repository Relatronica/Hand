"use client";

import { useState } from "react";
import {
  selectSessionMeta,
  selectStrokes,
  useStrokeStore
} from "@/lib/stroke/store";
import { buildSessionPayload } from "@/lib/stroke/exporter";
import { mockSignPayload } from "@/lib/stroke/signature";
import { sendSession } from "@/lib/api/client";
import { useFeedStore } from "@/lib/feed/store";
import { API_BASE_URL } from "@/lib/api/base";
import { chatConversations } from "@/lib/content";
import { useRoom } from "@/lib/room/useRoom";
import { getUserProfile } from "@/lib/user/profile";
import { getClientId } from "@/lib/user/id";

type ShareState =
  | { status: "idle" }
  | { status: "sending" }
  | { status: "sent"; response: unknown }
  | { status: "error"; message: string };

export function SharePanel() {
  const strokes = useStrokeStore(selectStrokes);
  const { sessionStartedAt } = useStrokeStore(selectSessionMeta);
  const resetSession = useStrokeStore((state) => state.resetSession);
  const [shareState, setShareState] = useState<ShareState>({ status: "idle" });
  const addFeedItem = useFeedStore((state) => state.addItem);
  const selectedConversationId = useFeedStore((state) => state.selectedConversationId);
  const { roomId } = useRoom();

  const handleSend = async () => {
    if (!strokes.length) {
      setShareState({ status: "error", message: "Disegna qualcosa prima di inviare" });
      return;
    }

    setShareState({ status: "sending" });
    try {
      const payload = buildSessionPayload({
        strokes,
        sessionStartedAt
      });
      const { digest, signature } = await mockSignPayload(payload);

      const response = await sendSession({
        payload,
        digest,
        signature
      });

      const itemId = response.sessionId ?? crypto.randomUUID();
      const profile = getUserProfile();
      const clientId = getClientId();
      const feedItem = {
        id: itemId,
        author: profile.name || "Anonimo",
        avatar: profile.avatar,
        ownerId: clientId,
        payload: payload as never,
        createdAt: Date.now(),
        targetConversationId: selectedConversationId
      };
      
      // Se siamo in una stanza, invia anche alla stanza
      if (roomId) {
        try {
          await fetch(`${API_BASE_URL}/api/rooms/${roomId}/feed`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify(feedItem)
          });
        } catch (error) {
          console.error("Error sending to room:", error);
        }
      }
      
      addFeedItem(feedItem);

      // Aggiorna lastSnippet della conversazione se selezionata
      if (selectedConversationId) {
        const conversations = useFeedStore.getState().conversations;
        const allConversations = [...conversations, ...chatConversations];
        const conv = allConversations.find((c) => c.id === selectedConversationId);
        if (conv) {
          const now = new Date();
          const timeStr = `${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}`;
          // La conversazione viene aggiornata visivamente quando il feed si aggiorna
        }
      }

      resetSession();
      setShareState({ status: "sent", response });
      
      setTimeout(() => {
        setShareState({ status: "idle" });
      }, 2000);
    } catch (error) {
      setShareState({
        status: "error",
        message:
          error instanceof Error ? error.message : "Errore durante l'invio"
      });
    }
  };

  return (
    <div className="card" style={{ padding: "1rem" }}>
      <h3 style={{ marginTop: 0, marginBottom: "0.75rem", fontSize: "1rem" }}>
        Invia disegno
      </h3>
      <button
        type="button"
        onClick={handleSend}
        disabled={shareState.status === "sending" || !strokes.length}
        style={{
          ...buttonStyle,
          background:
            shareState.status === "sending" || !strokes.length
              ? "rgba(255,255,255,0.02)"
              : "rgba(244,241,236,0.12)",
          fontWeight: 600,
          fontSize: "0.9rem",
          padding: "0.75rem"
        }}
      >
        {shareState.status === "sending"
          ? "Invio..."
          : shareState.status === "sent"
            ? "✓ Inviato!"
            : "Invia nel feed"}
      </button>

      {shareState.status === "error" && (
        <p style={{ color: "#f14668", marginTop: "0.5rem", fontSize: "0.8rem", marginBottom: 0 }}>
          {shareState.message}
        </p>
      )}

      {!strokes.length && shareState.status === "idle" && (
        <p style={{ marginTop: "0.5rem", opacity: 0.5, fontSize: "0.75rem", marginBottom: 0 }}>
          Disegna per abilitare
        </p>
      )}

      {roomId && shareState.status === "idle" && strokes.length > 0 && (
        <p style={{ marginTop: "0.5rem", opacity: 0.6, fontSize: "0.75rem", marginBottom: 0 }}>
          → Stanza privata
        </p>
      )}
      {selectedConversationId && !roomId && shareState.status === "idle" && strokes.length > 0 && (
        <p style={{ marginTop: "0.5rem", opacity: 0.6, fontSize: "0.75rem", marginBottom: 0 }}>
          → Conversazione selezionata
        </p>
      )}
    </div>
  );
}

const buttonStyle: React.CSSProperties = {
  width: "100%",
  borderRadius: "12px",
  border: "1px solid rgba(255,255,255,0.12)",
  color: "#f4f1ec",
  cursor: "pointer",
  transition: "all 0.2s"
};

