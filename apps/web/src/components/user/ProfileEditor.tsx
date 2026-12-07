"use client";

import { useState, useEffect } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import ButtonBase from "@mui/material/ButtonBase";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { availableAvatars } from "@/lib/user/avatars";
import { getUserProfile, saveUserProfile, type UserProfile } from "@/lib/user/profile";

interface ProfileEditorProps {
  onClose: () => void;
  onSave: (profile: UserProfile) => void;
}

export function ProfileEditor({ onClose, onSave }: ProfileEditorProps) {
  const [name, setName] = useState("");
  const [selectedAvatar, setSelectedAvatar] = useState(availableAvatars[0]);

  useEffect(() => {
    // Carica il profilo corrente
    const profile = getUserProfile();
    setName(profile.name || "");
    setSelectedAvatar(profile.avatar || availableAvatars[0]);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) return;

    const profile: UserProfile = {
      name: name.trim(),
      avatar: selectedAvatar
    };

    saveUserProfile(profile);
    onSave(profile);
    onClose();
  };

  return (
    <Dialog open onClose={onClose} maxWidth="xs" fullWidth>
      <DialogContent sx={{ p: 3 }}>
        <Box sx={{ mb: 3, textAlign: "center" }}>
          <Typography variant="h6" gutterBottom>
            Modifica profilo
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Cambia il tuo nome e avatar
          </Typography>
        </Box>

        <Box component="form" onSubmit={handleSubmit}>
          <TextField
            id="name-edit"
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

          <Stack direction="row" spacing={1}>
            <Button fullWidth variant="text" color="inherit" onClick={onClose}>
              Annulla
            </Button>
            <Button
              fullWidth
              type="submit"
              variant="contained"
              color="inherit"
              disabled={name.trim().length < 2}
            >
              Salva
            </Button>
          </Stack>
        </Box>
      </DialogContent>
    </Dialog>
  );
}
