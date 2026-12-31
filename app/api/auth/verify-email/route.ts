import { assertSameOrigin, ApiError, enforceRequestRateLimit } from "@/lib/security";
import { connectToDatabase } from "@/lib/mongodb";
import { errorResponse, json, readJson } from "@/lib/api";
import { verifyStoredEmailToken } from "@/lib/email-verification";
import { verifyEmailSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    await enforceRequestRateLimit(request, "verify-email", 20, 60 * 60 * 1000);
    const body = verifyEmailSchema.parse(await readJson(request));
    await connectToDatabase();

    const verified = await verifyStoredEmailToken(body.token);
    if (!verified) {
      throw new ApiError(
        400,
        "This verification link is invalid, expired, or has already been used.",
      );
    }
    return json({ data: { verified: true } });
  } catch (error) {
    return errorResponse(error);
  }
}
