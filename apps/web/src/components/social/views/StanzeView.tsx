"use client";

import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { RoomSidebar } from "@/components/rooms/RoomSidebar";

export function StanzeView() {
  return (
    <Stack spacing={2.5}>
      <Box>
        <Typography variant="overline" color="text.secondary" sx={{ display: "block", lineHeight: 1.2 }}>
          Stanze
        </Typography>
        <Typography variant="body2" sx={{ fontWeight: 600 }}>
          Disegna insieme agli altri, adesso
        </Typography>
      </Box>

      <RoomSidebar />
    </Stack>
  );
}
