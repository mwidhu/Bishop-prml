import "server-only";

import { RecaptchaError, verifyRecaptchaToken } from "@/lib/recaptcha-core";

export { RecaptchaError };

export async function verifyRecaptcha(token: string, expectedAction: string) {
  const secret = process.env.RECAPTCHA_SECRET_KEY;
  const allowedHostnames = process.env.RECAPTCHA_ALLOWED_HOSTNAMES?.split(",")
    .map((hostname) => hostname.trim().toLowerCase())
    .filter(Boolean);
  const minimumScore = Number(process.env.RECAPTCHA_MIN_SCORE ?? "0.5");

  if (!secret || !allowedHostnames?.length) {
    throw new RecaptchaError("reCAPTCHA is not configured.", 503);
  }
  if (!Number.isFinite(minimumScore) || minimumScore < 0 || minimumScore > 1) {
    throw new RecaptchaError("reCAPTCHA configuration is invalid.", 503);
  }

  await verifyRecaptchaToken(token, expectedAction, {
    secret,
    allowedHostnames,
    minimumScore,
  });
}
