"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { executeRecaptcha } from "@/lib/recaptcha-client";
import { announceAuthChange } from "@/components/layout/header";

type Props = { mode: "login" | "register" };
type ApiResult = { error?: { message?: string } };

export function AuthForm({ mode }: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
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
