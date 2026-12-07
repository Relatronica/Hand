"use client";

import { useState, useEffect, useRef } from "react";
import { feedPreview, chatConversations } from "@/lib/content";
import { useFeedStore } from "@/lib/feed/store";
import type { SessionPayload, StrokePath, StrokePayload } from "@/lib/stroke/types";
import { StrokePreview } from "./StrokePreview";
import { ReactionDrawer } from "./ReactionDrawer";
import { StrokeViewerModal } from "./StrokeViewerModal";
import { useRoom } from "@/lib/room/useRoom";
import { getUserProfile } from "@/lib/user/profile";
import { serializeStrokes } from "@/lib/stroke/serializer";
import { API_BASE_URL } from "@/lib/api/base";
import { getClientId } from "@/lib/user/id";

type FeedPost = {
  id: string;
  author: string;
  avatar: string;
  avatarEmoji?: string;
  ownerId?: string;
  sessionDuration: string;
  strokesCount: number;
  strokes: any[];
  snippet: string;
  verified: boolean;
  hasPreview: boolean;
};

const staticFeed: FeedPost[] = feedPreview.map((post) => ({
  id: post.id,
  author: post.author,
  avatar: post.avatar,
  avatarEmoji: undefined,
  ownerId: undefined,
  sessionDuration: post.sessionDuration,
  strokesCount: post.strokes,
  strokes: [],
  snippet: post.snippet,
  verified: post.verified,
  hasPreview: false
}));

