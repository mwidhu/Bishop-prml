import type { Metadata } from "next";
import { BookOpenCheck, FlaskConical, Sigma } from "lucide-react";
import { DonationForm } from "@/components/payments/donation-form";

export const metadata: Metadata = {
  title: "Support AI Learning — Bishop PRML Academy",
  description:
    "Make a voluntary contribution to support open AI learning and practical education.",
};

const waysToHelp = [
  {
    icon: BookOpenCheck,
    title: "Keep learning open",
    description:
      "Support accessible foundations for understanding artificial intelligence.",
  },
  {
    icon: Sigma,
    title: "Make the mathematics clearer",
    description:
      "Help develop visual explanations for the ideas behind machine learning.",
  },
  {
    icon: FlaskConical,
    title: "Encourage practical exploration",
    description:
      "Support hands-on learning materials and experiments for curious learners.",
  },
];

export default function SupportPage() {
  return (
    <main className="support-page">
      <div className="support-shell">
        <section className="support-story">
          <p className="section-kicker">Support the Academy</p>
          <h1>Help keep AI learning open.</h1>
          <p className="support-lede">
            AI is shaping everyone’s future. A voluntary contribution helps
            sustain a place where anyone can explore how it works, question its
            decisions, and learn by building.
          </p>
          <p className="support-assurance">
            One-time donation · Ugandan shillings · No account required
          </p>
          <div className="support-impact-list">
            {waysToHelp.map(({ icon: Icon, title, description }) => (
              <article key={title}>
                <span className="support-impact-icon">
                  <Icon size={20} aria-hidden="true" />
                </span>
                <div>
                  <h2>{title}</h2>
                  <p>{description}</p>
                </div>
              </article>
            ))}
          </div>
          <p className="support-voluntary">
            Giving is entirely voluntary. All current published courses remain
            free, whether or not you donate.
          </p>
        </section>
        <aside className="donation-card" aria-labelledby="donation-form-title">
          <p className="section-kicker">Make a contribution</p>
          <h2 id="donation-form-title">Choose your amount</h2>
          <p>Every contribution is appreciated. Select an amount that works for you.</p>
          <DonationForm />
        </aside>
      </div>
    </main>
  );
}
