import {
  ApiError,
  assertSameOrigin,
  enforceRequestRateLimit,
} from "@/lib/security";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/lib/models";
import { errorResponse, json, readJson } from "@/lib/api";
import { verifyRecaptcha } from "@/lib/recaptcha";
import { registerSchema } from "@/lib/validation";
import { assertEmailConfiguration } from "@/lib/email";
import {
  EmailVerificationSetupError,
  issueVerificationEmail,
} from "@/lib/email-verification";
import bcrypt from "bcryptjs";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    await enforceRequestRateLimit(request, "register", 8, 60 * 60 * 1000);
    const body = registerSchema.parse(await readJson(request));
    if (Buffer.byteLength(body.password, "utf8") > 72) {
      throw new ApiError(400, "Password must not exceed 72 bytes.");
    }

    await verifyRecaptcha(body.recaptchaToken, "register");
    await connectToDatabase();

    const existing = await User.exists({ email: body.email });
    if (existing) {
      throw new ApiError(409, "An account with this email already exists.");
    }

    assertEmailConfiguration();
    const passwordHash = await bcrypt.hash(body.password, 12);
    const user = await User.create({
      name: body.name,
      email: body.email,
      passwordHash,
      emailVerified: false,
      emailVerifiedAt: null,
    });
    try {
      await issueVerificationEmail({
        id: user._id,
        name: user.name,
        email: user.email,
      });
    } catch (error) {
      console.error(
        "Initial email verification setup failed",
        error instanceof Error ? error.name : "UnknownError",
      );
      throw new EmailVerificationSetupError();
    }

    return json({ data: { email: user.email } }, 201);
  } catch (error) {
    return errorResponse(error);
  }
}
