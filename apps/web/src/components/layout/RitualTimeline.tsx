"use client";

import { Box, Card, CardContent, Chip, Typography } from "@mui/material";
import { ritualSteps } from "@/lib/content";

export function RitualTimeline() {
  return (
    <Box
      sx={{
        display: "grid",
        gap: 2,
        gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", md: "repeat(4, 1fr)" }
      }}
    >
      {ritualSteps.map((step, index) => (
        <Card key={step.title} sx={{ height: "100%" }}>
          <CardContent sx={{ p: 2.5 }}>
            <Chip label={`Passo ${index + 1}`} size="small" variant="outlined" sx={{ mb: 1.5 }} />
            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
              {step.title}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              {step.description}
            </Typography>
          </CardContent>
        </Card>
      ))}
    </Box>
  );
}
