import "server-only";

import { Resend } from "resend";
import {
  buildVerificationUrl,
  renderVerificationEmail,
} from "@/lib/email-verification-core";

export class EmailConfigurationError extends Error {
  constructor() {
    super("Email verification is not configured.");
    this.name = "EmailConfigurationError";
  }
}

export class EmailDeliveryError extends Error {
  constructor() {
    super("Verification email could not be sent.");
    this.name = "EmailDeliveryError";
  }
}

function emailConfiguration() {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  const appUrl = process.env.APP_URL;
  if (!apiKey || !from || !appUrl) throw new EmailConfigurationError();
  try {
    buildVerificationUrl("a".repeat(43), appUrl);
  } catch {
    throw new EmailConfigurationError();
  }
  return { apiKey, from, appUrl };
}

export function assertEmailConfiguration() {
  emailConfiguration();
}

export async function sendVerificationEmail(
  email: string,
  name: string,
  token: string,
) {
  const { apiKey, from, appUrl } = emailConfiguration();
  const verificationUrl = buildVerificationUrl(token, appUrl);
  const content = renderVerificationEmail(name.trim().split(/\s+/)[0], verificationUrl);
  const resend = new Resend(apiKey);
  let result: Awaited<ReturnType<typeof resend.emails.send>>;
  try {
    result = await resend.emails.send({
      from,
      to: email,
      subject: content.subject,
      html: content.html,
      text: content.text,
    });
  } catch (error) {
    console.error(
      "Resend verification email failed",
      error instanceof Error ? error.name : "UnknownError",
    );
    throw new EmailDeliveryError();
  }

  if (result.error) {
    console.error("Resend verification email failed", {
      code: result.error.name ?? "ResendError",
      statusCode: result.error.statusCode,
    });
    throw new EmailDeliveryError();
  }
}
