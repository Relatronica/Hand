"use client";

import { getUserProfile } from "@/lib/user/profile";
import { getConsentPreferences } from "./consent";
import { loadLocalSession } from "@/lib/stroke/persistence";

interface PrivacyExportBundle {
  generatedAt: string;
  profile: ReturnType<typeof getUserProfile>;
  consents: ReturnType<typeof getConsentPreferences>;
  strokeSnapshot: {
    count: number;
    sample: unknown[];
  };
  metadata: Record<string, unknown>;
}

export function buildPrivacyExportBundle(): PrivacyExportBundle {
  const generatedAt = new Date().toISOString();
  const profile = getUserProfile();
  const consents = getConsentPreferences();
  const strokes = loadLocalSession();

  return {
    generatedAt,
    profile,
    consents,
    strokeSnapshot: {
      count: strokes.length,
      sample: strokes.slice(0, 50)
    },
    metadata: {
      environment: typeof window !== "undefined" ? window.navigator.userAgent : "server",
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      notes: "Bundle locale di esempio per esportazione dati personali."
    }
  };
}

export function downloadPrivacyExport() {
  if (typeof window === "undefined") return;
  const bundle = buildPrivacyExportBundle();
  const blob = new Blob([JSON.stringify(bundle, null, 2)], {
    type: "application/json"
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `hand-privacy-export-${bundle.generatedAt}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}


