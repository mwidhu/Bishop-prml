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
import { assertSessionConfiguration, createSession } from "@/lib/security";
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
      throw new ApiError(
        409,
        "An account with this email already exists. Sign in with your password or continue with Google.",
      );
    }

    assertSessionConfiguration();
    const passwordHash = await bcrypt.hash(body.password, 12);
    try {
      const user = await User.create({
        name: body.name,
        email: body.email,
        passwordHash,
        emailVerified: false,
        emailVerifiedAt: null,
      });
      const safeUser = {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role as "student" | "instructor" | "admin",
        emailVerified: false,
        googleLinked: false,
      };
      await createSession(safeUser);
      return json({ data: { user: safeUser } }, 201);
    } catch (error) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === 11000
      ) {
        throw new ApiError(
          409,
          "An account with this email already exists. Sign in with your password or continue with Google.",
        );
      }
      throw error;
    }
  } catch (error) {
    return errorResponse(error);
  }
}
