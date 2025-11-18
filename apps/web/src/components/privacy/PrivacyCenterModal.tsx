"use client";

import { PrivacyCenterDashboard } from "./PrivacyCenterDashboard";

interface PrivacyCenterModalProps {
  onClose: () => void;
}

export function PrivacyCenterModal({ onClose }: PrivacyCenterModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 4000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "2rem",
        background: "rgba(2,2,6,0.92)",
        backdropFilter: "blur(14px)"
      }}
    >
      <div
        style={{
          width: "min(960px, 100%)",
          maxHeight: "90vh",
          overflowY: "auto",
          borderRadius: "24px",
          border: "1px solid rgba(255,255,255,0.08)",
          background: "rgba(8,8,12,0.95)",
          boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
          position: "relative"
        }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Chiudi Privacy Center"
          style={{
            position: "absolute",
            top: "1rem",
            right: "1rem",
            width: "40px",
            height: "40px",
            borderRadius: "50%",
            border: "1px solid rgba(255,255,255,0.1)",
            background: "rgba(255,255,255,0.05)",
            color: "#fefdfb",
            cursor: "pointer",
            fontSize: "1.25rem"
          }}
        >
          ×
        </button>
        <PrivacyCenterDashboard />
      </div>
    </div>
  );
}


