"use client";

import { useEffect, useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import AddIcon from "@mui/icons-material/Add";
import { StrokePreview } from "@/components/social/StrokePreview";
import { StrokeViewerModal } from "@/components/social/StrokeViewerModal";
import { UserAvatar } from "@/components/user/UserAvatar";
import type { StrokePayload } from "@/lib/stroke/types";
import { reflectionArchive, reflectionCurrent } from "@/lib/content";
import { useFeedStore } from "@/lib/feed/store";
import { DEFAULT_AVATAR_ID, initialsFromName } from "@/lib/user/avatars";
import { getUserProfile, type UserProfile } from "@/lib/user/profile";
import { getClientId } from "@/lib/user/id";

type TaccuinoViewProps = {
  onCompose: () => void;
};

export function TaccuinoView({ onCompose }: TaccuinoViewProps) {
  const [profile, setProfile] = useState<UserProfile>({ name: "", avatar: DEFAULT_AVATAR_ID });
  const [clientId, setClientId] = useState("");
  const items = useFeedStore((state) => state.items);
  const [viewerStrokes, setViewerStrokes] = useState<StrokePayload[] | null>(null);

  useEffect(() => {
    setProfile(getUserProfile());
    setClientId(getClientId());
  }, []);

  const mine = clientId ? items.filter((item) => item.ownerId === clientId) : [];

  // Domanda associata a ogni id, per etichettare le risposte.
  const questionById = new Map<string, string>();
  questionById.set(reflectionCurrent.id, reflectionCurrent.question);
  reflectionArchive.forEach((prompt) => questionById.set(prompt.id, prompt.question));

  return (
    <Stack spacing={2.5}>
      <Box>
        <Typography variant="overline" color="text.secondary" sx={{ display: "block", lineHeight: 1.2 }}>
          Il mio taccuino
        </Typography>
        <Typography variant="body2" sx={{ fontWeight: 600 }}>
          I gesti che hai salvato
        </Typography>
      </Box>

      <Card sx={{ p: 2, display: "flex", gap: 1.5, alignItems: "center" }}>
        <UserAvatar
          avatar={profile.avatar}
          avatarStrokes={profile.avatarStrokes}
          fallback={initialsFromName(profile.name)}
          size={48}
        />
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
            {profile.name || "Anonimo"}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {mine.length} {mine.length === 1 ? "gesto" : "gesti"} nel taccuino
          </Typography>
        </Box>
        <Button onClick={onCompose} variant="contained" startIcon={<AddIcon />}>
          Disegna
        </Button>
      </Card>

      {mine.length === 0 ? (
        <Card sx={{ p: 4, textAlign: "center" }}>
          <Typography variant="body2" color="text.secondary">
            Non hai ancora salvato nessun gesto.
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Disegna e invia nel feed per ritrovarlo qui.
          </Typography>
        </Card>
      ) : (
        <Stack spacing={1.5}>
          {mine.map((item) => {
            const question = item.reflectionId ? questionById.get(item.reflectionId) : undefined;
            return (
              <Card key={item.id} sx={{ p: 2 }}>
                {item.roomId && (
                  <Stack
                    direction="row"
                    spacing={1}
                    sx={{ alignItems: "center", mb: 1, flexWrap: "wrap", rowGap: 0.5 }}
                  >
                    <Chip
                      label="Stanza"
                      size="small"
                      sx={{
                        height: 20,
                        bgcolor: "rgba(47,111,124,0.12)",
                        color: "#2f6f7c",
                        fontWeight: 600
                      }}
                    />
                    <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>
                      {item.roomName ? `Nato in «${item.roomName}»` : "Nato in una stanza"}
                    </Typography>
                  </Stack>
                )}
                {item.reflectionId && (
                  <Stack
                    direction="row"
                    spacing={1}
                    sx={{ alignItems: "center", mb: 1, flexWrap: "wrap", rowGap: 0.5 }}
                  >
                    <Chip
                      label="Risposta"
                      size="small"
                      sx={{
                        height: 20,
                        bgcolor: "rgba(184,92,56,0.12)",
                        color: "#b85c38",
                        fontWeight: 600
                      }}
                    />
                    <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>
                      {question ?? "Domanda collettiva"}
                    </Typography>
                  </Stack>
                )}
                <StrokePreview
                  strokes={item.payload.strokes}
                  width="100%"
                  height={170}
                  onClick={() => setViewerStrokes(item.payload.strokes)}
                />
                <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1 }}>
                  {item.payload.stats.strokesCount} gesti ·{" "}
                  {new Date(item.createdAt).toLocaleString("it-IT")}
                </Typography>
              </Card>
            );
          })}
        </Stack>
      )}

      {viewerStrokes && (
        <StrokeViewerModal strokes={viewerStrokes} onClose={() => setViewerStrokes(null)} />
      )}
    </Stack>
  );
}
