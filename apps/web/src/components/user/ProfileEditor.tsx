"use client";

import { useState, useEffect } from "react";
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
      onClick={onClose}
    >
      <div
        className="card"
        style={{
          maxWidth: 500,
          width: "100%",
          padding: "2rem"
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ marginBottom: "2rem", textAlign: "center" }}>
          <h2 style={{ marginTop: 0, marginBottom: "0.5rem" }}>Modifica profilo</h2>
          <p style={{ opacity: 0.8, margin: 0 }}>
            Cambia il tuo nome e avatar
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: "1.5rem" }}>
            <label
              htmlFor="name-edit"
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
              id="name-edit"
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

          <div style={{ display: "flex", gap: "0.5rem" }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                flex: 1,
                padding: "0.75rem",
                borderRadius: "8px",
                border: "1px solid rgba(255,255,255,0.12)",
                background: "transparent",
                color: "#f4f1ec",
                fontSize: "1rem",
                cursor: "pointer"
              }}
            >
              Annulla
            </button>
            <button
              type="submit"
              disabled={name.trim().length < 2}
              style={{
                flex: 1,
                padding: "0.75rem",
                borderRadius: "8px",
                border: "1px solid rgba(255,255,255,0.12)",
                background:
                  name.trim().length >= 2
                    ? "rgba(244,241,236,0.12)"
                    : "rgba(255,255,255,0.02)",
                color: "#f4f1ec",
                fontSize: "1rem",
                cursor: name.trim().length >= 2 ? "pointer" : "not-allowed",
                fontWeight: 600
              }}
            >
              Salva
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

