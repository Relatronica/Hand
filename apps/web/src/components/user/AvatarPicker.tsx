"use client";

import { useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import ButtonBase from "@mui/material/ButtonBase";
import Typography from "@mui/material/Typography";
import DrawOutlinedIcon from "@mui/icons-material/DrawOutlined";
import { avatarPresets, CUSTOM_AVATAR_ID } from "@/lib/user/avatars";
import type { StrokePayload } from "@/lib/stroke/types";
import { UserAvatar } from "./UserAvatar";
import { AvatarDrawer } from "./AvatarDrawer";

export interface AvatarSelection {
  avatar: string;
  avatarStrokes?: StrokePayload[];
}

interface AvatarPickerProps {
  value: AvatarSelection;
  onChange: (value: AvatarSelection) => void;
}

const TILE = 54;

/** Griglia di avatar line-art + possibilità di disegnarne uno proprio. */
export function AvatarPicker({ value, onChange }: AvatarPickerProps) {
  const [drawing, setDrawing] = useState(false);
  const isCustom = value.avatar === CUSTOM_AVATAR_ID && Boolean(value.avatarStrokes?.length);

  return (
    <Box>
      <Box sx={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 1 }}>
        {avatarPresets.map((preset) => {
          const selected = !isCustom && value.avatar === preset.id;
          return (
            <ButtonBase
              key={preset.id}
              onClick={() => onChange({ avatar: preset.id })}
              title={preset.label}
              aria-label={preset.label}
              sx={{
                borderRadius: 2,
                p: 0.5,
                border: "2px solid",
                borderColor: selected ? "text.primary" : "divider",
                bgcolor: selected ? "action.selected" : "action.hover",
                transition: "all .2s"
              }}
            >
              <UserAvatar avatar={preset.id} size={TILE} />
            </ButtonBase>
          );
        })}

        <ButtonBase
          onClick={() => setDrawing(true)}
          title="Disegna il tuo avatar"
          aria-label="Disegna il tuo avatar"
          sx={{
            borderRadius: 2,
            p: 0.5,
            border: "2px dashed",
            borderColor: isCustom ? "text.primary" : "divider",
            bgcolor: isCustom ? "action.selected" : "transparent",
            transition: "all .2s"
          }}
        >
          {isCustom ? (
            <UserAvatar
              avatar={CUSTOM_AVATAR_ID}
              avatarStrokes={value.avatarStrokes}
              size={TILE}
            />
          ) : (
            <Box
              sx={{
                width: TILE,
                height: TILE,
                display: "grid",
                placeItems: "center",
                color: "text.secondary"
              }}
            >
              <DrawOutlinedIcon />
            </Box>
          )}
        </ButtonBase>
      </Box>

      <Button
        size="small"
        color="inherit"
        startIcon={<DrawOutlinedIcon />}
        onClick={() => setDrawing(true)}
        sx={{ mt: 1 }}
      >
        {isCustom ? "Ridisegna il tuo avatar" : "Disegna il tuo avatar"}
      </Button>

      {drawing && (
        <AvatarDrawer
          onClose={() => setDrawing(false)}
          onSave={(strokes) => onChange({ avatar: CUSTOM_AVATAR_ID, avatarStrokes: strokes })}
        />
      )}
    </Box>
  );
}
