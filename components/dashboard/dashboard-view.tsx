"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { signOut as authSignOut } from "next-auth/react";
import { continueWithGoogle } from "@/app/auth-actions";

type User = {
  id: string;
  name: string;
  email: string;
  role: string;
  googleLinked: boolean;
};
type Enrollment = {
  id: string;
  status: string;
  course: { title: string; slug: string };
};
type Progress = {
  id: string;
  completed: boolean;
  lastAccessedAt: string;
  course: { title: string };
  lesson: { title: string; slug: string };
};
type Donation = {
  id: string;
  amount: number;
  currency: "UGX";
  status: string;
  paymentMethod: string | null;
  createdAt: string;
};
type ApiResult<T> = { data?: T; error?: { message?: string } };

const money = new Intl.NumberFormat("en-UG", {
  style: "currency",
  currency: "UGX",
  maximumFractionDigits: 0,
});

export function DashboardView() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [progress, setProgress] = useState<Progress[]>([]);
  const [donations, setDonations] = useState<Donation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/auth/me", { cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        const result = (await response.json()) as ApiResult<{ user: User | null }>;
        if (!response.ok) throw new Error(result.error?.message ?? "Account could not be loaded.");
        const currentUser = result.data?.user ?? null;
        setUser(currentUser);
        if (!currentUser) return;

        const [enrollmentResponse, progressResponse, donationResponse] = await Promise.all([
          fetch("/api/enrollments", { cache: "no-store", signal: controller.signal }),
          fetch("/api/progress", { cache: "no-store", signal: controller.signal }),
          fetch("/api/payments/mine", { cache: "no-store", signal: controller.signal }),
        ]);
        const [enrollmentResult, progressResult, donationResult] = (await Promise.all([
          enrollmentResponse.json(),
          progressResponse.json(),
          donationResponse.json(),
        ])) as [ApiResult<Enrollment[]>, ApiResult<Progress[]>, ApiResult<Donation[]>];
        if (!enrollmentResponse.ok || !progressResponse.ok || !donationResponse.ok) {
          throw new Error(
            enrollmentResult.error?.message ??
              progressResult.error?.message ??
              donationResult.error?.message ??
              "Learning activity could not be loaded.",
          );
        }
        setEnrollments(enrollmentResult.data ?? []);
        setProgress(progressResult.data ?? []);
        setDonations(donationResult.data ?? []);
      })
      .catch((cause: unknown) => {
        if (cause instanceof Error && cause.name === "AbortError") return;
        setError(
          cause instanceof Error ? cause.message : "Dashboard could not be loaded.",
        );
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, []);

  async function logout() {
    setSigningOut(true);
    setError("");
    try {
      await authSignOut({ redirect: false });
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (!response.ok) {
        const result = (await response.json()) as ApiResult<unknown>;
        throw new Error(result.error?.message ?? "Sign out failed.");
      }
      router.push("/");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Sign out failed.");
      setSigningOut(false);
    }
  }

  if (loading) {
    return <main className="dashboard-page"><div className="dashboard-shell" role="status">Loading your learning dashboard…</div></main>;
  }

  return (
    <main className="dashboard-page">
      <div className="dashboard-shell">
        <p className="section-kicker">Learning dashboard</p>
        {user ? (
          <>
            <h1>Welcome, {user.name}.</h1>
            <div className="dashboard-actions">
              <Link className="outline-button" href="/courses">Explore courses</Link>
              {!user.googleLinked && (
                <form action={continueWithGoogle}>
                  <button className="outline-button" type="submit">
                    Link Google for recovery
                  </button>
                </form>
              )}
              <button className="outline-button" onClick={logout} disabled={signingOut}>
                {signingOut ? "Signing out…" : "Sign out"}
              </button>
            </div>
            {error && <p className="form-message" role="alert">{error}</p>}
            <div className="dashboard-grid">
              <section className="dashboard-panel">
                <h2>Enrolled courses</h2>
                {enrollments.length ? enrollments.map((entry) => (
                  <Link key={entry.id} href={`/courses/${entry.course.slug}`}>
                    {entry.course.title} · {entry.status}
                  </Link>
                )) : <p>You are not enrolled in any courses yet.</p>}
              </section>
              <section className="dashboard-panel">
                <h2>Recent progress</h2>
                {progress.length ? progress.map((entry) => (
                  <div className="dashboard-activity" key={entry.id}>
                    <span>{entry.course.title} — {entry.lesson.title}</span>
                    <span>{entry.completed ? "Completed" : "In progress"}</span>
                  </div>
                )) : <p>Your lesson progress will appear here.</p>}
              </section>
              <section className="dashboard-panel">
                <h2>Your donations</h2>
                {donations.length ? donations.map((donation) => (
                  <div className="dashboard-activity" key={donation.id}>
                    <span>{money.format(donation.amount)} · {donation.status.toLowerCase()}</span>
                    <span>
                      {new Date(donation.createdAt).toLocaleDateString()}
                      {donation.paymentMethod ? ` · ${donation.paymentMethod}` : ""}
                    </span>
                  </div>
                )) : (
                  <>
                    <p>You haven’t made a donation through this account.</p>
                    <Link href="/support">Support the Academy</Link>
                  </>
                )}
              </section>
              {user.role === "admin" && (
                <section className="dashboard-panel">
                  <h2>Administration</h2>
                  <Link href="/admin/payments">Review donation payments</Link>
                </section>
              )}
            </div>
          </>
        ) : (
          <>
            <h1>Your learning, in one place.</h1>
            <p className="catalog-intro">
              Sign in to view your course enrollments and saved lesson progress.
            </p>
            {error && <p className="form-message" role="alert">{error}</p>}
            <div className="dashboard-actions">
              <Link className="primary-button" href="/login">Sign in</Link>
              <Link className="outline-button" href="/register">Create account</Link>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
