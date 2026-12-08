"use client";

import { create } from "zustand";
import { devtools } from "zustand/middleware";
import type { SessionPayload, StrokePayload } from "@/lib/stroke/types";

interface FeedItem {
  id: string;
  author: string;
  avatar?: string;
  /** Tratti disegnati a mano quando l'autore usa un avatar "custom". */
  avatarStrokes?: StrokePayload[];
  ownerId?: string;
  payload: SessionPayload;
  createdAt: number;
  targetConversationId?: string;
  /** Id della domanda collettiva a cui il gesto risponde, se è una risposta. */
  reflectionId?: string;
  /** Id della stanza in cui il gesto è stato pubblicato, se è nato in una stanza. */
  roomId?: string;
  /** Nome leggibile della stanza, per il badge di provenienza. */
  roomName?: string;
}

interface Reaction {
  id: string;
  postId: string;
  author: string;
  avatar?: string;
  /** Tratti disegnati a mano quando l'autore usa un avatar "custom". */
  avatarStrokes?: StrokePayload[];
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
  /** Inserisce o aggiorna item senza scartare quelli già presenti (es. feed di una stanza). */
  upsertItems(items: FeedItem[]): void;
  /** Inserisce o aggiorna reazioni senza scartare quelle già presenti. */
  upsertReactions(reactions: Reaction[]): void;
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
    upsertItems: (incoming) =>
      set((state) => {
        const map = new Map(state.items.map((item) => [item.id, item]));
        incoming.forEach((item) => map.set(item.id, item));
        return { items: Array.from(map.values()).slice(-FEED_MAX_ITEMS) };
      }),
    upsertReactions: (incoming) =>
      set((state) => {
        const map = new Map(state.reactions.map((reaction) => [reaction.id, reaction]));
        incoming.forEach((reaction) => map.set(reaction.id, reaction));
        return { reactions: Array.from(map.values()) };
      }),
    reset: () => set(() => ({ ...initialState }))
  }))
);

