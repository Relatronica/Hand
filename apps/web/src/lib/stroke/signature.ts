import type { SessionPayload } from "./types";

const encoder = new TextEncoder();

export async function computeDigest(payload: SessionPayload): Promise<string> {
  const json = JSON.stringify(payload);
  const data = encoder.encode(json);
  const hashBuffer = await subtleDigest("SHA-256", data);
  return bufferToBase64(hashBuffer);
}

export async function mockSignPayload(payload: SessionPayload) {
  const digest = await computeDigest(payload);
  const signatureData = encoder.encode(`${digest}|hand-demo-key`);
  const signatureBuffer = await subtleDigest("SHA-256", signatureData);
  return {
    digest,
    signature: bufferToBase64(signatureBuffer),
    algorithm: "SHA-256 demo"
  };
}

async function subtleDigest(algorithm: AlgorithmIdentifier, data: BufferSource) {
  if (typeof window === "undefined" || !window.crypto?.subtle) {
    throw new Error("Crypto API non disponibile");
  }
  return window.crypto.subtle.digest(algorithm, data);
}

function bufferToBase64(buffer: ArrayBuffer) {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  bytes.forEach((b) => (binary += String.fromCharCode(b)));
  return btoa(binary);
}

