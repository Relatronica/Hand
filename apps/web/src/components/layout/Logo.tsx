"use client";

import { useId } from "react";
import Box from "@mui/material/Box";

type LogoProps = {
  /** Lato del marchio in pixel. */
  size?: number;
};

/**
 * Marchio di Lineografo: un tratto continuo (il gesto) dentro un badge
 * sfumato rosa→ciano. Decorativo, l'header fornisce sempre il wordmark.
 */
export function Logo({ size = 36 }: LogoProps) {
  const gradientId = useId();

  return (
    <Box
      component="svg"
      viewBox="0 0 32 32"
      width={size}
      height={size}
      aria-hidden
      sx={{ display: "block", flexShrink: 0 }}
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f14668" />
          <stop offset="100%" stopColor="#7dd3fc" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill={`url(#${gradientId})`} />
      <path
        d="M6.5 21.5 C 9.5 8.5, 13.5 8.5, 15.5 16.5 S 21 26.5, 25.5 11"
        fill="none"
        stroke="rgba(28,25,23,0.45)"
        strokeWidth="4.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6.5 21.5 C 9.5 8.5, 13.5 8.5, 15.5 16.5 S 21 26.5, 25.5 11"
        fill="none"
        stroke="#ffffff"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="25.5" cy="11" r="1.9" fill="#ffffff" />
    </Box>
  );
}
