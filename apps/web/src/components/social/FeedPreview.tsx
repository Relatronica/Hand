"use client";

import { useState, useEffect } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { feedPreview, chatConversations } from "@/lib/content";
import { useFeedStore } from "@/lib/feed/store";
import type { SessionPayload, StrokePath, StrokePayload } from "@/lib/stroke/types";
import { StrokePreview } from "./StrokePreview";
import { ReactionDrawer } from "./ReactionDrawer";
import { StrokeViewerModal } from "./StrokeViewerModal";
import { UserAvatar } from "@/components/user/UserAvatar";
import { useRoom } from "@/lib/room/useRoom";
import { initialsFromName } from "@/lib/user/avatars";
import { getUserProfile } from "@/lib/user/profile";
import { serializeStrokes } from "@/lib/stroke/serializer";
import { API_BASE_URL } from "@/lib/api/base";
import { getClientId } from "@/lib/user/id";

type FeedPost = {
  id: string;
  author: string;
  avatar?: string;
  avatarStrokes?: StrokePayload[];
  /** Iniziali mostrate come fallback quando non c'è un avatar disegnato. */
  initials: string;
  ownerId?: string;
  sessionDuration: string;
  strokesCount: number;
  strokes: StrokePayload[];
  snippet: string;
  verified: boolean;
  hasPreview: boolean;
};

const staticFeed: FeedPost[] = feedPreview.map((post) => ({
  id: post.id,
  author: post.author,
  avatar: post.avatar,
  avatarStrokes: undefined,
  initials: initialsFromName(post.author),
  ownerId: undefined,
  sessionDuration: post.sessionDuration,
  strokesCount: post.strokes,
  strokes: post.drawing,
  snippet: "",
  verified: post.verified,
  hasPreview: true
}));

