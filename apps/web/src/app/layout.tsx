import type { Metadata } from "next";
import "./globals.css";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v14-appRouter";
import { AppThemeProvider } from "@/components/providers/AppThemeProvider";
import { OnboardingProvider } from "@/components/onboarding/OnboardingProvider";

export const metadata: Metadata = {
  title: "Lineografo",
  description:
    "Un'infrastruttura per il gesto umano: ogni segno nasce da una mano, con il suo tempo, i suoi errori e la sua fatica.",
  keywords: ["lineografo", "gesto", "disegno", "canvas", "fatto a mano"],
  authors: [{ name: "Lineografo" }],
  openGraph: {
    title: "Lineografo",
    description: "La linea è la prova: disegnare tra umani, con regole chiare e verificabili."
  }
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="it">
      <body>
        <AppRouterCacheProvider options={{ key: "mui" }}>
          <AppThemeProvider>
            <OnboardingProvider>{children}</OnboardingProvider>
          </AppThemeProvider>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}
