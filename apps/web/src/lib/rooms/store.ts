"use client";

import { create } from "zustand";
import { devtools } from "zustand/middleware";
import type { StrokePayload } from "@/lib/stroke/types";

export interface RoomInfo {
  id: string;
  name?: string;
  color?: string;
  icon?: StrokePayload[];
  createdAt: number;
  participants: number;
  feedItemsCount: number;
}

interface RoomsState {
  rooms: RoomInfo[];
  selectedRoomId?: string;
}

interface RoomsActions {
  setRooms(rooms: RoomInfo[]): void;
  addRoom(room: RoomInfo): void;
  selectRoom(id?: string): void;
}

export type RoomsStore = RoomsState & RoomsActions;

export const useRoomsStore = create<RoomsStore>()(
  devtools((set) => ({
    rooms: [],
    selectedRoomId: undefined,
    setRooms: (rooms) => set({ rooms }),
    addRoom: (room) =>
      set((state) => ({
        rooms: [room, ...state.rooms]
      })),
    selectRoom: (id) => set({ selectedRoomId: id })
  }))
);

