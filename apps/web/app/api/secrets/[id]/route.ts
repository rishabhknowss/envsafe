import { NextRequest, NextResponse } from "next/server";
import { redis } from "@/lib/redis";
import type { StoredSecret, GetSecretResponse } from "@envsafe/shared";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> {
  try {
    const { id } = await params;
    const data = await redis.get(`secret:${id}`);

    if (!data) {
      return NextResponse.json(
        { error: "Secret not found or expired" },
        { status: 404 }
      );
    }

    const secret: StoredSecret =
      typeof data === "string" ? JSON.parse(data) : data;

    if (secret.viewed) {
      return NextResponse.json(
        { error: "Secret has already been viewed" },
        { status: 410 }
      );
    }

    if (secret.maxViews && secret.viewCount >= secret.maxViews) {
      await redis.del(`secret:${id}`);
      return NextResponse.json(
        { error: "Secret view limit reached" },
        { status: 410 }
      );
    }

    secret.viewCount += 1;

    if (secret.maxViews === 1) {
      secret.viewed = true;
    }

    const ttl = secret.expiresAt - Math.floor(Date.now() / 1000);
    if (ttl > 0) {
      await redis.set(`secret:${id}`, JSON.stringify(secret), { ex: ttl });
    }

    const response: GetSecretResponse = {
      encryptedData: secret.encryptedData,
      iv: secret.iv,
      requiresPassword: !!secret.passwordHash,
      viewCount: secret.viewCount,
      maxViews: secret.maxViews,
      expiresAt: secret.expiresAt,
    };

    return NextResponse.json(response);
  } catch {
    return NextResponse.json(
      { error: "Failed to retrieve secret" },
      { status: 500 }
    );
  }
}
