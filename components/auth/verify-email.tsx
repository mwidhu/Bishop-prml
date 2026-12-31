"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { ArrowRight, BadgeCheck, MailCheck } from "lucide-react";
import { ResendVerificationButton } from "@/components/auth/resend-verification-button";

type VerificationResult = {
  data?: { verified?: boolean };
  error?: { message?: string };
};

export function VerifyEmail() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [status, setStatus] = useState<"ready" | "verifying" | "success" | "error">(
    "ready",
  );
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");

  async function verify() {
    setStatus("verifying");
    setMessage("");
    try {
      const response = await fetch("/api/auth/verify-email", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ token }),
      });
      const result = (await response.json()) as VerificationResult;
      if (!response.ok || !result.data?.verified) {
        throw new Error(
          result.error?.message ??
            "This verification link is invalid, expired, or has already been used.",
        );
      }
      setStatus("success");
    } catch (cause) {
      setMessage(
        cause instanceof Error
          ? cause.message
          : "Email verification could not be completed.",
      );
      setStatus("error");
    }
  }

  const needsResend = status === "error" || !token;

  return (
    <main className="auth-page">
      <section className="auth-card verification-card">
        {status === "success" ? (
          <>
            <span className="verification-icon" aria-hidden="true">
              <BadgeCheck size={25} />
            </span>
            <p className="section-kicker">Email verified</p>
            <h1>Your account is active.</h1>
            <p className="auth-intro">
              Your email address has been verified. You can now sign in and
              continue your learning journey.
            </p>
            <Link className="primary-button verification-login-link" href="/login">
              Continue to sign in <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </>
        ) : (
          <>
            <span className="verification-icon" aria-hidden="true">
              <MailCheck size={25} />
            </span>
            <p className="section-kicker">Bishop PRML Academy</p>
            <h1>Verify your email</h1>
            <p className="auth-intro">
              {status === "verifying"
                ? "We’re checking your verification link…"
                : "Confirm your email address to activate your account."}
            </p>
            {needsResend && (
              <p className="form-message" role="alert">
                {message || "The verification link is missing. Request a new one below."}
              </p>
            )}
            {!needsResend && (
              <button
                className="primary-button verification-submit"
                type="button"
                onClick={verify}
                disabled={!token || status === "verifying"}
              >
                {status === "verifying"
                  ? "Verifying…"
                  : token
                    ? "Verify email address"
                    : "Verification link is missing"}
              </button>
            )}
            {needsResend && (
              <div className="verification-resend-form">
                <label htmlFor="verification-email">
                  Request a new verification email
                </label>
                <input
                  id="verification-email"
                  autoComplete="email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                />
                <ResendVerificationButton email={email.trim()} />
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
}
