import "server-only";

import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { createHash } from "node:crypto";
import { connectToDatabase } from "@/lib/mongodb";
import { RateLimit, User } from "@/lib/models";

const SESSION_COOKIE = "bishop_session";
const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7;

export class AuthConfigurationError extends Error {
  constructor() {
    super("Authentication service is not configured.");
    this.name = "AuthConfigurationError";
  }
}

function sessionSecret() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || Buffer.byteLength(secret) < 32) {
    throw new AuthConfigurationError();
  }
  return new TextEncoder().encode(secret);
}

export function assertSessionConfiguration() {
  sessionSecret();
}

export type SafeUser = {
  id: string;
  name: string;
  email: string;
  role: "student" | "instructor" | "admin";
};

export async function createSession(user: SafeUser) {
  const token = await new SignJWT({
    name: user.name,
    role: user.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuer("bishop-prml")
    .setAudience("bishop-prml-web")
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_SECONDS}s`)
    .sign(sessionSecret());

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DURATION_SECONDS,
  });
}

export async function clearSession() {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export async function getCurrentUser(): Promise<SafeUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const key = sessionSecret();
  let subject: string;
  try {
    const { payload } = await jwtVerify(token, key, {
      issuer: "bishop-prml",
      audience: "bishop-prml-web",
      algorithms: ["HS256"],
    });
    if (!payload.sub) return null;
    subject = payload.sub;
  } catch {
    return null;
  }

  await connectToDatabase();
  const user = await User.findById(subject)
    .select("name email role emailVerified")
    .lean();
  if (!user || user.emailVerified !== true) return null;

  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) {
    throw new ApiError(401, "Authentication required.");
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
  const origin = request.headers.get("origin");
  if (!origin) {
    throw new ApiError(403, "A same-origin request is required.");
  }

  try {
    if (new URL(origin).origin !== new URL(request.url).origin) {
      throw new ApiError(403, "A same-origin request is required.");
    }
  } catch (error) {
    if (error instanceof ApiError) throw error;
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
