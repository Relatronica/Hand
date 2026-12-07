"use client";

import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { chatConversations } from "@/lib/content";

export function RiflessioniView() {
  return (
    <Stack spacing={2.5}>
      <Box>
        <Typography variant="overline" color="text.secondary" sx={{ display: "block", lineHeight: 1.2 }}>
          Riflessioni
        </Typography>
        <Typography variant="body2" sx={{ fontWeight: 600 }}>
          Il taccuino collettivo
        </Typography>
      </Box>

      <Box>
        <Typography
          variant="overline"
          color="text.secondary"
          sx={{ display: "block", lineHeight: 1.2, mb: 1.5 }}
        >
          Conversazioni
        </Typography>
        <Stack spacing={1.5}>
          {chatConversations.map((conv) => (
            <Card key={conv.id} sx={{ p: 2, display: "flex", gap: 1.5, alignItems: "center" }}>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography variant="body2" noWrap sx={{ fontWeight: 600 }}>
                  {conv.title}
                </Typography>
                <Typography variant="caption" color="text.secondary" noWrap sx={{ display: "block" }}>
                  {conv.lastSnippet} · {conv.time}
                </Typography>
              </Box>
              {conv.verified && (
                <Chip size="small" variant="outlined" color="success" label="verificata" />
              )}
              {conv.unread > 0 && <Chip size="small" color="primary" label={conv.unread} />}
            </Card>
          ))}
        </Stack>
      </Box>
    </Stack>
  );
}
