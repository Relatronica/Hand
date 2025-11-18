"use client";

const STORAGE_KEY_PREFIX = "hand_room_session_";

export function getRoomSessionId(roomId: string): string | null {
  if (typeof window === "undefined") return null;
  
  try {
    const stored = localStorage.getItem(`${STORAGE_KEY_PREFIX}${roomId}`);
    return stored || null;
  } catch (error) {
    console.error("Error loading room session:", error);
    return null;
  }
}

export function saveRoomSessionId(roomId: string, sessionId: string): void {
  if (typeof window === "undefined") return;
  
  try {
    localStorage.setItem(`${STORAGE_KEY_PREFIX}${roomId}`, sessionId);
  } catch (error) {
    console.error("Error saving room session:", error);
  }
}

export function clearRoomSessionId(roomId: string): void {
  if (typeof window === "undefined") return;
  
  try {
    localStorage.removeItem(`${STORAGE_KEY_PREFIX}${roomId}`);
  } catch (error) {
    console.error("Error clearing room session:", error);
  }
}

