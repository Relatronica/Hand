"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { Logo } from "./Logo";

const navLinks = [
  { href: "/manifesto", label: "Manifesto" },
  { href: "/come-funziona", label: "Come funziona" },
  { href: "/privacy", label: "Privacy" }
];

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <AppBar position="sticky">
      <Toolbar
        sx={{
          maxWidth: 1120,
          width: "100%",
          mx: "auto",
          gap: 2,
          px: { xs: 2, md: 3 }
        }}
      >
        <Stack
          component={Link}
          href="/"
          direction="row"
          spacing={1.25}
          sx={{ textDecoration: "none", color: "inherit", flexGrow: 1, alignItems: "center" }}
        >
          <Logo size={38} />
          <Box sx={{ lineHeight: 1 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1.1 }}>
              Lineografo
            </Typography>
            <Typography variant="caption" color="text.secondary">
              La linea è la prova
            </Typography>
          </Box>
        </Stack>

        <Stack direction="row" spacing={0.5} sx={{ display: { xs: "none", sm: "flex" } }}>
          {navLinks.map((link) => (
            <Button
              key={link.href}
              component={Link}
              href={link.href}
              color="inherit"
              size="small"
              sx={
                pathname === link.href
                  ? { color: "primary.main", bgcolor: "action.selected" }
                  : undefined
              }
            >
              {link.label}
            </Button>
          ))}
        </Stack>

        <Button
          component={Link}
          href="/"
          variant="contained"
          color="primary"
          size="small"
          endIcon={<ArrowForwardIcon />}
        >
          Inizia a disegnare
        </Button>
      </Toolbar>
    </AppBar>
  );
}

export function SiteFooter() {
  return (
    <Box
      component="footer"
      sx={{
        maxWidth: 1120,
        mx: "auto",
        px: { xs: 2, md: 3 },
        py: 4,
        mt: 4,
        borderTop: "1px solid",
        borderColor: "divider",
        display: "flex",
        flexWrap: "wrap",
        gap: 2,
        justifyContent: "space-between"
      }}
    >
      <Typography variant="body2" color="text.secondary">
        Lineografo · infrastruttura per il gesto umano
      </Typography>
      <Stack direction="row" spacing={2} sx={{ flexWrap: "wrap" }}>
        {navLinks.map((link) => (
          <Typography
            key={link.href}
            component={Link}
            href={link.href}
            variant="body2"
            color="text.secondary"
            sx={{ textDecoration: "none", "&:hover": { color: "text.primary" } }}
          >
            {link.label}
          </Typography>
        ))}
        <Typography
          component={Link}
          href="/"
          variant="body2"
          color="text.secondary"
          sx={{ textDecoration: "none", "&:hover": { color: "text.primary" } }}
        >
          Home
        </Typography>
      </Stack>
    </Box>
  );
}
