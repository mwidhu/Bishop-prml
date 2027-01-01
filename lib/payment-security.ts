import "server-only";

import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { AuthConfigurationError } from "@/lib/session";

function authSecret() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || Buffer.byteLength(secret) < 32) {
    throw new AuthConfigurationError();
  }
  return secret;
}

export function hashDonationIdempotencyKey(key: string) {
  return createHmac("sha256", authSecret())
    .update(`donation-idempotency:${key}`)
    .digest("hex");
}

export function createDonationReceiptToken(merchantReference: string) {
  return createHmac("sha256", authSecret())
    .update(`donation-receipt:${merchantReference}`)
    .digest("base64url");
}

export function hashDonationReceiptToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function matchesDonationReceiptToken(
  token: string,
  storedHash: string | null | undefined,
) {
  if (!storedHash || !/^[a-f\d]{64}$/i.test(storedHash)) return false;
  const expected = Buffer.from(storedHash, "hex");
  const actual = Buffer.from(hashDonationReceiptToken(token), "hex");
  return timingSafeEqual(expected, actual);
}
