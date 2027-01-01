"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";

type DonationStatus = "PENDING" | "COMPLETED" | "FAILED" | "REVERSED";
type Result = {
  status: DonationStatus;
  amount: number;
  currency: "UGX";
  verificationUnavailable: boolean;
};
type ApiResult = {
  data?: Result;
  error?: { message?: string };
};

async function fetchDonationResult(signal?: AbortSignal) {
  const response = await fetch("/api/payments/donation-result", {
    cache: "no-store",
    signal,
  });
  const payload = (await response.json()) as ApiResult;
  if (!response.ok || !payload.data) {
    throw new Error(
      payload.error?.message ?? "Donation status could not be loaded.",
    );
  }
  return payload.data;
}

const money = new Intl.NumberFormat("en-UG", {
  style: "currency",
  currency: "UGX",
  maximumFractionDigits: 0,
});

const statusCopy: Record<DonationStatus, { heading: string; detail: string }> = {
  PENDING: {
    heading: "We’re confirming your donation.",
    detail:
      "Pesapal has not confirmed the final result yet. Check again in a moment before starting another payment.",
  },
  COMPLETED: {
    heading: "Thank you for supporting AI learning.",
    detail: "Your donation has been confirmed by Pesapal.",
  },
  FAILED: {
    heading: "The payment was not completed.",
    detail:
      "Pesapal did not confirm a completed donation. You can return to support and try again.",
  },
  REVERSED: {
    heading: "The payment was reversed.",
    detail:
      "Pesapal reported that this donation was reversed. Contact the Academy operator if this was unexpected.",
  },
};

export function DonationResult() {
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(true);

  const refresh = useCallback(async () => {
    setBusy(true);
    setError("");
    try {
      setResult(await fetchDonationResult());
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Donation status could not be loaded.",
      );
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchDonationResult(controller.signal)
      .then(setResult)
      .catch((cause: unknown) => {
        if (cause instanceof Error && cause.name === "AbortError") return;
        setError(
          cause instanceof Error
            ? cause.message
            : "Donation status could not be loaded.",
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setBusy(false);
      });
    return () => controller.abort();
  }, []);

  return (
    <main className="donation-result-page">
      <section className="donation-result-card" aria-live="polite">
        <p className="section-kicker">Donation status</p>
        {result ? (
          <>
            <span className={`donation-status-mark donation-status-${result.status.toLowerCase()}`} aria-hidden="true">
              {result.status === "COMPLETED" ? "✓" : result.status === "PENDING" ? "…" : "!"}
            </span>
            <h1>{statusCopy[result.status].heading}</h1>
            <p>{statusCopy[result.status].detail}</p>
            <p className="donation-result-amount">
              {money.format(result.amount)}
            </p>
            {result.verificationUnavailable && (
              <p className="donation-result-warning" role="status">
                Pesapal’s status check is temporarily unavailable. This donation
                remains pending until verified.
              </p>
            )}
          </>
        ) : (
          <>
            <h1>{busy ? "Checking your donation…" : "Donation status unavailable"}</h1>
            {error && <p className="form-message" role="alert">{error}</p>}
          </>
        )}
        <div className="donation-result-actions">
          <button className="outline-button" type="button" onClick={refresh} disabled={busy}>
            <RefreshCw size={16} aria-hidden="true" />
            {busy ? "Checking…" : "Refresh status"}
          </button>
          <Link className="primary-button" href="/support">Return to support</Link>
        </div>
      </section>
    </main>
  );
}
