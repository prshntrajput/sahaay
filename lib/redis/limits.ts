import { Ratelimit } from "@upstash/ratelimit";
import { redis } from "./client";

export const rateLimits = {
  auth: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(5, "1 m"),
    prefix: "rl:auth",
  }),
  otp: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(3, "1 h"),
    prefix: "rl:otp",
  }),
  aiChatFree: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(50, "1 d"),
    prefix: "rl:ai:free",
  }),
  aiChatPaid: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(500, "1 d"),
    prefix: "rl:ai:paid",
  }),
  booking: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(10, "1 h"),
    prefix: "rl:booking",
  }),
  communityPost: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(10, "1 d"),
    prefix: "rl:community:post",
  }),
  message: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(60, "1 m"),
    prefix: "rl:message",
  }),
  discovery: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(30, "1 m"),
    prefix: "rl:discovery",
  }),
};

export async function checkRateLimit(
  limiter: Ratelimit,
  identifier: string
): Promise<void> {
  const { success } = await limiter.limit(identifier);
  if (!success) {
    const { AppError } = await import("@/lib/utils/errors");
    throw new AppError("RATE_LIMITED", "Too many requests. Try again later.", 429);
  }
}
