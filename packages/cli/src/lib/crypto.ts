import { createCipheriv, createDecipheriv, randomBytes } from "crypto";

const ALGORITHM = "aes-256-gcm";
const KEY_LENGTH = 32;
const IV_LENGTH = 12;
const AUTH_TAG_LENGTH = 16;

function toBase64Url(buffer: Buffer): string {
  return buffer
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function fromBase64Url(base64: string): Buffer {
  const padded = base64.replace(/-/g, "+").replace(/_/g, "/");
  const padding = padded.length % 4 === 0 ? "" : "=".repeat(4 - (padded.length % 4));
  return Buffer.from(padded + padding, "base64");
}

export function generateKey(): string {
  return toBase64Url(randomBytes(KEY_LENGTH));
}

export function encrypt(
  plaintext: string,
  keyBase64: string
): { encryptedData: string; iv: string } {
  const key = fromBase64Url(keyBase64);
  const iv = randomBytes(IV_LENGTH);

  const cipher = createCipheriv(ALGORITHM, key, iv);
  const encrypted = Buffer.concat([
    cipher.update(plaintext, "utf8"),
    cipher.final(),
  ]);
  const authTag = cipher.getAuthTag();

  const combined = Buffer.concat([encrypted, authTag]);

  return {
    encryptedData: toBase64Url(combined),
    iv: toBase64Url(iv),
  };
}

export function decrypt(
  encryptedData: string,
  iv: string,
  keyBase64: string
): string {
  const key = fromBase64Url(keyBase64);
  const ivBuffer = fromBase64Url(iv);
  const combined = fromBase64Url(encryptedData);

  const authTag = combined.subarray(combined.length - AUTH_TAG_LENGTH);
  const data = combined.subarray(0, combined.length - AUTH_TAG_LENGTH);

  const decipher = createDecipheriv(ALGORITHM, key, ivBuffer);
  decipher.setAuthTag(authTag);

  const decrypted = Buffer.concat([
    decipher.update(data),
    decipher.final(),
  ]);

  return decrypted.toString("utf8");
}

export function createShareableUrl(id: string, key: string, baseUrl?: string): string {
  const url = baseUrl || process.env.ENVSAFE_API_URL || "https://envsafe.space";
  return `${url}/s/${id}#${key}`;
}

export function parseShareableUrl(url: string): { id: string; key: string } | null {
  try {
    const parsed = new URL(url);
    const pathParts = parsed.pathname.split("/");
    const id = pathParts[pathParts.length - 1];
    const key = parsed.hash.slice(1);
    if (!id || !key) return null;
    return { id, key };
  } catch {
    return null;
  }
}
