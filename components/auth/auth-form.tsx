"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useFormStatus } from "react-dom";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { signOut } from "next-auth/react";
import { executeRecaptcha } from "@/lib/recaptcha-client";
import { announceAuthChange } from "@/components/layout/header";
import { continueWithGoogle } from "@/app/auth-actions";

type Props = { mode: "login" | "register" };
type ApiResult = {
  data?: {
    user?: {
      email: string;
      emailVerified: boolean;
    };
  };
  error?: { code?: string; message?: string };
};

function authErrorMessage(code: string | null) {
  switch (code) {
    case "account_link_required":
      return "An account already uses that email. Sign in with its password first, then continue with Google to securely link and verify it.";
    case "already-linked":
      return "This email is already linked to a different Google account. Sign in with the linked Google identity.";
    case "google_email_required":
      return "Sign in with your password, then continue with Google using the same verified email to activate your account.";
    case "google_email_unverified":
      return "Google could not confirm this email address. Choose a Google account with a verified email.";
    case "google_email_mismatch":
      return "Choose the same Google email as your password account. Sign out before using a different Google account.";
    case "AccessDenied":
      return "Google sign-in was cancelled or denied.";
    case "Configuration":
      return "Google sign-in is temporarily unavailable. Please try again later.";
    case "OAuthCallback":
    case "OAuthSignin":
      return "Google sign-in could not be completed. Please try again.";
    default:
      return "";
  }
}

function GoogleSubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button className="google-button" type="submit" disabled={pending}>
      <span className="google-mark" aria-hidden="true">G</span>
      {pending ? "Connecting to Google…" : label}
    </button>
  );
}

export function AuthForm({
  mode,
  initialError,
}: Props & { initialError?: string | null }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(() => authErrorMessage(initialError ?? null));
  const [verificationEmail, setVerificationEmail] = useState("");
  const [registrationEmail, setRegistrationEmail] = useState("");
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
        setMessage(result.error?.message ?? "Could not complete the request.");
        return;
      }

      await signOut({ redirect: false });
      if (registering) {
        const email = result.data?.user?.email ?? String(formData.get("email") ?? "");
        setRegistrationEmail(email);
        announceAuthChange();
        return;
      }

      if (result.data?.user?.emailVerified !== true) {
        setVerificationEmail(result.data?.user?.email ?? String(formData.get("email") ?? ""));
        setMessage(
          "Your password is correct, but this account still needs a verified email. Continue with Google using the same email to activate and link it.",
        );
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

  if (registrationEmail) {
    return (
      <section className="auth-card">
        <p className="section-kicker">Bishop PRML Academy</p>
        <h1>Account created</h1>
        <p className="auth-intro" role="status">
          Your account for <strong>{registrationEmail}</strong> is ready. Continue
          with Google using the same verified email to activate it.
        </p>
        <form action={continueWithGoogle} className="google-auth-form">
          <GoogleSubmitButton label="Continue with Google" />
        </form>
        <p className="auth-switch">
          Already have an account? <Link href="/login">Sign in</Link>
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
      <form action={continueWithGoogle} className="google-auth-form">
        <GoogleSubmitButton label="Continue with Google" />
      </form>
      <div className="auth-divider" aria-hidden="true"><span>or use your password</span></div>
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
        <button className="primary-button" type="submit" disabled={busy}>
          {busy ? "Please wait…" : registering ? "Create account" : "Sign in"}
          {!busy && <ArrowRight size={17} aria-hidden="true" />}
        </button>
      </form>
      {!registering && verificationEmail && (
        <form action={continueWithGoogle} className="google-auth-form">
          <GoogleSubmitButton label="Continue with Google to activate" />
        </form>
      )}
      <p className="auth-switch">
        {registering ? "Already have an account?" : "New to the Academy?"}{" "}
        <Link href={registering ? "/login" : "/register"}>
          {registering ? "Sign in" : "Create an account"}
        </Link>
      </p>
      <p className="recaptcha-note">
        Password authentication is protected by reCAPTCHA. Google sign-in uses
        Google’s verified identity.
      </p>
      {!registering && (
        <p className="password-recovery-note">
          Forgot your password? Use Google if it is linked to your account.
          Password-only accounts require help from the Academy operator.
        </p>
      )}
    </section>
  );
}
