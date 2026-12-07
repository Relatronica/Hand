"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { StudioBox } from "@/components/canvas/StudioBox";
import { SharePanel } from "@/components/share/SharePanel";
import { FeedPreview } from "@/components/social/FeedPreview";
import { NavBar } from "@/components/layout/NavBar";
import { RoomSidebar } from "@/components/rooms/RoomSidebar";
import { useRoomsStore } from "@/lib/rooms/store";
import { getRoomSessionId, saveRoomSessionId, clearRoomSessionId } from "@/lib/rooms/session";
import { API_BASE_URL } from "@/lib/api/base";

export default function RoomPage() {
  const params = useParams();
  const router = useRouter();
  const roomId = params.roomId as string;
  const selectRoom = useRoomsStore((state) => state.selectRoom);
  const [roomExists, setRoomExists] = useState<boolean | null>(null);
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
      <main>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh" }}>
          <p className="status">Caricamento stanza...</p>
        </div>
      </main>
    );
  }

  if (roomExists === false) {
    return (
      <main>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100vh", gap: "1rem" }}>
          <p style={{ fontSize: "1.2rem" }}>Stanza non trovata</p>
          <p className="status">Questa stanza non esiste più o è scaduta</p>
          <button
            type="button"
            onClick={() => router.push("/")}
            style={{
              padding: "0.75rem 1.5rem",
              borderRadius: "8px",
              border: "1px solid rgba(255,255,255,0.12)",
              background: "rgba(244,241,236,0.12)",
              color: "#f4f1ec",
              cursor: "pointer"
            }}
          >
            Torna alla home
          </button>
        </div>
      </main>
    );
  }

  return (
    <main>
      <NavBar />
      <div style={{ marginBottom: "0.5rem", padding: "0 0.5rem" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "0.5rem 1rem",
            borderRadius: "12px",
            border: "1px solid rgba(255,255,255,0.08)",
            background: "rgba(8, 8, 12, 0.4)"
          }}
        >
          <div>
            <p className="status" style={{ margin: 0, fontSize: "0.7rem" }}>
              Stanza privata
            </p>
            <p style={{ margin: 0, fontSize: "0.85rem" }}>
              {participants} {participants === 1 ? "persona" : "persone"} nella stanza
            </p>
          </div>
          <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(window.location.href);
              }}
              style={{
                padding: "0.4rem 0.8rem",
                borderRadius: "8px",
                border: "1px solid rgba(255,255,255,0.12)",
                background: "transparent",
                color: "#f4f1ec",
                fontSize: "0.75rem",
                cursor: "pointer"
              }}
            >
              Copia link
            </button>
            <button
              type="button"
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
              style={{
                padding: "0.4rem 0.8rem",
                borderRadius: "8px",
                border: "1px solid rgba(255,255,255,0.12)",
                background: "transparent",
                color: "#f4f1ec",
                fontSize: "0.75rem",
                cursor: "pointer"
              }}
            >
              Esci
            </button>
          </div>
        </div>
      </div>
      <div className="main-layout">
        <RoomSidebar />
        <div className="feed-center">
          <FeedPreview />
        </div>
        <div className="studio-fixed">
          <StudioBox />
          <SharePanel />
        </div>
      </div>
    </main>
  );
}

