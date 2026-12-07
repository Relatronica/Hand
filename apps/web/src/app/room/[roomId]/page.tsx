"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import LogoutIcon from "@mui/icons-material/Logout";
import { AppShell } from "@/components/layout/AppShell";
import { StrokePreview } from "@/components/social/StrokePreview";
import type { StrokePayload } from "@/lib/stroke/types";
import { useRoomsStore } from "@/lib/rooms/store";
import { getRoomSessionId, saveRoomSessionId, clearRoomSessionId } from "@/lib/rooms/session";
import { API_BASE_URL } from "@/lib/api/base";

type RoomIdentity = {
  name?: string;
  color?: string;
  icon?: StrokePayload[];
};

export default function RoomPage() {
  const params = useParams();
  const router = useRouter();
  const roomId = params.roomId as string;
  const selectRoom = useRoomsStore((state) => state.selectRoom);
  const [roomExists, setRoomExists] = useState<boolean | null>(null);
  const [room, setRoom] = useState<RoomIdentity | null>(null);
  const [participants, setParticipants] = useState(0);
  const sessionIdRef = useRef<string | null>(null);

  // Seleziona la stanza quando si entra
  useEffect(() => {
    if (roomId) {
      selectRoom(roomId);
    }
    return () => {
      selectRoom(undefined);
    };
  }, [roomId, selectRoom]);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    let mounted = true;
    const currentRoomId = roomId;

    // Verifica che la stanza esista
    const checkRoom = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/rooms/${currentRoomId}`);
        if (res.ok && mounted) {
          const data = await res.json();
          setRoomExists(true);
          setRoom({ name: data.name, color: data.color, icon: data.icon });
          setParticipants(data.participants || 0);
        } else if (mounted) {
          setRoomExists(false);
        }
      } catch (error) {
        console.error("Error checking room:", error);
        if (mounted) {
          setRoomExists(false);
        }
      }
    };

    const enterRoom = async () => {
      try {
        // Controlla se c'è già un sessionId salvato per questa stanza
        const existingSessionId = getRoomSessionId(currentRoomId);

        const res = await fetch(`${API_BASE_URL}/api/rooms/${currentRoomId}/join`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ sessionId: existingSessionId || undefined })
        });
        if (res.ok && mounted) {
          const data = await res.json();
          sessionIdRef.current = data.sessionId;
          // Salva il sessionId per questa stanza
          saveRoomSessionId(currentRoomId, data.sessionId);
        }
      } catch (error) {
        console.error("Error joining room:", error);
      }
    };

    const leaveRoom = async () => {
      const currentSessionId = sessionIdRef.current || getRoomSessionId(currentRoomId);
      if (!currentRoomId || !currentSessionId) return;
      try {
        await fetch(`${API_BASE_URL}/api/rooms/${currentRoomId}/leave`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ sessionId: currentSessionId })
        });
        // Rimuovi il sessionId salvato
        clearRoomSessionId(currentRoomId);
      } catch (error) {
        console.error("Error leaving room:", error);
      }
    };

    if (currentRoomId) {
      checkRoom();
      enterRoom();

      // Polling per aggiornare partecipanti
      interval = setInterval(() => {
        checkRoom();
      }, 3000);
    }

    return () => {
      mounted = false;
      if (interval) {
        clearInterval(interval);
      }
      // Esci dalla stanza quando il componente si smonta
      leaveRoom();
    };
  }, [roomId]);

  if (roomExists === null) {
    return (
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh" }}>
        <Typography variant="body2" color="text.secondary">
          Caricamento stanza...
        </Typography>
      </Box>
    );
  }

  if (roomExists === false) {
    return (
      <Stack
        spacing={1.5}
        sx={{
          height: "100vh",
          textAlign: "center",
          px: 2,
          alignItems: "center",
          justifyContent: "center"
        }}
      >
        <Typography variant="h5">Stanza non trovata</Typography>
        <Typography variant="body2" color="text.secondary">
          Questa stanza non esiste più o è scaduta
        </Typography>
        <Button variant="contained" color="inherit" onClick={() => router.push("/")}>
          Torna alla home
        </Button>
      </Stack>
    );
  }

  const roomColor = room?.color || "#1c1917";
  const roomInitial = room?.name?.[0]?.toUpperCase() || "?";
  const onColor = "#ffffff";
  const onColorMuted = "rgba(255,255,255,0.82)";

  const header = (
    <Stack
      direction="row"
      sx={{
        position: "sticky",
        top: 0,
        zIndex: 5,
        px: 2,
        py: 1.25,
        borderRadius: 3,
        bgcolor: roomColor,
        color: onColor,
        boxShadow: "0 10px 24px rgba(28,25,23,0.18)",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 2
      }}
    >
      <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", minWidth: 0 }}>
        {room?.icon && room.icon.length > 0 ? (
          <Box sx={{ flexShrink: 0 }}>
            <StrokePreview strokes={room.icon} width={44} height={44} />
          </Box>
        ) : (
          <Box
            sx={{
              width: 44,
              height: 44,
              flexShrink: 0,
              borderRadius: 2,
              bgcolor: onColor,
              color: roomColor,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "1.3rem",
              fontWeight: 700
            }}
          >
            {roomInitial}
          </Box>
        )}
        <Box sx={{ minWidth: 0 }}>
          <Typography
            variant="overline"
            sx={{ display: "block", lineHeight: 1.2, color: onColorMuted, fontWeight: 700 }}
          >
            Stanza condivisa
          </Typography>
          <Typography
            variant="subtitle1"
            noWrap
            sx={{ fontWeight: 700, lineHeight: 1.25, color: onColor }}
          >
            {room?.name || "Senza nome"}
          </Typography>
          <Typography variant="caption" sx={{ color: onColorMuted }}>
            {participants} {participants === 1 ? "persona dentro" : "persone dentro"} · tutto ciò che
            disegni resta qui
          </Typography>
        </Box>
      </Stack>
      <Stack direction="row" spacing={1} sx={{ alignItems: "center", flexShrink: 0 }}>
        <Button
          size="small"
          variant="outlined"
          color="inherit"
          startIcon={<ContentCopyIcon fontSize="small" />}
          onClick={() => {
            navigator.clipboard.writeText(window.location.href);
          }}
          sx={{
            borderColor: "rgba(255,255,255,0.55)",
            "&:hover": { borderColor: onColor, bgcolor: "rgba(255,255,255,0.12)" }
          }}
        >
          Copia link
        </Button>
        <Button
          size="small"
          variant="outlined"
          color="inherit"
          startIcon={<LogoutIcon fontSize="small" />}
          onClick={async () => {
            // Esci dalla stanza prima di navigare
            const currentSessionId = sessionIdRef.current || getRoomSessionId(roomId);
            if (currentSessionId) {
              try {
                await fetch(`${API_BASE_URL}/api/rooms/${roomId}/leave`, {
                  method: "POST",
                  headers: {
                    "Content-Type": "application/json"
                  },
                  body: JSON.stringify({ sessionId: currentSessionId })
                });
                clearRoomSessionId(roomId);
              } catch (error) {
                console.error("Error leaving room:", error);
              }
            }
            router.push("/");
          }}
          sx={{
            borderColor: "rgba(255,255,255,0.55)",
            "&:hover": { borderColor: onColor, bgcolor: "rgba(255,255,255,0.12)" }
          }}
        >
          Esci
        </Button>
      </Stack>
    </Stack>
  );

  return <AppShell header={header} room={room} />;
}
