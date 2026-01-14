import { Ratelimit } from "@upstash/ratelimit";
import { redis } from "./redis";

export const ratelimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(10, "1 m"),
  analytics: false,
  prefix: "envsafe:ratelimit",
});

export async function checkRateLimit(ip: string): Promise<{ success: boolean; remaining: number }> {
  const { success, remaining } = await ratelimit.limit(ip);
  return { success, remaining };
}
