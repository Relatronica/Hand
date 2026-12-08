"use client";

import { useState, useEffect } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { DEFAULT_AVATAR_ID } from "@/lib/user/avatars";
import { getUserProfile, saveUserProfile, type UserProfile } from "@/lib/user/profile";
import { AvatarPicker, type AvatarSelection } from "@/components/user/AvatarPicker";

interface ProfileEditorProps {
  onClose: () => void;
  onSave: (profile: UserProfile) => void;
}

export function ProfileEditor({ onClose, onSave }: ProfileEditorProps) {
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState<AvatarSelection>({ avatar: DEFAULT_AVATAR_ID });

  useEffect(() => {
    // Carica il profilo corrente
    const profile = getUserProfile();
    setName(profile.name || "");
    setAvatar({
      avatar: profile.avatar || DEFAULT_AVATAR_ID,
      avatarStrokes: profile.avatarStrokes
    });
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) return;

    const profile: UserProfile = {
      name: name.trim(),
      avatar: avatar.avatar,
      avatarStrokes: avatar.avatarStrokes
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
            <AvatarPicker value={avatar} onChange={setAvatar} />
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
