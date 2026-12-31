"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { executeRecaptcha } from "@/lib/recaptcha-client";
import { announceAuthChange } from "@/components/layout/header";
import { ResendVerificationButton } from "@/components/auth/resend-verification-button";

type Props = { mode: "login" | "register" };
type ApiResult = {
  data?: { email?: string };
  error?: { code?: string; message?: string };
};

export function AuthForm({ mode }: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [verificationEmail, setVerificationEmail] = useState("");
  const [registrationComplete, setRegistrationComplete] = useState<{
    email: string;
    emailSent: boolean;
  } | null>(null);
  const registering = mode === "register";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");

    try {
      const formData = new FormData(event.currentTarget);
      const recaptchaToken = await executeRecaptcha(mode);
      const response = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: formData.get("name"),
          email: formData.get("email"),
          password: formData.get("password"),
          recaptchaToken,
        }),
      });
      const result = (await response.json()) as ApiResult;
      if (!response.ok) {
        if (
          registering &&
          (result.error?.code === "EMAIL_DELIVERY_FAILED" ||
            result.error?.code === "EMAIL_VERIFICATION_SETUP_FAILED")
        ) {
          setRegistrationComplete({
            email: String(formData.get("email") ?? ""),
            emailSent: false,
          });
          return;
        }
        if (!registering && result.error?.code === "EMAIL_NOT_VERIFIED") {
          setVerificationEmail(String(formData.get("email") ?? ""));
        }
        setMessage(result.error?.message ?? "Could not complete the request.");
        return;
      }
      if (registering) {
        setRegistrationComplete({
          email: result.data?.email ?? String(formData.get("email") ?? ""),
          emailSent: true,
        });
        return;
      }
      announceAuthChange();
      router.push("/dashboard");
      router.refresh();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Could not complete the request.",
      );
    } finally {
      setBusy(false);
    }
  }

  if (registrationComplete) {
    return (
      <section className="auth-card">
        <p className="section-kicker">Bishop PRML Academy</p>
        <h1>Check your email</h1>
        <p className="auth-intro" role="status">
          Your account has been created! Please check your email and click the
          verification link to activate your Bishop PRML Academy account.
        </p>
        <p className="verification-address">
          Verification email for <strong>{registrationComplete.email}</strong>
        </p>
        {!registrationComplete.emailSent && (
          <p className="form-message" role="alert">
            We could not send the first email. You can request another below.
          </p>
        )}
        <ResendVerificationButton
          email={registrationComplete.email}
          startCooldown={registrationComplete.emailSent}
        />
        <p className="auth-switch">
          Already verified? <Link href="/login">Sign in</Link>
        </p>
      </section>
    );
  }

  return (
    <section className="auth-card">
      <p className="section-kicker">Bishop PRML Academy</p>
      <h1>{registering ? "Create your account" : "Welcome back"}</h1>
      <p className="auth-intro">
        {registering
          ? "Begin your journey to understanding artificial intelligence."
          : "Sign in to continue your learning journey."}
      </p>
      <form className="auth-form" onSubmit={submit}>
        {registering && (
          <label>
            Name
            <input autoComplete="name" name="name" minLength={2} maxLength={120} required />
          </label>
        )}
        <label>
          Email
          <input
            autoComplete="email"
            name="email"
            type="email"
            maxLength={254}
            required
          />
        </label>
        <label>
          Password
          <input
            autoComplete={registering ? "new-password" : "current-password"}
            name="password"
            type="password"
            minLength={registering ? 12 : 1}
            maxLength={72}
            required
          />
          {registering && (
            <small>Use at least 12 characters. Passwords are case-sensitive.</small>
          )}
        </label>
        {message && (
          <p className="form-message" role="alert">
            {message}
          </p>
        )}
        {!registering && verificationEmail && (
          <div className="verification-login-help">
            <p>Verify this email address before signing in.</p>
            <ResendVerificationButton email={verificationEmail} />
          </div>
        )}
        <button className="primary-button" type="submit" disabled={busy}>
          {busy ? "Please wait…" : registering ? "Create account" : "Sign in"}
          {!busy && <ArrowRight size={17} aria-hidden="true" />}
        </button>
      </form>
      <p className="auth-switch">
        {registering ? "Already have an account?" : "New to the Academy?"}{" "}
        <Link href={registering ? "/login" : "/register"}>
          {registering ? "Sign in" : "Create an account"}
        </Link>
      </p>
      <p className="recaptcha-note">
        This site is protected by reCAPTCHA. Google’s{" "}
        <a href="https://policies.google.com/privacy" target="_blank" rel="noreferrer">
          Privacy Policy
        </a>{" "}
        and{" "}
        <a href="https://policies.google.com/terms" target="_blank" rel="noreferrer">
          Terms
        </a>{" "}
        apply.
      </p>
    </section>
  );
}
