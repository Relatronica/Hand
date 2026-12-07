"use client";

import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { RoomSidebar } from "@/components/rooms/RoomSidebar";
import { feedPreview } from "@/lib/content";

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
          Scopri
        </Typography>
        <Stack spacing={1.5}>
          {feedPreview.map((post) => (
            <Card key={post.id} sx={{ p: 2, display: "flex", gap: 1.5, alignItems: "center" }}>
              <Avatar
                sx={{
                  width: 40,
                  height: 40,
                  flexShrink: 0,
                  fontSize: "0.85rem",
                  fontWeight: 600,
                  border: "1px solid",
                  borderColor: "divider"
                }}
              >
                {post.avatar}
              </Avatar>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography variant="body2" noWrap sx={{ fontWeight: 600 }}>
                  {post.author}
                </Typography>
                <Typography variant="caption" color="text.secondary" noWrap sx={{ display: "block" }}>
                  {post.snippet} · {post.sessionDuration}
                </Typography>
              </Box>
            </Card>
          ))}
        </Stack>
      </Box>
    </Stack>
  );
}
