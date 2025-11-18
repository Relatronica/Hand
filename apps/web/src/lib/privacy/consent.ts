"use client";

const STORAGE_KEY = "hand_privacy_preferences";

export type ConsentToggleKey = "biometricProcessing" | "mlResearch";

export interface ConsentToggle {
  granted: boolean;
  grantedAt: string | null;
  revokedAt: string | null;
}

export interface ConsentPreferences {
  biometricProcessing: ConsentToggle;
  mlResearch: ConsentToggle;
}

const defaultPreferences: ConsentPreferences = {
  biometricProcessing: {
    granted: false,
    grantedAt: null,
    revokedAt: null
  },
  mlResearch: {
    granted: false,
    grantedAt: null,
    revokedAt: null
  }
};

function safeParsePreferences(raw: string | null): ConsentPreferences {
  if (!raw) return defaultPreferences;
  try {
    const parsed = JSON.parse(raw) as ConsentPreferences;
    return {
      biometricProcessing: {
        ...defaultPreferences.biometricProcessing,
        ...(parsed.biometricProcessing ?? {})
      },
      mlResearch: {
        ...defaultPreferences.mlResearch,
        ...(parsed.mlResearch ?? {})
      }
    };
  } catch {
    return defaultPreferences;
  }
}

export function getConsentPreferences(): ConsentPreferences {
  if (typeof window === "undefined") return defaultPreferences;
  const stored = localStorage.getItem(STORAGE_KEY);
  return safeParsePreferences(stored);
}

export function saveConsentPreferences(preferences: ConsentPreferences) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
  window.dispatchEvent(new Event("privacyPreferencesUpdated"));
}

export function updateConsentToggle(key: ConsentToggleKey, granted: boolean): ConsentPreferences {
  const current = getConsentPreferences();
  const timestamp = new Date().toISOString();
  const updated: ConsentPreferences = {
    ...current,
    [key]: {
      granted,
      grantedAt: granted ? timestamp : current[key].grantedAt,
      revokedAt: granted ? null : timestamp
    }
  };
  saveConsentPreferences(updated);
  return updated;
}

export function hasBiometricConsent(): boolean {
  return getConsentPreferences().biometricProcessing.granted;
}


