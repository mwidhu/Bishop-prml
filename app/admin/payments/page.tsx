import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/security";
import { AdminPayments } from "@/components/payments/admin-payments";

async function AdminPaymentsContent() {
  await connection();
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") redirect("/dashboard");
  return <AdminPayments />;
}

export default function AdminPaymentsPage() {
  return (
    <Suspense
      fallback={<main className="admin-payments-page"><p role="status">Loading payments…</p></main>}
    >
      <AdminPaymentsContent />
    </Suspense>
  );
}
