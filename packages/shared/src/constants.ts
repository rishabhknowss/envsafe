import type { ExpirationOption } from "./types";

export const MAX_SECRET_SIZE = 64 * 1024;

export const EXPIRATION_SECONDS: Record<ExpirationOption, number> = {
  "1h": 60 * 60,
  "24h": 24 * 60 * 60,
  "never": 365 * 24 * 60 * 60,
};

export const API_BASE_URL =
  process.env.ENVSAFE_API_URL || "https://envsafe.space";
