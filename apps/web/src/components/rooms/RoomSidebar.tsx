"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import ButtonBase from "@mui/material/ButtonBase";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import AddIcon from "@mui/icons-material/Add";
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
      <Box
        component="aside"
        sx={{
          borderRadius: 3,
          border: "1px solid",
          borderColor: "divider",
          bgcolor: "background.paper",
          display: "flex",
          flexDirection: "column",
          height: "100%",
          overflow: "hidden"
        }}
      >
        <Stack
          direction="row"
          sx={{
            px: 2,
            py: 1.5,
            borderBottom: "1px solid",
            borderColor: "divider",
            justifyContent: "space-between",
            alignItems: "center"
          }}
        >
          <Box>
            <Typography variant="overline" color="text.secondary" sx={{ display: "block", lineHeight: 1.2 }}>
              Stanze
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              Spazi temporanei
            </Typography>
          </Box>
          <Button
            size="small"
            variant="outlined"
            color="inherit"
            startIcon={<AddIcon fontSize="small" />}
            onClick={() => setShowCreateModal(true)}
          >
            Nuova
          </Button>
        </Stack>

        <Box sx={{ py: 1, flex: 1, overflowY: "auto", minHeight: 0 }}>
          {rooms.length === 0 ? (
            <Box sx={{ px: 2, py: 4, textAlign: "center" }}>
              <Typography variant="body2" color="text.secondary">
                Nessuna stanza attiva
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Crea una stanza per iniziare
              </Typography>
            </Box>
          ) : (
            rooms.map((room) => {
              const active = selectedRoomId === room.id;
              return (
                <ButtonBase
                  key={room.id}
                  onClick={() => handleRoomClick(room.id)}
                  sx={{
                    width: "100%",
                    textAlign: "left",
                    px: 2,
                    py: 1.25,
                    justifyContent: "flex-start",
                    borderLeft: "3px solid",
                    borderColor: active ? room.color || "primary.main" : "transparent",
                    bgcolor: active ? "action.hover" : "transparent",
                    borderRadius: active ? "0 12px 12px 0" : 0,
                    transition: "all .2s"
                  }}
                >
                  <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", width: "100%" }}>
                    {room.icon && Array.isArray(room.icon) && room.icon.length > 0 ? (
                      <Box sx={{ flexShrink: 0 }}>
                        <StrokePreview strokes={room.icon as StrokePayload[]} width={36} height={36} />
                      </Box>
                    ) : (
                      <Box
                        sx={{
                          width: 36,
                          height: 36,
                          borderRadius: 2,
                          bgcolor: room.color || "primary.main",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "1.2rem",
                          flexShrink: 0
                        }}
                      >
                        {room.name?.[0]?.toUpperCase() || "?"}
                      </Box>
                    )}
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography variant="body2" noWrap sx={{ fontWeight: 500 }}>
                        {room.name || "Senza nome"}
                      </Typography>
                      <Stack direction="row" spacing={0.75} sx={{ alignItems: "center", mt: 0.25 }}>
                        <Typography variant="caption" color="text.secondary">
                          {room.participants} {room.participants === 1 ? "persona" : "persone"}
                        </Typography>
                        {room.feedItemsCount > 0 && (
                          <>
                            <Typography variant="caption" color="text.secondary" sx={{ opacity: 0.4 }}>
                              ·
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {room.feedItemsCount} post
                            </Typography>
                          </>
                        )}
                      </Stack>
                    </Box>
                  </Stack>
                </ButtonBase>
              );
            })
          )}
        </Box>
      </Box>
      {showCreateModal && (
        <CreateRoomModal onClose={() => setShowCreateModal(false)} onCreate={handleCreateRoom} />
      )}
    </>
  );
}
