"use client";

const STORAGE_KEY = "hand_user_profile";

export interface UserProfile {
  name: string;
  avatar: string;
}

const defaultProfile: UserProfile = {
  name: "",
  avatar: "👤"
};

export function getUserProfile(): UserProfile {
  if (typeof window === "undefined") return defaultProfile;
  
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error("Error loading user profile:", error);
  }
  
  return defaultProfile;
}

export function saveUserProfile(profile: UserProfile): void {
  if (typeof window === "undefined") return;
  
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch (error) {
    console.error("Error saving user profile:", error);
  }
}

export function hasCompletedOnboarding(): boolean {
  const profile = getUserProfile();
  return profile.name.length > 0 && profile.avatar.length > 0;
}

