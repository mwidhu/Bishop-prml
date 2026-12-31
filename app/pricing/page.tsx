import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Pricing — Bishop PRML Academy",
  description:
    "Learn about access to Bishop PRML Academy learning materials.",
};

export default function PricingPage() {
  return (
    <main className="learning-page">
      <div className="learning-shell">
        <p className="section-kicker">Pricing</p>
        <h1>Learn at your own pace.</h1>
        <p className="learning-lede">
          Published learning materials are currently available without
          payment. There are no paid plans or payment flows enabled on the
          Academy.
        </p>
        <section className="pricing-card">
          <span className="pricing-label">Academy access</span>
          <h2>Free</h2>
          <p>
            Explore published courses, lessons and projects as the Academy
            grows.
          </p>
          <Link className="primary-button" href="/courses">
            Browse courses
          </Link>
        </section>
      </div>
    </main>
  );
}
