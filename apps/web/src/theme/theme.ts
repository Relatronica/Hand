"use client";

import { createTheme, alpha } from "@mui/material/styles";

const terracotta = "#b85c38";
const teal = "#2f6f7c";
const amber = "#c98a2b";
const ink = "#1c1917";
const cream = "#f2ede3";
const paper = "#fbf8f3";

export const theme = createTheme({
  palette: {
    mode: "light",
    primary: { main: terracotta, contrastText: "#ffffff" },
    secondary: { main: teal },
    warning: { main: amber },
    success: { main: "#5a8c5a" },
    background: { default: cream, paper },
    text: { primary: ink, secondary: "rgba(28,25,23,0.62)" },
    divider: "rgba(28,25,23,0.10)"
  },
  // MUI moltiplica i raggi numerici in `sx` per questa base: `borderRadius: 3` → 3 * 4 = 12px.
  shape: { borderRadius: 4 },
  typography: {
    fontFamily:
      '"Space Grotesk", "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    h1: { fontWeight: 600, letterSpacing: "-0.03em" },
    h2: { fontWeight: 600, letterSpacing: "-0.02em" },
    h3: { fontWeight: 600 },
    h4: { fontWeight: 600 },
    button: { textTransform: "none", fontWeight: 600 },
    overline: { letterSpacing: "0.14em", fontWeight: 600 }
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          minHeight: "100%",
          backgroundColor: cream,
          color: ink
        },
        "::selection": { background: alpha(terracotta, 0.22) }
      }
    },
    MuiPaper: {
      styleOverrides: {
        root: { backgroundImage: "none", borderRadius: "14px" }
      }
    },
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: {
          borderRadius: "16px",
          border: "1px solid rgba(28,25,23,0.08)",
          backgroundColor: paper,
          boxShadow: "0 1px 2px rgba(28,25,23,0.04)"
        }
      }
    },
    MuiAppBar: {
      defaultProps: { elevation: 0, color: "transparent" },
      styleOverrides: {
        root: {
          borderRadius: 0,
          backgroundColor: alpha(cream, 0.82),
          backdropFilter: "blur(14px)",
          borderBottom: "1px solid rgba(28,25,23,0.08)"
        }
      }
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { borderRadius: "999px", paddingInline: 18 }
      }
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: { borderRadius: "10px" }
      }
    },
    MuiChip: {
      styleOverrides: {
        root: { border: "1px solid rgba(28,25,23,0.10)" }
      }
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: "16px",
          border: "1px solid rgba(28,25,23,0.08)",
          backgroundColor: paper,
          backgroundImage: "none",
          boxShadow: "0 24px 60px rgba(28,25,23,0.18)"
        }
      }
    },
    MuiListItemButton: {
      styleOverrides: {
        root: { borderRadius: "10px" }
      }
    }
  }
});
