export type ExpirationOption = "1h" | "24h" | "never";

export interface StoredSecret {
  encryptedData: string;
  iv: string;
  createdAt: number;
  expiresAt: number;
  viewCount: number;
  maxViews: number | null;
  passwordHash: string | null;
  viewed: boolean;
}

export interface CreateSecretRequest {
  encryptedData: string;
  iv: string;
  expiresIn?: ExpirationOption;
  maxViews?: number | null;
  passwordHash?: string | null;
}

export interface CreateSecretResponse {
  id: string;
  expiresAt: number;
}

export interface GetSecretResponse {
  encryptedData: string;
  iv: string;
  requiresPassword: boolean;
  viewCount: number;
  maxViews: number | null;
  expiresAt: number;
}

export interface ErrorResponse {
  error: string;
}

export interface EncryptedPayload {
  encryptedData: string;
  iv: string;
}