export function FeedPreview({ roomName }: { roomName?: string }) {
  const dynamicItems = useFeedStore((state) => state.items);
  const reactions = useFeedStore((state) => state.reactions);
  const addReaction = useFeedStore((state) => state.addReaction);
  const removeFeedItem = useFeedStore((state) => state.removeItem);
  const upsertItems = useFeedStore((state) => state.upsertItems);
  const upsertReactions = useFeedStore((state) => state.upsertReactions);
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
          // I gesti della stanza restano taggati con la loro origine: così finiscono
          // solo nel feed della stanza e nel taccuino di chi li ha disegnati.
          const roomItems = ((data.items || []) as typeof dynamicItems).map((item) => ({
            ...item,
            roomId,
            roomName
          }));
          const roomReactions = (data.reactions || []) as typeof reactions;

          upsertItems(roomItems);
          upsertReactions(roomReactions);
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
  }, [roomId, roomName, upsertItems, upsertReactions]);

  const isRoomView = Boolean(roomId);

  const visibleItems = dynamicItems.filter((item) => {
    if (isRoomView) return item.roomId === roomId;
    if (selectedConversationId) return item.targetConversationId === selectedConversationId;
    // Feed generale: i gesti nati in una stanza restano nella stanza, non escono qui.
    return !item.targetConversationId && !item.roomId;
  });

  // Mostra il feed della stanza, i messaggi della conversazione, o i gesti pubblici.
  const mergedFeed =
    !isRoomView && !selectedConversationId && visibleItems.length === 0
      ? staticFeed
      : visibleItems.map(toPreview);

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
      avatarStrokes: profile.avatarStrokes,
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
    <Box>
      <Box sx={{ mb: 2.5 }}>
        <Typography
          variant="overline"
          sx={{
            display: "block",
            lineHeight: 1.2,
            color: roomId ? "#b85c38" : "text.secondary",
            fontWeight: roomId ? 700 : 400
          }}
        >
          {roomId ? "Feed della stanza" : "Feed"}
        </Typography>
        <Typography variant="body2" sx={{ fontWeight: 600 }}>
          {selectedConversation
            ? selectedConversation.title
            : roomId
              ? "Questi gesti restano tra chi è dentro la stanza"
              : "Disegni e messaggi della community"}
        </Typography>
      </Box>
      <Stack spacing={2}>
        {mergedFeed.length === 0 && selectedConversationId ? (
          <Card sx={{ p: 4, textAlign: "center" }}>
            <Typography variant="body2" color="text.secondary">
              Nessun messaggio in questa conversazione
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Disegna qualcosa e invialo qui
            </Typography>
          </Card>
        ) : (
          mergedFeed.map((post) => {
            const canDelete = post.ownerId === clientId;
            const reactionsForPost = postReactions(post.id);
            return (
              <Card key={post.id} sx={{ p: 2, overflow: "hidden" }}>
                <Stack direction="row" spacing={1.25} sx={{ alignItems: "center", mb: 1.5 }}>
                  <UserAvatar
                    avatar={post.avatar}
                    avatarStrokes={post.avatarStrokes}
                    fallback={post.initials}
                    size={38}
                  />
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography variant="body2" noWrap sx={{ fontWeight: 600 }}>
                      {post.author}
                    </Typography>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      noWrap
                      sx={{ display: "block" }}
                    >
                      {post.sessionDuration} · {post.strokesCount} tratti
                    </Typography>
                  </Box>
                  {canDelete && (
                    <Button
                      size="small"
                      color="inherit"
                      onClick={() => handleDeletePost(post.id)}
                    >
                      Elimina
                    </Button>
                  )}
                </Stack>

                {post.hasPreview && (
                  <Box sx={{ mb: 1.5 }}>
                    <StrokePreview
                      strokes={post.strokes}
                      width="100%"
                      height={170}
                      onClick={() => setViewerStrokes(post.strokes)}
                    />
                  </Box>
                )}

                <Stack
                  direction="row"
                  spacing={0.75}
                  sx={{ alignItems: "center", flexWrap: "wrap", mb: 0.5 }}
                >
                  <Chip
                    size="small"
                    variant="outlined"
                    color={post.verified ? "success" : "default"}
                    label={post.verified ? "sessione verificata" : "in revisione"}
                  />
                </Stack>
                {!post.hasPreview && (
                  <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                    {post.snippet}
                  </Typography>
                )}

                {reactionsForPost.length > 0 && (
                  <Box
                    sx={{
                      mt: 1.5,
                      pt: 1.5,
                      borderTop: "1px solid",
                      borderColor: "divider"
                    }}
                  >
                    <Typography variant="caption" color="text.secondary">
                      {reactionsForPost.length} reazion{reactionsForPost.length > 1 ? "i" : "e"}
                    </Typography>
                    <Stack direction="row" spacing={0.75} sx={{ flexWrap: "wrap", mt: 0.75 }}>
                      {reactionsForPost.map((reaction) => (
                        <Stack
                          key={reaction.id}
                          direction="row"
                          spacing={0.5}
                          sx={{
                            pl: 0.5,
                            pr: 1,
                            py: 0.5,
                            borderRadius: 999,
                            border: "1px solid",
                            borderColor: "divider",
                            bgcolor: "action.hover",
                            alignItems: "center",
                            maxWidth: "100%"
                          }}
                        >
                          <StrokePreview
                            strokes={reaction.strokes}
                            width={34}
                            height={26}
                            onClick={() => setViewerStrokes(reaction.strokes)}
                          />
                          <UserAvatar
                            avatar={reaction.avatar}
                            avatarStrokes={reaction.avatarStrokes}
                            fallback={initialsFromName(reaction.author)}
                            size={22}
                          />
                          <Typography variant="caption" color="text.secondary" noWrap>
                            {reaction.author}
                          </Typography>
                        </Stack>
                      ))}
                    </Stack>
                  </Box>
                )}

                <Button
                  size="small"
                  variant="outlined"
                  color="inherit"
                  fullWidth
                  onClick={() => setReactionDrawerPostId(post.id)}
                  sx={{ mt: 1.5 }}
                >
                  Reagisci
                </Button>
              </Card>
            );
          })
        )}
      </Stack>

      {mergedFeed.length > 0 && (
        <Box sx={{ mt: 2.5, py: 3, textAlign: "center" }}>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            Sei in pari.
          </Typography>
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ display: "block", mt: 0.5, mx: "auto", maxWidth: 420 }}
          >
            L&apos;edizione di oggi finisce qui — {mergedFeed.length}{" "}
            {mergedFeed.length === 1 ? "gesto" : "gesti"}. Nessuno scroll infinito: quando non c&apos;è
            nulla di nuovo, la pagina te lo dice.
          </Typography>
        </Box>
      )}

      {reactionDrawerPostId && (
        <ReactionDrawer
          postId={reactionDrawerPostId}
          onClose={() => setReactionDrawerPostId(null)}
          onSend={(strokes) => handleSendReaction(reactionDrawerPostId, strokes)}
        />
      )}

      {viewerStrokes && (
        <StrokeViewerModal strokes={viewerStrokes} onClose={() => setViewerStrokes(null)} />
      )}
    </Box>
  );
}

function toPreview(item: {
  id: string;
  author: string;
  avatar?: string;
  avatarStrokes?: StrokePayload[];
  ownerId?: string;
  payload: SessionPayload;
}): FeedPost {
  return {
    id: item.id,
    author: item.author,
    avatar: item.avatar,
    avatarStrokes: item.avatarStrokes,
    initials: initialsFromName(item.author),
    ownerId: item.ownerId,
    sessionDuration: `${Math.round(
      (item.payload.stats.totalDurationMs || 0) / 1000
    )}s`,
    strokesCount: item.payload.strokes.length,
    strokes: item.payload.strokes,
    snippet: `Nuova sessione · ${item.payload.stats.strokesCount} gesti`,
    verified: true,
    hasPreview: true
  };
}
