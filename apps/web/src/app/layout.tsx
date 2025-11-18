import type { Metadata } from "next";
import "./globals.css";
import { OnboardingProvider } from "@/components/onboarding/OnboardingProvider";

export const metadata: Metadata = {
  title: "Hand Studio",
  description:
    "Social sperimentale dove ogni contenuto nasce da un gesto reale. Frontend MVP workflow.",
  keywords: ["handwriting", "canvas", "social", "human-crafted"],
  authors: [{ name: "Hand Lab" }],
  openGraph: {
    title: "Hand Studio",
    description: "Prototipo frontend per il social 100% umano."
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
        <OnboardingProvider>{children}</OnboardingProvider>
      </body>
    </html>
  );
}

