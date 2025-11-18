"use client";

import { useState } from "react";
import { availableAvatars } from "@/lib/user/avatars";
import { saveUserProfile, type UserProfile } from "@/lib/user/profile";
import {
  getConsentPreferences,
  saveConsentPreferences,
  updateConsentToggle
} from "@/lib/privacy/consent";

interface OnboardingModalProps {
  onComplete: (profile: UserProfile) => void;
}

export function OnboardingModal({ onComplete }: OnboardingModalProps) {
  const [name, setName] = useState("");
  const [selectedAvatar, setSelectedAvatar] = useState(availableAvatars[0]);
  const [consents, setConsents] = useState(() => getConsentPreferences());
  const [mlOptIn, setMlOptIn] = useState(consents.mlResearch.granted);
  const [consentError, setConsentError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) return;
    if (!consents.biometricProcessing.granted) {
      setConsentError("Devi acconsentire al trattamento biometrico per utilizzare Hand.");
      return;
    }
    
    const profile: UserProfile = {
      name: name.trim(),
      avatar: selectedAvatar
    };
    
    saveUserProfile(profile);
    saveConsentPreferences(consents);
    // Notifica altri componenti dell'aggiornamento
    window.dispatchEvent(new Event("profileUpdated"));
    onComplete(profile);
  };

  const handleBiometricConsent = (checked: boolean) => {
    setConsentError(null);
    const updated = updateConsentToggle("biometricProcessing", checked);
    setConsents(updated);
  };

  const handleMlConsent = (checked: boolean) => {
    setMlOptIn(checked);
    const updated = updateConsentToggle("mlResearch", checked);
    setConsents(updated);
  };

  const canSubmit = name.trim().length >= 2 && consents.biometricProcessing.granted;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.95)",
        backdropFilter: "blur(12px)",
        zIndex: 3000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "2rem"
      }}
    >
      <div
        className="card"
        style={{
          maxWidth: 500,
          width: "100%",
          padding: "2rem"
        }}
      >
        <div style={{ marginBottom: "2rem", textAlign: "center" }}>
          <h2 style={{ marginTop: 0, marginBottom: "0.5rem" }}>Benvenuto in Hand</h2>
          <p style={{ opacity: 0.8, margin: 0 }}>
            Scegli un nome e un avatar per iniziare
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: "1.5rem" }}>
            <label
              htmlFor="name"
              style={{
                display: "block",
                marginBottom: "0.5rem",
                fontSize: "0.9rem",
                opacity: 0.9
              }}
            >
              Nome
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Il tuo nome"
              autoFocus
              minLength={2}
              maxLength={20}
              required
              style={{
                width: "100%",
                padding: "0.75rem",
                borderRadius: "8px",
                border: "1px solid rgba(255,255,255,0.12)",
                background: "rgba(255,255,255,0.05)",
                color: "#f4f1ec",
                fontSize: "1rem"
              }}
            />
          </div>

          <div style={{ marginBottom: "2rem" }}>
            <label
              style={{
                display: "block",
                marginBottom: "0.75rem",
                fontSize: "0.9rem",
                opacity: 0.9
              }}
            >
              Avatar
            </label>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(8, 1fr)",
                gap: "0.5rem"
              }}
            >
              {availableAvatars.map((avatar) => (
                <button
                  key={avatar}
                  type="button"
                  onClick={() => setSelectedAvatar(avatar)}
                  style={{
                    width: "100%",
                    aspectRatio: "1",
                    borderRadius: "12px",
                    border:
                      selectedAvatar === avatar
                        ? "2px solid rgba(244,241,236,0.9)"
                        : "2px solid rgba(255,255,255,0.08)",
                    background:
                      selectedAvatar === avatar
                        ? "rgba(244,241,236,0.12)"
                        : "rgba(255,255,255,0.03)",
                    fontSize: "1.5rem",
                    cursor: "pointer",
                    transition: "all 0.2s",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center"
                  }}
                >
                  {avatar}
                </button>
              ))}
            </div>
          </div>

          <div
            style={{
              padding: "1.25rem",
              borderRadius: "12px",
              border: "1px solid rgba(255,255,255,0.12)",
              marginBottom: "1.5rem",
              background: "rgba(255,255,255,0.02)"
            }}
          >
            <p style={{ marginTop: 0, fontWeight: 600 }}>Consenso e Privacy</p>
            <label
              style={{
                display: "flex",
                gap: "0.75rem",
                alignItems: "flex-start",
                marginBottom: "1rem",
                cursor: "pointer"
              }}
            >
              <input
                type="checkbox"
                required
                checked={consents.biometricProcessing.granted}
                onChange={(e) => handleBiometricConsent(e.target.checked)}
                style={{ marginTop: "0.3rem" }}
              />
              <span style={{ fontSize: "0.9rem", lineHeight: 1.4 }}>
                Acconsento al trattamento dei miei dati biometrici (stroke, pressione, watermark) per
                garantire autenticità e sicurezza all’interno di Hand, come descritto nella Privacy
                Policy.
              </span>
            </label>
            <label
              style={{
                display: "flex",
                gap: "0.75rem",
                alignItems: "flex-start",
                cursor: "pointer"
              }}
            >
              <input
                type="checkbox"
                checked={mlOptIn}
                onChange={(e) => handleMlConsent(e.target.checked)}
                style={{ marginTop: "0.3rem" }}
              />
              <span style={{ fontSize: "0.9rem", lineHeight: 1.4 }}>
                Accetto che i miei dati possano essere usati in forma pseudonimizzata per allenare i
                classificatori anti-AI (opzionale, puoi cambiarlo in qualsiasi momento).
              </span>
            </label>
            {consentError && (
              <p style={{ color: "#f87171", marginTop: "1rem", fontSize: "0.85rem" }}>{consentError}</p>
            )}
          </div>

          <p style={{ fontSize: "0.8rem", opacity: 0.7, marginBottom: "1.5rem" }}>
            Puoi gestire i consensi e scaricare i tuoi dati dal Privacy Center in qualunque momento.
          </p>

          <button
            type="submit"
            disabled={!canSubmit}
            style={{
              width: "100%",
              padding: "0.75rem",
              borderRadius: "8px",
              border: "1px solid rgba(255,255,255,0.12)",
              background: canSubmit ? "rgba(244,241,236,0.12)" : "rgba(255,255,255,0.02)",
              color: "#f4f1ec",
              fontSize: "1rem",
              cursor: canSubmit ? "pointer" : "not-allowed",
              fontWeight: 600
            }}
          >
            Inizia
          </button>
        </form>
      </div>
    </div>
  );
}

