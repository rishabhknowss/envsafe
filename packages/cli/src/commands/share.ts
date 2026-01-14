import { readFileSync, existsSync } from "fs";
import { resolve } from "path";
import pc from "picocolors";
import { generateKey, encrypt, createShareableUrl } from "../lib/crypto";
import type { ExpirationOption, CreateSecretResponse } from "@envsafe/shared";
import { API_BASE_URL, MAX_SECRET_SIZE } from "@envsafe/shared";

interface ShareOptions {
  expires?: string;
  viewonce?: boolean;
  views?: string;
}

export async function share(file: string | undefined, options: ShareOptions): Promise<void> {
  const filePath = resolve(file || ".env");

  if (!existsSync(filePath)) {
    console.error(pc.red(`Error: File not found: ${filePath}`));
    process.exit(1);
  }

  const content = readFileSync(filePath, "utf-8");

  if (content.length > MAX_SECRET_SIZE) {
    console.error(pc.red(`Error: File too large (max 64KB)`));
    process.exit(1);
  }

  if (!content.trim()) {
    console.error(pc.red(`Error: File is empty`));
    process.exit(1);
  }

  console.log(pc.dim(`Reading ${filePath}...`));

  const expiresIn = validateExpiration(options.expires);
  const maxViews = options.viewonce ? 1 : parseViews(options.views);

  console.log(pc.dim("Encrypting..."));
  const key = generateKey();
  const { encryptedData, iv } = encrypt(content, key);

  console.log(pc.dim("Uploading..."));

  try {
    const response = await fetch(`${API_BASE_URL}/api/secrets`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        encryptedData,
        iv,
        expiresIn,
        maxViews,
        passwordHash: null,
      }),
    });

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.error || "Failed to create secret");
    }

    const data: CreateSecretResponse = await response.json();
    const url = createShareableUrl(data.id, key, API_BASE_URL);

    console.log();
    console.log(pc.green("Secret created successfully!"));
    console.log();
    console.log(pc.bold("Share URL:"));
    console.log(pc.cyan(url));
    console.log();
    console.log(pc.dim(`Expires: ${formatExpiration(expiresIn)}`));
    if (maxViews) {
      console.log(pc.dim(`Max views: ${maxViews}`));
    }
    if (options.viewonce) {
      console.log(pc.yellow("This link can only be viewed once"));
    }
  } catch (error) {
    console.error(pc.red(`Error: ${error instanceof Error ? error.message : "Unknown error"}`));
    process.exit(1);
  }
}

function validateExpiration(value?: string): ExpirationOption {
  const valid: ExpirationOption[] = ["1h", "24h", "never"];
  if (!value) return "24h";
  if (valid.includes(value as ExpirationOption)) return value as ExpirationOption;
  console.error(pc.yellow(`Invalid expiration "${value}", using 24h`));
  return "24h";
}

function parseViews(value?: string): number | null {
  if (!value) return null;
  const num = parseInt(value, 10);
  if (isNaN(num) || num < 1) {
    console.error(pc.yellow(`Invalid views "${value}", using unlimited`));
    return null;
  }
  return num;
}

function formatExpiration(exp: ExpirationOption): string {
  const map: Record<ExpirationOption, string> = {
    "1h": "1 hour",
    "24h": "24 hours",
    "never": "never",
  };
  return map[exp];
}
