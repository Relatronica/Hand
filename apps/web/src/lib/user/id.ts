"use client";

const STORAGE_KEY = "hand_client_id";

export function getClientId() {
  if (typeof window === "undefined") {
    // fallback per SSR
    return "server";
  }
  try {
    const existing = localStorage.getItem(STORAGE_KEY);
    if (existing) {
      return existing;
    }
    const generated = crypto.randomUUID();
    localStorage.setItem(STORAGE_KEY, generated);
    return generated;
  } catch {
    return "client-fallback";
  }
}

