import "server-only";

import { createHash } from "node:crypto";
import { auth } from "@/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { RateLimit, User } from "@/lib/models";
import { isSameOriginRequest } from "@/lib/security-origin";
import {
  assertSessionConfiguration,
  AuthConfigurationError,
  clearSession,
  createSession,
  getLegacySessionUser,
} from "@/lib/session";

export { assertSessionConfiguration, AuthConfigurationError, clearSession, createSession };

export type SafeUser = {
  id: string;
  name: string;
  email: string;
  role: "student" | "instructor" | "admin";
  emailVerified: boolean;
  googleLinked: boolean;
};

export async function getCurrentUser(): Promise<SafeUser | null> {
  if (!process.env.AUTH_SECRET || Buffer.byteLength(process.env.AUTH_SECRET) < 32) {
    throw new AuthConfigurationError();
  }
  const session = await auth();
  const subject = session?.user?.id;
  if (!subject) return getLegacySessionUser();
  await connectToDatabase();
  const user = await User.findById(subject)
    .select("name email role emailVerified googleSubject")
    .lean();
  if (!user) return null;

  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    emailVerified: user.emailVerified === true,
    googleLinked: Boolean(user.googleSubject),
  };
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) {
    throw new ApiError(401, "Authentication required.");
  }
  if (!user.emailVerified) {
    throw new ApiError(
      403,
      "Continue with Google to verify your email and activate your account.",
      "EMAIL_NOT_VERIFIED",
    );
  }
  return user;
}

export async function requireRole(
  allowedRoles: SafeUser["role"][],
) {
  const user = await requireUser();
  if (!allowedRoles.includes(user.role)) {
    throw new ApiError(403, "You are not authorized to perform this action.");
  }
  return user;
}

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly code?: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export function assertSameOrigin(request: Request) {
  if (!isSameOriginRequest(request)) {
    throw new ApiError(403, "A same-origin request is required.");
  }
}

export async function enforceRateLimit(
  key: string,
  limit: number,
  windowMilliseconds: number,
) {
  await connectToDatabase();
  await RateLimit.init();
  const now = new Date();
  const windowStart = new Date(now.getTime() - windowMilliseconds);
  const expiresAt = new Date(now.getTime() + windowMilliseconds);
  const record = await RateLimit.collection.findOneAndUpdate(
    { key },
    [
      {
        $set: {
          windowStartedAt: {
            $cond: [
              { $lt: ["$windowStartedAt", windowStart] },
              now,
              { $ifNull: ["$windowStartedAt", now] },
            ],
          },
          count: {
            $cond: [
              { $lt: ["$windowStartedAt", windowStart] },
              1,
              { $add: [{ $ifNull: ["$count", 0] }, 1] },
            ],
          },
          expiresAt,
        },
      },
    ],
    { upsert: true, returnDocument: "after" },
  );
  const count = record?.count;
  if (typeof count !== "number" || count > limit) {
    throw new ApiError(429, "Too many requests. Please try again later.");
  }
}

export async function enforceRequestRateLimit(
  request: Request,
  scope: string,
  limit: number,
  windowMilliseconds: number,
) {
  const address =
    request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() ??
    "unknown";
  const fingerprint = createHash("sha256")
    .update(address)
    .digest("hex")
    .slice(0, 32);
  await enforceRateLimit(`${scope}:${fingerprint}`, limit, windowMilliseconds);
}
