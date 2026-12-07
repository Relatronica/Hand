"use client";

import Box from "@mui/material/Box";
import DrawOutlinedIcon from "@mui/icons-material/DrawOutlined";

type LogoProps = {
  /** Lato del marchio in pixel. */
  size?: number;
};

/**
 * Marchio di Lineografo: la stessa icona della card "Cosa disegni oggi?"
 * — un telaio tratteggiato con il segno del tratto all'interno.
 */
export function Logo({ size = 36 }: LogoProps) {
  return (
    <Box
      aria-hidden
      sx={{
        width: size,
        height: size,
        flexShrink: 0,
        borderRadius: `${Math.round(size * 0.27)}px`,
        border: "1.5px dashed",
        borderColor: "divider",
        display: "grid",
        placeItems: "center",
        color: "text.secondary"
      }}
    >
      <DrawOutlinedIcon sx={{ fontSize: size * 0.5 }} />
    </Box>
  );
}
