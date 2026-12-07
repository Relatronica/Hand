"use client";

import { useState, type ReactNode } from "react";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import { SideNav, type ShellView } from "./SideNav";
import { ComposeBox } from "@/components/social/ComposeBox";
import { FeedPreview } from "@/components/social/FeedPreview";
import { CanvasOverlay } from "@/components/social/CanvasOverlay";
import { ReflectionPrompt } from "@/components/social/ReflectionPrompt";
import { WeeklyTheme } from "@/components/social/WeeklyTheme";
import { TrustCard } from "@/components/social/TrustCard";
import { StanzeView } from "@/components/social/views/StanzeView";
import { TaccuinoView } from "@/components/social/views/TaccuinoView";
import { RiflessioniView } from "@/components/social/views/RiflessioniView";
import { ManifestoView } from "@/components/social/views/ManifestoView";
import { ComeFunzionaView } from "@/components/social/views/ComeFunzionaView";
import { PrivacyView } from "@/components/social/views/PrivacyView";

type AppShellProps = {
  header?: ReactNode;
  /** Stanza attiva: quando presente, il contenuto è il feed di quella stanza. */
  room?: { name?: string } | null;
};

export function AppShell({ header, room }: AppShellProps) {
  const [view, setView] = useState<ShellView>("home");
  const [canvasOpen, setCanvasOpen] = useState(false);
  const [canvasOrigin, setCanvasOrigin] = useState<"feed" | "reflection">("feed");

  const openCanvas = () => {
    setCanvasOrigin("feed");
    setCanvasOpen(true);
  };

  const openReflection = () => {
    setCanvasOrigin("reflection");
    setCanvasOpen(true);
  };

  return (
    <Box sx={{ width: "100%", px: { xs: 2, md: 3 }, py: 2, pb: 6 }}>
      {header}

      <Box
        sx={{
          display: "grid",
          gap: { xs: 3, md: 3.5 },
          gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "200px minmax(0, 756px) 300px" },
          justifyContent: { md: "space-between" },
          alignItems: "start",
          mt: header ? 1.5 : 0
        }}
      >
        <SideNav active={view} onNavigate={setView} onCompose={openCanvas} />

        <Box sx={{ minWidth: 0 }}>
          {view === "home" && (
            <Stack spacing={2.5}>
              <Box sx={{ position: "sticky", top: 16, zIndex: 2 }}>
                <ComposeBox onCompose={openCanvas} roomName={room?.name} />
              </Box>
              <FeedPreview roomName={room?.name} />
            </Stack>
          )}
          {view === "stanze" && <StanzeView />}
          {view === "taccuino" && <TaccuinoView onCompose={openCanvas} />}
          {view === "riflessioni" && <RiflessioniView onCompose={openReflection} />}
          {view === "manifesto" && <ManifestoView />}
          {view === "come-funziona" && <ComeFunzionaView onCompose={openCanvas} />}
          {view === "privacy" && <PrivacyView />}
        </Box>

        <Box
          sx={{
            display: { xs: "none", md: "flex" },
            flexDirection: "column",
            gap: 2.5,
            position: { md: "sticky" },
            top: 20,
            alignSelf: "start"
          }}
        >
          <ReflectionPrompt onCompose={openReflection} />
          <WeeklyTheme />
          <TrustCard onOpenManifesto={() => setView("manifesto")} />
        </Box>
      </Box>

      <CanvasOverlay
        open={canvasOpen}
        onClose={() => setCanvasOpen(false)}
        origin={canvasOrigin}
        roomName={room?.name}
      />
    </Box>
  );
}
