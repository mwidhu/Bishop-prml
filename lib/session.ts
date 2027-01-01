import "server-only";

import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/lib/models";

const SESSION_COOKIE = "bishop_session";
const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7;

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  role: "student" | "instructor" | "admin";
  emailVerified: boolean;
  googleLinked: boolean;
};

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

export async function createSession(user: SessionUser) {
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

export async function getLegacySessionUser(): Promise<SessionUser | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;

  let subject: string;
  try {
    const { payload } = await jwtVerify(token, sessionSecret(), {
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