export function FeedPreview() {
  const dynamicItems = useFeedStore((state) => state.items);
  const reactions = useFeedStore((state) => state.reactions);
  const addReaction = useFeedStore((state) => state.addReaction);
  const addFeedItem = useFeedStore((state) => state.addItem);
  const removeFeedItem = useFeedStore((state) => state.removeItem);
  const setItems = useFeedStore((state) => state.setItems);
  const setReactions = useFeedStore((state) => state.setReactions);
  const selectedConversationId = useFeedStore((state) => state.selectedConversationId);
  const [reactionDrawerPostId, setReactionDrawerPostId] = useState<string | null>(null);
  const [viewerStrokes, setViewerStrokes] = useState<StrokePayload[] | null>(null);
  const { roomId } = useRoom();

  // Sincronizzazione con la stanza
  useEffect(() => {
    if (!roomId) return;

    const syncRoomFeed = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/rooms/${roomId}/feed`);
        if (res.ok) {
          const data = await res.json();
          const roomItems = (data.items || []) as typeof dynamicItems;
          const roomReactions = (data.reactions || []) as typeof reactions;
          
          // Aggiorna sempre (il confronto è troppo costoso e può causare problemi)
          setItems(roomItems);
          setReactions(roomReactions);
        }
      } catch (error) {
        console.error("Error syncing room feed:", error);
      }
    };

    // Sincronizza immediatamente
    syncRoomFeed();
    
    // Polling ogni 2 secondi
    const interval = setInterval(syncRoomFeed, 2000);
    
    return () => clearInterval(interval);
  }, [roomId, setItems, setReactions]);
  
  const filteredItems = dynamicItems.filter((item) =>
    selectedConversationId ? item.targetConversationId === selectedConversationId : !item.targetConversationId
  );
  
  // Mostra solo items dinamici se una conversazione è selezionata, altrimenti mostra feedPreview se non ci sono items
  const mergedFeed = selectedConversationId
    ? filteredItems.map(toPreview)
    : filteredItems.length
      ? filteredItems.map(toPreview)
      : staticFeed;

  const conversations = useFeedStore((state) => state.conversations);
  const selectedConversation = selectedConversationId
    ? [...conversations, ...chatConversations].find((c) => c.id === selectedConversationId)
    : null;
  const clientId = getClientId();

  const handleDeletePost = async (postId: string) => {
    removeFeedItem(postId);
    if (roomId) {
      try {
        await fetch(`${API_BASE_URL}/api/rooms/${roomId}/feed/${postId}`, {
          method: "DELETE"
        });
      } catch (error) {
        console.error("Error deleting post from room:", error);
      }
    }
  };

  const handleSendReaction = async (postId: string, strokes: StrokePath[]) => {
    if (!strokes.length) return;
    
    const profile = getUserProfile();
    const serializedStrokes = serializeStrokes(strokes);
    const reaction = {
      id: crypto.randomUUID(),
      postId,
      author: profile.name || "Anonimo",
      avatar: profile.avatar,
      strokes: serializedStrokes,
      createdAt: Date.now()
    };
    
    // Se siamo in una stanza, invia anche alla stanza
    if (roomId) {
      try {
        await fetch(`${API_BASE_URL}/api/rooms/${roomId}/reactions`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(reaction)
        });
      } catch (error) {
        console.error("Error sending reaction to room:", error);
      }
    }
    
    addReaction(reaction);
  };

  const postReactions = (postId: string) => {
    return reactions.filter((r) => r.postId === postId);
  };

  return (
    <div>
      <div style={{ marginBottom: "1.5rem" }}>
        <h2 style={{ marginBottom: "0.3rem" }}>
          {selectedConversation ? selectedConversation.title : "Feed"}
        </h2>
        <p style={{ margin: 0, opacity: 0.75, fontSize: "0.9rem" }}>
          {selectedConversation
            ? "Messaggi di questa conversazione"
            : "Disegni e messaggi della community"}
        </p>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        {mergedFeed.length === 0 && selectedConversationId ? (
          <div
            style={{
              padding: "2rem",
              textAlign: "center",
              opacity: 0.6,
              border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: 20,
              background: "rgba(8, 8, 12, 0.3)"
            }}
          >
            <p style={{ margin: 0 }}>Nessun messaggio in questa conversazione</p>
            <p style={{ margin: "0.5rem 0 0", fontSize: "0.85rem" }}>
              Disegna qualcosa e invialo qui
            </p>
          </div>
        ) : (
          mergedFeed.map((post) => {
            const canDelete = post.ownerId === clientId;
            const reactionsForPost = postReactions(post.id);
            return (
              <article
                key={post.id}
                style={{
                  display: "flex",
                  gap: "1.25rem",
                  border: "1px solid rgba(255,255,255,0.08)",
                  borderRadius: 20,
                  padding: "1.25rem",
                  background: "rgba(8, 8, 12, 0.6)",
                  backdropFilter: "blur(12px)"
                }}
              >
                {post.hasPreview && (
                  <div style={{ flexShrink: 0 }}>
                    <StrokePreview
                      strokes={post.strokes}
                      width={320}
                      height={240}
                      onClick={() => setViewerStrokes(post.strokes)}
                    />
                  </div>
                )}
                <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
                  <div style={{ display: "flex", gap: "0.75rem", alignItems: "center", marginBottom: "0.75rem" }}>
                    <Avatar label={post.avatar} emoji={post.avatarEmoji} />
                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem" }}>
                        <p style={{ margin: 0 }}>{post.author}</p>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                          <span className="status">{post.sessionDuration}</span>
                          {canDelete && (
                            <button
                              type="button"
                              onClick={() => handleDeletePost(post.id)}
                              style={{
                                padding: "0.2rem 0.45rem",
                                borderRadius: "6px",
                                border: "1px solid rgba(255,255,255,0.12)",
                                background: "rgba(255,255,255,0.04)",
                                color: "#f4f1ec",
                                fontSize: "0.7rem",
                                cursor: "pointer"
                              }}
                            >
                              Elimina
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <p style={{ margin: "0 0 0.5rem", opacity: 0.8 }}>{post.snippet}</p>
                  <p className="status" style={{ margin: "0 0 0.75rem" }}>
                    {post.strokesCount} stroke · {post.verified ? "sessione verificata" : "in revisione"}
                  </p>
                  
                  {reactionsForPost.length > 0 && (
                    <div style={{ marginTop: "auto", paddingTop: "0.75rem", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
                      <p className="status" style={{ margin: "0 0 0.5rem", fontSize: "0.75rem" }}>
                        {reactionsForPost.length} reazione{reactionsForPost.length > 1 ? "i" : ""}
                      </p>
                      <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                        {reactionsForPost.map((reaction) => (
                          <div
                            key={reaction.id}
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "0.4rem",
                              padding: "0.4rem 0.6rem",
                              borderRadius: "12px",
                              border: "1px solid rgba(255,255,255,0.08)",
                              background: "rgba(255,255,255,0.03)"
                            }}
                          >
                            <StrokePreview
                              strokes={reaction.strokes}
                              width={40}
                              height={30}
                              onClick={() => setViewerStrokes(reaction.strokes)}
                            />
                            <div style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}>
                              {reaction.avatar && (
                                <span style={{ fontSize: "0.9rem" }}>{reaction.avatar}</span>
                              )}
                              <span className="status" style={{ fontSize: "0.7rem" }}>
                                {reaction.author}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  <button
                    type="button"
                    onClick={() => setReactionDrawerPostId(post.id)}
                    style={{
                      marginTop: "0.75rem",
                      padding: "0.5rem 0.75rem",
                      borderRadius: "8px",
                      border: "1px solid rgba(255,255,255,0.12)",
                      background: "transparent",
                      color: "#f4f1ec",
                      fontSize: "0.8rem",
                      cursor: "pointer",
                      alignSelf: "flex-start"
                    }}
                  >
                    Reagisci
                  </button>
                </div>
              </article>
            );
          })
        )}
      </div>
      
      {reactionDrawerPostId && (
        <ReactionDrawer
          postId={reactionDrawerPostId}
          onClose={() => setReactionDrawerPostId(null)}
          onSend={(strokes) => handleSendReaction(reactionDrawerPostId, strokes)}
        />
      )}
      
      {viewerStrokes && (
        <StrokeViewerModal
          strokes={viewerStrokes}
          onClose={() => setViewerStrokes(null)}
        />
      )}
    </div>
  );
}

function toPreview(item: {
  id: string;
  author: string;
  avatar?: string;
  ownerId?: string;
  payload: SessionPayload;
}): FeedPost {
  return {
    id: item.id,
    author: item.author,
    avatar: item.avatar
      ? ""
      : item.author
          .split(" ")
          .map((word) => word[0])
          .join("")
          .slice(0, 2)
          .toUpperCase(),
    avatarEmoji: item.avatar,
    ownerId: item.ownerId,
    sessionDuration: `${Math.round(
      (item.payload.stats.totalDurationMs || 0) / 1000
    )}s`,
    strokesCount: item.payload.strokes.length,
    strokes: item.payload.strokes,
    snippet: `Nuova sessione · ${item.payload.stats.strokesCount} gesture`,
    verified: true,
    hasPreview: true
  };
}

function Avatar({ label, emoji }: { label: string; emoji?: string }) {
  return (
    <div
      style={{
        width: 46,
        height: 46,
        borderRadius: "50%",
        border: "1px solid rgba(255,255,255,0.12)",
        display: "grid",
        placeItems: "center",
        fontWeight: 600,
        fontSize: emoji ? "1.5rem" : "0.9rem"
      }}
    >
      {emoji || label}
    </div>
  );
}


