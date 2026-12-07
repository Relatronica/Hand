"use client";

import { useEffect, useState } from "react";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import AddIcon from "@mui/icons-material/Add";
import { StrokePreview } from "@/components/social/StrokePreview";
import { useFeedStore } from "@/lib/feed/store";
import { getUserProfile, type UserProfile } from "@/lib/user/profile";
import { getClientId } from "@/lib/user/id";

type TaccuinoViewProps = {
  onCompose: () => void;
};

export function TaccuinoView({ onCompose }: TaccuinoViewProps) {
  const [profile, setProfile] = useState<UserProfile>({ name: "", avatar: "👤" });
  const [clientId, setClientId] = useState("");
  const items = useFeedStore((state) => state.items);

  useEffect(() => {
    setProfile(getUserProfile());
    setClientId(getClientId());
  }, []);

  const mine = clientId ? items.filter((item) => item.ownerId === clientId) : [];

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
        <Avatar sx={{ width: 48, height: 48, fontSize: "1.4rem" }}>{profile.avatar || "👤"}</Avatar>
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
          {mine.map((item) => (
            <Card key={item.id} sx={{ p: 2 }}>
              <StrokePreview strokes={item.payload.strokes} width="100%" height={170} />
              <Stack
                direction="row"
                spacing={1}
                sx={{ alignItems: "center", mt: 1, flexWrap: "wrap", rowGap: 0.5 }}
              >
                <Typography variant="caption" color="text.secondary">
                  {item.payload.stats.strokesCount} gesti ·{" "}
                  {new Date(item.createdAt).toLocaleString("it-IT")}
                </Typography>
                {item.isReflection && (
                  <Chip
                    label="Risposta alla domanda"
                    size="small"
                    sx={{
                      height: 20,
                      bgcolor: "rgba(184,92,56,0.12)",
                      color: "#b85c38",
                      fontWeight: 600
                    }}
                  />
                )}
              </Stack>
            </Card>
          ))}
        </Stack>
      )}
    </Stack>
  );
}
