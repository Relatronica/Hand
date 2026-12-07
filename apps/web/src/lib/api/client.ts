import { API_BASE_URL } from "./base";

export async function sendSession(payload: {
  payload: unknown;
  digest: string;
  signature: string;
}) {
  const res = await fetch(`${API_BASE_URL}/api/strokes/commit`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    const errorMessage = error?.details?.fieldErrors
      ? JSON.stringify(error.details.fieldErrors, null, 2)
      : error?.error ?? "Upload fallito";
    console.error("Backend error:", error);
    throw new Error(errorMessage);
  }

  return res.json();
}

