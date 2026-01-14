import { writeFileSync } from "fs";
import { resolve } from "path";
import pc from "picocolors";
import { decrypt, parseShareableUrl } from "../lib/crypto";
import type { GetSecretResponse } from "@envsafe/shared";
import { API_BASE_URL } from "@envsafe/shared";

interface PullOptions {
  output?: string;
}

export async function pull(url: string, options: PullOptions): Promise<void> {
  const parsed = parseShareableUrl(url);

  if (!parsed) {
    console.error(pc.red("Error: Invalid envsafe URL"));
    console.error(pc.dim("Expected format: https://envsafe.space/s/{id}#{key}"));
    process.exit(1);
  }

  const { id, key } = parsed;

  console.log(pc.dim("Fetching secret..."));

  try {
    const apiUrl = new URL(url).origin;
    const response = await fetch(`${apiUrl || API_BASE_URL}/api/secrets/${id}`);

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.error || "Failed to fetch secret");
    }

    const data: GetSecretResponse = await response.json();

    console.log(pc.dim("Decrypting..."));
    const content = decrypt(data.encryptedData, data.iv, key);

    if (options.output) {
      const outputPath = resolve(options.output);
      writeFileSync(outputPath, content);
      console.log();
      console.log(pc.green(`Secret saved to ${outputPath}`));
    } else {
      console.log();
      console.log(pc.green("Decrypted content:"));
      console.log(pc.dim("─".repeat(40)));
      console.log(content);
      console.log(pc.dim("─".repeat(40)));
    }

    console.log();
    console.log(pc.dim(`View ${data.viewCount}${data.maxViews ? ` of ${data.maxViews}` : ""}`));
  } catch (error) {
    console.error(pc.red(`Error: ${error instanceof Error ? error.message : "Unknown error"}`));
    process.exit(1);
  }
}
