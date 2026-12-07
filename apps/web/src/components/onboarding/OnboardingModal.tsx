"use client";

import { useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import ButtonBase from "@mui/material/ButtonBase";
import Checkbox from "@mui/material/Checkbox";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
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
      setConsentError("Devi acconsentire al trattamento biometrico per utilizzare Lineografo.");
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
    <Dialog open maxWidth="xs" fullWidth>
      <DialogContent sx={{ p: 3 }}>
        <Box sx={{ mb: 3, textAlign: "center" }}>
          <Typography variant="overline" color="text.secondary" sx={{ display: "block" }}>
            Lineografo
          </Typography>
          <Typography variant="h6" gutterBottom>
            Benvenuto
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Scegli un nome e un avatar per iniziare
          </Typography>
        </Box>

        <Box component="form" onSubmit={handleSubmit}>
          <TextField
            id="name"
            label="Nome"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Il tuo nome"
            autoFocus
            fullWidth
            required
            slotProps={{ htmlInput: { minLength: 2, maxLength: 20 } }}
            sx={{ mb: 3 }}
          />

          <Box sx={{ mb: 3 }}>
            <Typography variant="body2" sx={{ mb: 1.5 }}>
              Avatar
            </Typography>
            <Box sx={{ display: "grid", gridTemplateColumns: "repeat(8, 1fr)", gap: 0.75 }}>
              {availableAvatars.map((avatar) => {
                const selected = selectedAvatar === avatar;
                return (
                  <ButtonBase
                    key={avatar}
                    onClick={() => setSelectedAvatar(avatar)}
                    sx={{
                      aspectRatio: "1",
                      borderRadius: 2,
                      fontSize: "1.5rem",
                      border: "2px solid",
                      borderColor: selected ? "text.primary" : "divider",
                      bgcolor: selected ? "action.selected" : "action.hover",
                      transition: "all .2s"
                    }}
                  >
                    {avatar}
                  </ButtonBase>
                );
              })}
            </Box>
          </Box>

          <Box
            sx={{
              p: 2,
              mb: 2,
              borderRadius: 2,
              border: "1px solid",
              borderColor: "divider",
              bgcolor: "action.hover"
            }}
          >
            <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
              Consenso e privacy
            </Typography>
            <Box sx={{ display: "flex", gap: 1, alignItems: "flex-start", mb: 1.5 }}>
              <Checkbox
                size="small"
                required
                checked={consents.biometricProcessing.granted}
                onChange={(e) => handleBiometricConsent(e.target.checked)}
                sx={{ mt: -0.5, ml: -0.5 }}
              />
              <Typography variant="body2" color="text.secondary">
                Acconsento al trattamento dei miei dati biometrici (tratto, pressione, watermark) per
                garantire autenticità e sicurezza all&apos;interno di Lineografo, come descritto nella
                Privacy Policy.
              </Typography>
            </Box>
            <Box sx={{ display: "flex", gap: 1, alignItems: "flex-start" }}>
              <Checkbox
                size="small"
                checked={mlOptIn}
                onChange={(e) => handleMlConsent(e.target.checked)}
                sx={{ mt: -0.5, ml: -0.5 }}
              />
              <Typography variant="body2" color="text.secondary">
                Accetto che i miei dati possano essere usati in forma pseudonimizzata per la ricerca
                sui gesti (opzionale, puoi cambiarlo in qualsiasi momento).
              </Typography>
            </Box>
            {consentError && (
              <Typography variant="body2" color="error" sx={{ mt: 1.5 }}>
                {consentError}
              </Typography>
            )}
          </Box>

          <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 2 }}>
            Puoi gestire i consensi e scaricare i tuoi dati dal Privacy Center in qualunque momento.
          </Typography>

          <Stack>
            <Button fullWidth type="submit" variant="contained" color="inherit" disabled={!canSubmit}>
              Inizia
            </Button>
          </Stack>
        </Box>
      </DialogContent>
    </Dialog>
  );
}
