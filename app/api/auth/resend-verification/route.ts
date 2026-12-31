import { createHash } from "node:crypto";
import {
  ApiError,
  assertSameOrigin,
  enforceRateLimit,
  enforceRequestRateLimit,
} from "@/lib/security";
import { connectToDatabase } from "@/lib/mongodb";
import { errorResponse, json, readJson } from "@/lib/api";
import { resendVerificationEmail } from "@/lib/email-verification";
import { verifyRecaptcha } from "@/lib/recaptcha";
import { resendVerificationSchema } from "@/lib/validation";

const acceptedMessage =
  "If an unverified account exists for this email, a verification message will arrive shortly.";

function accepted() {
  return json({ data: { message: acceptedMessage } }, 202);
}

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    await enforceRequestRateLimit(
      request,
      "resend-verification",
      10,
      60 * 60 * 1000,
    );
    const body = resendVerificationSchema.parse(await readJson(request));
    await verifyRecaptcha(body.recaptchaToken, "resend_verification");
    await connectToDatabase();

    const emailKey = createHash("sha256").update(body.email).digest("hex");
    try {
      await enforceRateLimit(`resend-verification-email:${emailKey}`, 3, 60 * 60 * 1000);
    } catch (error) {
      if (error instanceof ApiError && error.status === 429) return accepted();
      throw error;
    }

    try {
      await resendVerificationEmail(body.email);
    } catch (error) {
      console.error(
        "Verification resend failed",
        error instanceof Error ? error.name : "UnknownError",
      );
    }
    return accepted();
  } catch (error) {
    return errorResponse(error);
  }
}
