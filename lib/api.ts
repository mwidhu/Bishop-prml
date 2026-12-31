import "server-only";

import { NextResponse } from "next/server";
import { z } from "zod";
import {
  ApiError,
  assertSameOrigin,
  AuthConfigurationError,
} from "@/lib/security";
import { RecaptchaError } from "@/lib/recaptcha";
import {
  DatabaseConfigurationError,
  DatabaseSeedError,
  DatabaseUnavailableError,
} from "@/lib/mongodb";
import {
  EmailConfigurationError,
  EmailDeliveryError,
} from "@/lib/email";
import { EmailVerificationSetupError } from "@/lib/email-verification";

export { ApiError, assertSameOrigin };

export function json(data: unknown, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

export function errorResponse(error: unknown) {
  if (error instanceof DatabaseConfigurationError) {
    return json(
      { error: { code: "DATABASE_CONFIGURATION", message: error.message } },
      503,
    );
  }
  if (error instanceof DatabaseUnavailableError) {
    return json(
      { error: { code: "DATABASE_UNAVAILABLE", message: error.message } },
      503,
    );
  }
  if (error instanceof DatabaseSeedError) {
    return json(
      { error: { code: "DATABASE_SEED_FAILED", message: error.message } },
      503,
    );
  }
  if (error instanceof AuthConfigurationError) {
    return json(
      { error: { code: "AUTH_CONFIGURATION", message: error.message } },
      503,
    );
  }
  if (error instanceof EmailConfigurationError) {
    return json(
      { error: { code: "EMAIL_CONFIGURATION", message: error.message } },
      503,
    );
  }
  if (error instanceof EmailDeliveryError) {
    return json(
      {
        error: {
          code: "EMAIL_DELIVERY_FAILED",
          message:
            "Your account was created, but the verification email could not be sent. Please request another email.",
        },
      },
      503,
    );
  }
  if (error instanceof EmailVerificationSetupError) {
    return json(
      {
        error: {
          code: "EMAIL_VERIFICATION_SETUP_FAILED",
          message: error.message,
        },
      },
      503,
    );
  }
  if (error instanceof ApiError || error instanceof RecaptchaError) {
    return json(
      {
        error: {
          ...(error instanceof ApiError && error.code
            ? { code: error.code }
            : {}),
          message: error.message,
        },
      },
      error.status,
    );
  }
  if (error instanceof z.ZodError) {
    return json(
      {
        error: {
          message: "Invalid request.",
          details: error.issues.map((issue) => ({
            path: issue.path.join("."),
            message: issue.message,
          })),
        },
      },
      400,
    );
  }

  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  ) {
    return json({ error: { message: "This record already exists." } }, 409);
  }

  console.error(
    "Unhandled API error",
    error instanceof Error ? error.name : "UnknownError",
  );
  return json({ error: { message: "An unexpected error occurred." } }, 500);
}

export async function readJson(request: Request) {
  try {
    return await request.json();
  } catch {
    throw new ApiError(400, "Request body must be valid JSON.");
  }
}

export const objectIdSchema = z.string().regex(/^[a-f\d]{24}$/i, "Invalid ID.");
