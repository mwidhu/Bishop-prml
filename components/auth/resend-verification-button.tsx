"use client";

import { useEffect, useState } from "react";
import { executeRecaptcha } from "@/lib/recaptcha-client";

type Props = {
  email: string;
  startCooldown?: boolean;
};

type ResendResult = {
  data?: { message?: string };
  error?: { message?: string };
};

export function ResendVerificationButton({
  email,
  startCooldown = false,
}: Props) {
  const [busy, setBusy] = useState(false);
  const [cooldown, setCooldown] = useState(startCooldown ? 60 : 0);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(
      () => setCooldown((value) => Math.max(0, value - 1)),
      1000,
    );
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  async function resend() {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const recaptchaToken = await executeRecaptcha("resend_verification");
      const response = await fetch("/api/auth/resend-verification", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, recaptchaToken }),
      });
      const result = (await response.json()) as ResendResult;
      if (!response.ok) {
        throw new Error(
          result.error?.message ?? "Could not request a verification email.",
        );
      }
      setMessage(
        result.data?.message ??
          "If an unverified account exists for this email, a verification message will arrive shortly.",
      );
      setCooldown(60);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Could not request a verification email.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="verification-resend">
      <button
        className="outline-button"
        type="button"
        onClick={resend}
        disabled={busy || cooldown > 0 || !email}
      >
        {busy
          ? "Sending…"
          : cooldown > 0
            ? `Resend available in ${cooldown}s`
            : "Resend verification email"}
      </button>
      {message && <p role="status">{message}</p>}
      {error && (
        <p className="form-message" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
