"use client";

import { useParams, usePathname } from "next/navigation";

export function useRoom() {
  const params = useParams();
  const pathname = usePathname();
  
  // Se siamo in /room/[roomId], estrai il roomId
  const roomId = pathname?.startsWith("/room/") 
    ? (params?.roomId as string | undefined)
    : undefined;
  
  return {
    roomId: roomId || null,
    isInRoom: Boolean(roomId)
  };
}

