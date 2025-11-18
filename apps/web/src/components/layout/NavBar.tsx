"use client";

import { useState, useEffect } from "react";
import { getUserProfile, type UserProfile } from "@/lib/user/profile";
import { ProfileEditor } from "@/components/user/ProfileEditor";
import { PrivacyCenterModal } from "@/components/privacy/PrivacyCenterModal";

export function NavBar() {
  const [profile, setProfile] = useState<UserProfile>({ name: "", avatar: "👤" });
  const [showEditor, setShowEditor] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);

  useEffect(() => {
    // Carica il profilo all'avvio
    const loadProfile = () => {
      const userProfile = getUserProfile();
      setProfile(userProfile);
    };
    
    loadProfile();
    
    // Ascolta gli aggiornamenti del profilo
    const handleProfileUpdate = () => {
      loadProfile();
    };
    
    window.addEventListener("profileUpdated", handleProfileUpdate);
    
    return () => {
      window.removeEventListener("profileUpdated", handleProfileUpdate);
    };
  }, []);

  const handleProfileClick = () => {
    setShowEditor(true);
  };

  const handleProfileSave = (newProfile: UserProfile) => {
    setProfile(newProfile);
    // Forza un re-render dell'app se necessario
    window.dispatchEvent(new Event("profileUpdated"));
  };

  return (
    <>
      <header
        style={{
          flexShrink: 0,
          zIndex: 10,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "0.75rem 1.25rem",
          marginBottom: "1rem",
          borderRadius: 16,
          border: "1px solid rgba(255,255,255,0.08)",
          background: "rgba(5,5,8,0.65)",
          backdropFilter: "blur(12px)"
        }}
      >
        <div>
          <p className="status" style={{ margin: 0 }}>
            Hand Social Lab
          </p>
          <p style={{ margin: 0, fontWeight: 600 }}>Speculative anti-AI social</p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <button
            type="button"
            onClick={() => setShowPrivacy(true)}
            style={{
              padding: "0.35rem 0.85rem",
              borderRadius: "999px",
              border: "1px solid rgba(255,255,255,0.2)",
              background: "transparent",
              color: "#f4f1ec",
              fontSize: "0.8rem",
              cursor: "pointer"
            }}
          >
            Privacy
          </button>
          <button
            type="button"
            onClick={handleProfileClick}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.6rem",
              padding: "0.5rem 0.75rem",
              borderRadius: "12px",
              border: "1px solid rgba(255,255,255,0.08)",
              background: "rgba(255,255,255,0.04)",
              cursor: "pointer",
              transition: "all 0.2s"
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "rgba(255,255,255,0.06)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "rgba(255,255,255,0.04)";
            }}
          >
            <span style={{ fontSize: "1.3rem" }}>{profile.avatar || "👤"}</span>
            <div style={{ textAlign: "left" }}>
              <p className="status" style={{ margin: 0, fontSize: "0.65rem", lineHeight: 1.2 }}>
                {profile.name || "Anonimo"}
              </p>
              <p style={{ margin: 0, fontSize: "0.7rem", opacity: 0.6, lineHeight: 1.2 }}>
                Clicca per modificare
              </p>
            </div>
          </button>
        </div>
      </header>
      {showEditor && (
        <ProfileEditor
          onClose={() => setShowEditor(false)}
          onSave={handleProfileSave}
        />
      )}
      {showPrivacy && <PrivacyCenterModal onClose={() => setShowPrivacy(false)} />}
    </>
  );
}

