"use client";

import { useState } from "react";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";
import SendIcon from "@mui/icons-material/Send";
import {
  selectSessionMeta,
  selectStrokes,
  useStrokeStore
} from "@/lib/stroke/store";
import { buildSessionPayload } from "@/lib/stroke/exporter";
import { mockSignPayload } from "@/lib/stroke/signature";
import { sendSession } from "@/lib/api/client";
import { useFeedStore } from "@/lib/feed/store";
import { reflectionCurrent } from "@/lib/content";
import { API_BASE_URL } from "@/lib/api/base";
import { useRoom } from "@/lib/room/useRoom";
import { getUserProfile } from "@/lib/user/profile";
import { getClientId } from "@/lib/user/id";

type ShareState =
  | { status: "idle" }
  | { status: "sending" }
  | { status: "sent"; response: unknown }
  | { status: "error"; message: string };

type SharePanelProps = {
  onSent?: () => void;
  origin?: "feed" | "reflection";
  /** Nome della stanza attiva: usato per il badge di provenienza nel taccuino. */
  roomName?: string;
};

export function SharePanel({ onSent, origin = "feed", roomName }: SharePanelProps) {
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
        avatarStrokes: profile.avatarStrokes,
        ownerId: clientId,
        payload: payload as never,
        createdAt: Date.now(),
        targetConversationId: selectedConversationId,
        reflectionId: origin === "reflection" ? reflectionCurrent.id : undefined,
        roomId: roomId ?? undefined,
        roomName: roomId ? roomName : undefined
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

      resetSession();
      setShareState({ status: "sent", response });

      setTimeout(() => {
        setShareState({ status: "idle" });
        onSent?.();
      }, 900);
    } catch (error) {
      setShareState({
        status: "error",
        message:
          error instanceof Error ? error.message : "Errore durante l'invio"
      });
    }
  };

  const caption =
    shareState.status === "error"
      ? { text: shareState.message, color: "error" as const }
      : shareState.status === "idle" && !strokes.length
        ? { text: "Disegna per abilitare", color: "text.secondary" as const }
        : roomId
          ? { text: "→ Stanza privata", color: "text.secondary" as const }
          : origin === "reflection"
            ? { text: "→ Risposta alla domanda collettiva", color: "text.secondary" as const }
            : selectedConversationId
              ? { text: "→ Conversazione selezionata", color: "text.secondary" as const }
              : null;

  return (
    <Stack sx={{ alignItems: "flex-end" }}>
      <Button
        variant="contained"
        color="primary"
        onClick={handleSend}
        disabled={shareState.status === "sending" || !strokes.length}
        startIcon={
          shareState.status === "sent" ? <CheckCircleOutlinedIcon /> : <SendIcon />
        }
        sx={{ boxShadow: "0 10px 24px rgba(184,92,56,0.28)" }}
      >
        {shareState.status === "sending"
          ? "Invio…"
          : shareState.status === "sent"
            ? "Inviato!"
            : "Invia nel feed"}
      </Button>
      {caption && (
        <Typography
          variant="caption"
          color={caption.color}
          sx={{
            mt: 0.5,
            px: 1,
            textAlign: "right",
            textShadow: "0 1px 6px rgba(251,248,243,0.9)"
          }}
        >
          {caption.text}
        </Typography>
      )}
    </Stack>
  );
}
