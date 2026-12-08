"use client";

import type { StrokePayload } from "@/lib/stroke/types";
import {
  CUSTOM_AVATAR_ID,
  DEFAULT_AVATAR_ID,
  isAvatarPresetId
} from "@/lib/user/avatars";

const STORAGE_KEY = "hand_user_profile";

export interface UserProfile {
  name: string;
  /** Id del preset avatar, oppure "custom" se disegnato a mano. */
  avatar: string;
  /** Tratti disegnati a mano: presenti solo quando avatar === "custom". */
  avatarStrokes?: StrokePayload[];
}

const defaultProfile: UserProfile = {
  name: "",
  avatar: DEFAULT_AVATAR_ID
};

/** Riporta un profilo salvato a un avatar valido (migrando le vecchie emoji). */
function normalizeProfile(raw: UserProfile): UserProfile {
  const name = typeof raw.name === "string" ? raw.name : "";
  if (raw.avatar === CUSTOM_AVATAR_ID && raw.avatarStrokes?.length) {
    return { name, avatar: CUSTOM_AVATAR_ID, avatarStrokes: raw.avatarStrokes };
  }
  if (isAvatarPresetId(raw.avatar)) {
    return { name, avatar: raw.avatar };
  }
  return { name, avatar: DEFAULT_AVATAR_ID };
}

export function getUserProfile(): UserProfile {
  if (typeof window === "undefined") return defaultProfile;

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return normalizeProfile(JSON.parse(stored) as UserProfile);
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
