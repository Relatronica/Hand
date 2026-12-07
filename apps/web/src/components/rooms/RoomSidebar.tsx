"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useRoomsStore } from "@/lib/rooms/store";
import { CreateRoomModal } from "./CreateRoomModal";
import { StrokePreview } from "../social/StrokePreview";
import type { StrokePayload } from "@/lib/stroke/types";
import { API_BASE_URL } from "@/lib/api/base";

export function RoomSidebar() {
  const router = useRouter();
  const rooms = useRoomsStore((state) => state.rooms);
  const selectedRoomId = useRoomsStore((state) => state.selectedRoomId);
  const setRooms = useRoomsStore((state) => state.setRooms);
  const selectRoom = useRoomsStore((state) => state.selectRoom);
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Carica le stanze dal backend
  useEffect(() => {
    const loadRooms = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/rooms`);
        if (res.ok) {
          const data = await res.json();
          setRooms(data.rooms || []);
        }
      } catch (error) {
        console.error("Error loading rooms:", error);
      }
    };

    loadRooms();
    const interval = setInterval(loadRooms, 3000);
    return () => clearInterval(interval);
  }, [setRooms]);

  const handleCreateRoom = async (roomData: { name: string; color: string; icon: unknown }) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/rooms/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(roomData)
      });
      if (res.ok) {
        const data = await res.json();
        router.push(`/room/${data.roomId}`);
      }
    } catch (error) {
      console.error("Error creating room:", error);
    }
  };

  const handleRoomClick = (roomId: string) => {
    if (selectedRoomId === roomId) {
      selectRoom(undefined);
      router.push("/");
    } else {
      selectRoom(roomId);
      router.push(`/room/${roomId}`);
    }
  };

  return (
    <>
      <aside
        style={{
          borderRadius: 20,
          border: "1px solid rgba(255,255,255,0.08)",
          background: "rgba(6,6,10,0.8)",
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
              Stanze
            </p>
            <p style={{ margin: 0, fontWeight: 600 }}>Spazi temporanei</p>
          </div>
          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            style={{
              padding: "0.35rem 0.6rem",
              borderRadius: "8px",
              border: "1px solid rgba(255,255,255,0.12)",
              background: "rgba(244,241,236,0.08)",
              color: "#f4f1ec",
              fontSize: "0.75rem",
              cursor: "pointer"
            }}
          >
            + Nuova
          </button>
        </div>
        <div style={{ padding: "0.75rem 0", flex: 1, overflowY: "auto", minHeight: 0 }}>
          {rooms.length === 0 ? (
            <div
              style={{
                padding: "2rem 1.25rem",
                textAlign: "center",
                opacity: 0.6
              }}
            >
              <p style={{ margin: 0, fontSize: "0.85rem" }}>
                Nessuna stanza attiva
              </p>
              <p style={{ margin: "0.5rem 0 0", fontSize: "0.75rem" }}>
                Crea una stanza per iniziare
              </p>
            </div>
          ) : (
            rooms.map((room) => (
              <div
                key={room.id}
                style={{
                  padding: "0.85rem 1.25rem",
                  borderLeft: selectedRoomId === room.id
                    ? `3px solid ${room.color || "#f14668"}`
                    : "3px solid transparent",
                  cursor: "pointer",
                  background: selectedRoomId === room.id ? "rgba(255,255,255,0.04)" : "transparent",
                  borderRadius: selectedRoomId === room.id ? "0 20px 20px 0" : 0,
                  transition: "all 0.2s"
                }}
                onClick={() => handleRoomClick(room.id)}
              >
                <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
                  {room.icon && Array.isArray(room.icon) && room.icon.length > 0 ? (
                    <div style={{ flexShrink: 0 }}>
                      <StrokePreview
                        strokes={room.icon as StrokePayload[]}
                        width={36}
                        height={36}
                      />
                    </div>
                  ) : (
                    <div
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: "8px",
                        background: room.color || "#f14668",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "1.2rem"
                      }}
                    >
                      {room.name?.[0]?.toUpperCase() || "?"}
                    </div>
                  )}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ margin: 0, fontSize: "0.9rem", fontWeight: 500 }}>
                      {room.name || "Senza nome"}
                    </p>
                    <div style={{ display: "flex", gap: "0.5rem", alignItems: "center", marginTop: "0.2rem" }}>
                      <span className="status" style={{ fontSize: "0.65rem" }}>
                        {room.participants} {room.participants === 1 ? "persona" : "persone"}
                      </span>
                      {room.feedItemsCount > 0 && (
                        <>
                          <span style={{ opacity: 0.3 }}>·</span>
                          <span className="status" style={{ fontSize: "0.65rem" }}>
                            {room.feedItemsCount} post
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </aside>
      {showCreateModal && (
        <CreateRoomModal
          onClose={() => setShowCreateModal(false)}
          onCreate={handleCreateRoom}
        />
      )}
    </>
  );
}

