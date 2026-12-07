"use client";

import { create } from "zustand";
import { devtools } from "zustand/middleware";
import type { SessionPayload, StrokePayload } from "@/lib/stroke/types";

interface FeedItem {
  id: string;
  author: string;
  avatar?: string;
  ownerId?: string;
  payload: SessionPayload;
  createdAt: number;
  targetConversationId?: string;
  /** Id della domanda collettiva a cui il gesto risponde, se è una risposta. */
  reflectionId?: string;
}

interface Reaction {
  id: string;
  postId: string;
  author: string;
  avatar?: string;
  ownerId?: string;
  strokes: StrokePayload[];
  createdAt: number;
}

interface Conversation {
  id: string;
  title: string;
  lastSnippet: string;
  time: string;
  unread: number;
  verified: boolean;
  createdAt: number;
}

interface FeedState {
  items: FeedItem[];
  reactions: Reaction[];
  conversations: Conversation[];
  selectedConversationId?: string;
}

interface FeedActions {
  addItem(item: FeedItem): void;
  removeItem(id: string): void;
  addReaction(reaction: Reaction): void;
  addConversation(conversation: Conversation): void;
  selectConversation(id?: string): void;
  setItems(items: FeedItem[]): void;
  setReactions(reactions: Reaction[]): void;
  reset(): void;
}

export type FeedStore = FeedState & FeedActions;

/**
 * Numero massimo di gesti conservati nel feed.
 * Il feed è finito per progetto: nessuno scroll infinito.
 */
export const FEED_MAX_ITEMS = 50;

const initialState: FeedState = {
  items: [],
  reactions: [],
  conversations: [],
  selectedConversationId: undefined
};

export const useFeedStore = create<FeedStore>()(
  devtools((set) => ({
    ...initialState,
    addItem: (item) =>
      set((state) => ({
        items: [item, ...state.items].slice(0, FEED_MAX_ITEMS)
      })),
    removeItem: (id) =>
      set((state) => ({
        items: state.items.filter((item) => item.id !== id)
      })),
    addReaction: (reaction) =>
      set((state) => ({
        reactions: [reaction, ...state.reactions]
      })),
    addConversation: (conversation) =>
      set((state) => ({
        conversations: [conversation, ...state.conversations]
      })),
    selectConversation: (id) => set(() => ({ selectedConversationId: id })),
    setItems: (items) => set(() => ({ items })),
    setReactions: (reactions) => set(() => ({ reactions })),
    reset: () => set(() => ({ ...initialState }))
  }))
);

