import bcrypt from "bcryptjs";
import {
  ApiError,
  assertSameOrigin,
  assertSessionConfiguration,
  createSession,
  enforceRequestRateLimit,
} from "@/lib/security";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/lib/models";
import { errorResponse, json, readJson } from "@/lib/api";
import { verifyRecaptcha } from "@/lib/recaptcha";
import { loginSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    await enforceRequestRateLimit(request, "login", 10, 15 * 60 * 1000);
    const body = loginSchema.parse(await readJson(request));
    if (Buffer.byteLength(body.password, "utf8") > 72) {
      throw new ApiError(400, "Password must not exceed 72 bytes.");
    }
    assertSessionConfiguration();
    await verifyRecaptcha(body.recaptchaToken, "login");
    await connectToDatabase();

    const user = await User.findOne({ email: body.email })
      .select("+passwordHash")
      .exec();
    if (!user || !(await bcrypt.compare(body.password, user.passwordHash))) {
      throw new ApiError(401, "Email or password is incorrect.");
    }
    if (user.emailVerified !== true) {
      throw new ApiError(
        403,
        "Please verify your email before signing in.",
        "EMAIL_NOT_VERIFIED",
      );
    }

    const safeUser = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role as "student" | "instructor" | "admin",
    };
    await createSession(safeUser);
    return json({ data: { user: safeUser } });
  } catch (error) {
    return errorResponse(error);
  }
}
