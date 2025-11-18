"use client";

import { ConceptBoard } from "./ConceptBoard";
import { FeedPreview } from "@/components/social/FeedPreview";
import { useFeedStore } from "@/lib/feed/store";
import { useRoom } from "@/lib/room/useRoom";

export function HomeFeedGate() {
  const feedItemsCount = useFeedStore((state) => state.items.length);
  const { roomId } = useRoom();

  if (!roomId && feedItemsCount === 0) {
    return <ConceptBoard />;
  }

  return <FeedPreview />;
}

