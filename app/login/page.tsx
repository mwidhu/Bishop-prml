import { AuthForm } from "@/components/auth/auth-form";
import { Suspense } from "react";

async function LoginForm({
  searchParams,
}: {
  searchParams: Promise<{ error?: string | string[] }>;
}) {
  const { error } = await searchParams;
  return (
    <AuthForm
      mode="login"
      initialError={typeof error === "string" ? error : null}
    />
  );
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string | string[] }>;
}) {
  return (
    <main className="auth-page">
      <Suspense
        fallback={<section className="auth-card" role="status">Loading sign in…</section>}
      >
        <LoginForm searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
