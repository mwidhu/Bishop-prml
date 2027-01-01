"use client";

import { useEffect, useState } from "react";

type AdminPayment = {
  id: string;
  donor: { name: string; email: string };
  merchantReference: string;
  orderTrackingId: string | null;
  amount: number;
  currency: "UGX";
  paymentMethod: string | null;
  status: string;
  createdAt: string;
  completedAt: string | null;
};
type ApiResult = {
  data?: AdminPayment[];
  error?: { message?: string };
};

const money = new Intl.NumberFormat("en-UG", {
  style: "currency",
  currency: "UGX",
  maximumFractionDigits: 0,
});

export function AdminPayments() {
  const [payments, setPayments] = useState<AdminPayment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/admin/payments", {
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        const result = (await response.json()) as ApiResult;
        if (!response.ok) {
          throw new Error(result.error?.message ?? "Donations could not be loaded.");
        }
        setPayments(result.data ?? []);
      })
      .catch((cause: unknown) => {
        if (cause instanceof Error && cause.name === "AbortError") return;
        setError(
          cause instanceof Error ? cause.message : "Donations could not be loaded.",
        );
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, []);

  return (
    <main className="admin-payments-page">
      <div className="admin-payments-shell">
        <p className="section-kicker">Administration</p>
        <h1>Donation payments</h1>
        <p className="catalog-intro">
          Reconciled Pesapal donations. Payment account details are not shown.
        </p>
        {loading ? (
          <p role="status">Loading donation records…</p>
        ) : error ? (
          <p className="form-message" role="alert">{error}</p>
        ) : payments.length ? (
          <div className="admin-payments-table-wrap">
            <table className="admin-payments-table">
              <thead>
                <tr>
                  <th>Donor</th>
                  <th>Reference</th>
                  <th>Tracking ID</th>
                  <th>Amount</th>
                  <th>Method</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((payment) => (
                  <tr key={payment.id}>
                    <td>
                      <strong>{payment.donor.name}</strong>
                      {payment.donor.email && <small>{payment.donor.email}</small>}
                    </td>
                    <td>{payment.merchantReference}</td>
                    <td>{payment.orderTrackingId ?? "—"}</td>
                    <td>{money.format(payment.amount)}</td>
                    <td>{payment.paymentMethod ?? "—"}</td>
                    <td><span className={`admin-payment-status status-${payment.status.toLowerCase()}`}>{payment.status}</span></td>
                    <td>{new Date(payment.createdAt).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="catalog-empty">No donation payments have been recorded yet.</p>
        )}
      </div>
    </main>
  );
}
