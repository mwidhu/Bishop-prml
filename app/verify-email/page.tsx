import type { Metadata } from "next";
import { Suspense } from "react";
import { VerifyEmail } from "@/components/auth/verify-email";

export const metadata: Metadata = {
  title: "Verify your email — Bishop PRML Academy",
  description: "Verify your email address to activate your Academy account.",
  referrer: "no-referrer",
};

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <main className="auth-page">
          <section className="auth-card" role="status">
            Loading verification…
          </section>
        </main>
      }
    >
      <VerifyEmail />
    </Suspense>
  );
}
