import { NextRequest, NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { redis } from "@/lib/redis";
import { checkRateLimit } from "@/lib/ratelimit";
import type { ExpirationOption, CreateSecretRequest } from "@envsafe/shared";
import { EXPIRATION_SECONDS, MAX_SECRET_SIZE } from "@envsafe/shared";

const DEFAULT_EXPIRATION: ExpirationOption = "24h";

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  const realIp = request.headers.get("x-real-ip");
  return forwarded?.split(",")[0]?.trim() || realIp || "unknown";
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const ip = getClientIp(request);
    const { success, remaining } = await checkRateLimit(ip);

    if (!success) {
      return NextResponse.json(
        { error: "Too many requests. Please try again later." },
        {
          status: 429,
          headers: { "X-RateLimit-Remaining": remaining.toString() },
        }
      );
    }

    const body = (await request.json()) as CreateSecretRequest;
    const { encryptedData, iv, expiresIn, maxViews, passwordHash } = body;

    if (!encryptedData || !iv) {
      return NextResponse.json(
        { error: "Missing encrypted data or IV" },
        { status: 400 }
      );
    }

    if (encryptedData.length > MAX_SECRET_SIZE) {
      return NextResponse.json(
        { error: "Secret too large (max 64KB)" },
        { status: 413 }
      );
    }

    const expiration = expiresIn && expiresIn in EXPIRATION_SECONDS ? expiresIn : DEFAULT_EXPIRATION;
    const ttl = EXPIRATION_SECONDS[expiration];
    const id = nanoid(12);
    const now = Math.floor(Date.now() / 1000);
    const expiresAt = now + ttl;

    const secret = {
      encryptedData,
      iv,
      createdAt: now,
      expiresAt,
      viewCount: 0,
      maxViews: maxViews ?? null,
      passwordHash: passwordHash ?? null,
      viewed: false,
    };

    await redis.set(`secret:${id}`, JSON.stringify(secret), { ex: ttl });

    return NextResponse.json(
      { id, expiresAt },
      { headers: { "X-RateLimit-Remaining": remaining.toString() } }
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to create secret" },
      { status: 500 }
    );
  }
}
