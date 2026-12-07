"use client";

import type { ReactNode } from "react";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import Divider from "@mui/material/Divider";
import IconButton from "@mui/material/IconButton";
import Paper from "@mui/material/Paper";
import Slider from "@mui/material/Slider";
import Stack from "@mui/material/Stack";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import Tooltip from "@mui/material/Tooltip";
import BrushOutlinedIcon from "@mui/icons-material/BrushOutlined";
import DrawOutlinedIcon from "@mui/icons-material/DrawOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import { CanvasStage } from "./CanvasStage";
import { SharePanel } from "@/components/share/SharePanel";
import { useStrokeStore } from "@/lib/stroke/store";
import type { ToolType } from "@/lib/stroke/types";

const tools: { id: ToolType; label: string; icon: ReactNode }[] = [
  { id: "pen", label: "Penna", icon: <DrawOutlinedIcon fontSize="small" /> },
  { id: "marker", label: "Marker", icon: <BrushOutlinedIcon fontSize="small" /> },
  { id: "pencil", label: "Matita", icon: <EditOutlinedIcon fontSize="small" /> }
];

const palette = ["#1c1917", "#c98a2b", "#b85c38", "#2f6f7c", "#5a8c5a"];

type StudioBoxProps = {
  onSent?: () => void;
  origin?: "feed" | "reflection";
  /** Nome della stanza attiva, inoltrato al pannello di condivisione. */
  roomName?: string;
};

export function StudioBox({ onSent, origin = "feed", roomName }: StudioBoxProps) {
  const tool = useStrokeStore((state) => state.tool);
  const color = useStrokeStore((state) => state.color);
  const width = useStrokeStore((state) => state.width);
  const setTool = useStrokeStore((state) => state.setTool);
  const setColor = useStrokeStore((state) => state.setColor);
  const setWidth = useStrokeStore((state) => state.setWidth);
  const resetSession = useStrokeStore((state) => state.resetSession);

  return (
    <Card
      sx={{
        flex: 1,
        minWidth: 0,
        display: "flex",
        flexDirection: "column",
        p: 0,
        overflow: "hidden",
        position: "relative"
      }}
    >
      <Box sx={{ position: "relative", flex: 1, minHeight: 0 }}>
        <CanvasStage />

        <Box
          sx={{
            position: "absolute",
            top: 12,
            right: 12,
            display: "flex",
            alignItems: "flex-start",
            gap: 1
          }}
        >
          <Tooltip title="Azzera il disegno">
            <IconButton
              size="small"
              onClick={resetSession}
              aria-label="Azzera il disegno"
              sx={{
                border: "1px solid",
                borderColor: "divider",
                bgcolor: "rgba(251,248,243,0.86)",
                backdropFilter: "blur(10px)"
              }}
            >
              <RestartAltIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <SharePanel onSent={onSent} origin={origin} roomName={roomName} />
        </Box>

        <Paper
          elevation={0}
          sx={{
            position: "absolute",
            bottom: 16,
            left: "50%",
            transform: "translateX(-50%)",
            display: "flex",
            alignItems: "center",
            gap: 1,
            px: 1.25,
            py: 0.75,
            maxWidth: "calc(100% - 24px)",
            borderRadius: 999,
            border: "1px solid",
            borderColor: "divider",
            bgcolor: "rgba(251,248,243,0.92)",
            backdropFilter: "blur(18px)"
          }}
        >
          <ToggleButtonGroup
            exclusive
            size="small"
            value={tool}
            onChange={(_, value: ToolType | null) => value && setTool(value)}
            aria-label="Strumento"
            sx={{ borderRadius: 999 }}
          >
            {tools.map((item) => (
              <ToggleButton
                key={item.id}
                value={item.id}
                aria-label={item.label}
                title={item.label}
                sx={{ border: 0, borderRadius: 999, px: 1 }}
              >
                {item.icon}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>

          <Divider orientation="vertical" flexItem sx={{ my: 0.75 }} />

          <Stack direction="row" spacing={0.75} sx={{ alignItems: "center", px: 0.5 }}>
            {palette.map((swatch) => (
              <Box
                key={swatch}
                component="button"
                type="button"
                onClick={() => setColor(swatch)}
                aria-label={`Colore ${swatch}`}
                sx={{
                  width: 22,
                  height: 22,
                  p: 0,
                  borderRadius: "50%",
                  cursor: "pointer",
                  bgcolor: swatch,
                  border: "2px solid",
                  borderColor: color === swatch ? "text.primary" : "transparent"
                }}
              />
            ))}
          </Stack>

          <Divider orientation="vertical" flexItem sx={{ my: 0.75 }} />

          <Box sx={{ width: 96, px: 0.5 }}>
            <Slider
              size="small"
              min={0.8}
              max={8}
              step={0.2}
              value={width}
              onChange={(_, value) => setWidth(value as number)}
              aria-label="Spessore tratto"
            />
          </Box>
        </Paper>
      </Box>
    </Card>
  );
}
