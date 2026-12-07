import type { Metadata } from "next";
import { AppShell } from "@/components/layout/AppShell";

export const metadata: Metadata = {
  title: "Lineografo · La linea è la prova",
  description:
    "Un'infrastruttura per il gesto umano: ogni segno nasce da una mano, con il suo tempo, i suoi errori e la sua fatica. Non un manifesto, una pratica."
};

export default function HomePage() {
  return <AppShell />;
}
