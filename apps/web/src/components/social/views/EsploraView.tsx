"use client";

import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { RoomSidebar } from "@/components/rooms/RoomSidebar";
import { StrokePreview } from "@/components/social/StrokePreview";
import { exploreGestures } from "@/lib/content";

export function EsploraView() {
  return (
    <Stack spacing={2.5}>
      <Box>
        <Typography variant="overline" color="text.secondary" sx={{ display: "block", lineHeight: 1.2 }}>
          Esplora
        </Typography>
        <Typography variant="body2" sx={{ fontWeight: 600 }}>
          Stanze e gesti della community
        </Typography>
      </Box>

      <RoomSidebar />

      <Box>
        <Typography
          variant="overline"
          color="text.secondary"
          sx={{ display: "block", lineHeight: 1.2, mb: 1.5 }}
        >
          Gesti in evidenza
        </Typography>
        <Box
          sx={{
            display: "grid",
            gap: 2,
            gridTemplateColumns: { xs: "repeat(2, 1fr)", sm: "repeat(3, 1fr)" }
          }}
        >
          {exploreGestures.map((gesto) => (
            <Card key={gesto.id} sx={{ p: 1.5 }}>
              <StrokePreview strokes={gesto.drawing} width="100%" height={120} />
              <Stack direction="row" spacing={1} sx={{ alignItems: "center", mt: 1, px: 0.5 }}>
                <Avatar
                  sx={{
                    width: 28,
                    height: 28,
                    fontSize: "0.75rem",
                    fontWeight: 600,
                    border: "1px solid",
                    borderColor: "divider"
                  }}
                >
                  {gesto.avatar}
                </Avatar>
                <Box sx={{ minWidth: 0, flex: 1 }}>
                  <Typography variant="caption" noWrap sx={{ display: "block", fontWeight: 600, lineHeight: 1.2 }}>
                    {gesto.author}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" noWrap sx={{ display: "block", lineHeight: 1.2 }}>
                    {gesto.meta}
                  </Typography>
                </Box>
              </Stack>
            </Card>
          ))}
        </Box>
      </Box>
    </Stack>
  );
}
