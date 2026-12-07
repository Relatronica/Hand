"use client";

import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import IconButton from "@mui/material/IconButton";
import CloseIcon from "@mui/icons-material/Close";
import { PrivacyCenterDashboard } from "./PrivacyCenterDashboard";

interface PrivacyCenterModalProps {
  onClose: () => void;
}

export function PrivacyCenterModal({ onClose }: PrivacyCenterModalProps) {
  return (
    <Dialog open onClose={onClose} maxWidth="md" fullWidth scroll="paper">
      <DialogTitle
        sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", pr: 1.5 }}
      >
        Privacy Center
        <IconButton onClick={onClose} aria-label="Chiudi Privacy Center">
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers sx={{ pt: 3 }}>
        <PrivacyCenterDashboard />
      </DialogContent>
    </Dialog>
  );
}
