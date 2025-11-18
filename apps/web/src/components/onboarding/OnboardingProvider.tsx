"use client";

import { useEffect, useState } from "react";
import { OnboardingModal } from "./OnboardingModal";
import { hasCompletedOnboarding, type UserProfile } from "@/lib/user/profile";
import { hasBiometricConsent } from "@/lib/privacy/consent";

export function OnboardingProvider({ children }: { children: React.ReactNode }) {
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Controlla se l'utente ha completato l'onboarding
    const completed = hasCompletedOnboarding() && hasBiometricConsent();
    setShowOnboarding(!completed);
    setIsLoading(false);
  }, []);

  const handleComplete = (profile: UserProfile) => {
    setShowOnboarding(false);
  };

  if (isLoading) {
    return null; // O un loading spinner
  }

  return (
    <>
      {showOnboarding && <OnboardingModal onComplete={handleComplete} />}
      {children}
    </>
  );
}

