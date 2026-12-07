import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { challengeCurrent } from "@/lib/content";

export function WeeklyTheme() {
  return (
    <Box
      sx={{
        borderRadius: "18px",
        border: "1px solid",
        borderColor: "divider",
        bgcolor: "background.paper",
        p: 2.5
      }}
    >
      <Typography
        variant="overline"
        color="text.secondary"
        sx={{ display: "block", lineHeight: 1.2, mb: 1 }}
      >
        Tema della settimana
      </Typography>
      <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
        {challengeCurrent.title}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        {challengeCurrent.description}
      </Typography>
      <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", gap: 1 }}>
        <Chip size="small" variant="outlined" label={`${challengeCurrent.timeLeft} rimasti`} />
        <Chip size="small" variant="outlined" color="secondary" label={challengeCurrent.reward} />
      </Stack>
    </Box>
  );
}
