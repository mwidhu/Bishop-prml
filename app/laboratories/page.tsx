import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, FlaskConical } from "lucide-react";

export const metadata: Metadata = {
  title: "PRML Laboratory — Bishop PRML Academy",
  description:
    "Explore practical experiments in probability, machine learning and pattern recognition.",
};

const topics = [
  {
    number: "01",
    title: "Probability & distributions",
    description:
      "Reason about uncertainty, likelihood and the distributions used to model data.",
  },
  {
    number: "02",
    title: "Linear models",
    description:
      "Explore regression and classification by changing data and model assumptions.",
  },
  {
    number: "03",
    title: "Neural networks",
    description:
      "Build intuition for layers, parameters, activations and learning from examples.",
  },
];

function laboratoryUrl() {
  const value = process.env.NEXT_PUBLIC_PRML_LAB_URL;
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:"
      ? url.href
      : null;
  } catch {
    return null;
  }
}

export default function LaboratoriesPage() {
  const url = laboratoryUrl();

  return (
    <main className="learning-page">
      <div className="learning-shell">
        <p className="section-kicker">PRML Laboratory</p>
        <h1>Move from understanding to experimentation.</h1>
        <p className="learning-lede">
          Mathematical ideas become clearer when you can test them. The
          laboratory is a separate interactive environment for exploring
          models, data and their behavior.
        </p>
        <section className="laboratory-launch">
          <span className="learning-icon" aria-hidden="true">
            <FlaskConical size={22} />
          </span>
          <div>
            <h2>Open the PRML Laboratory</h2>
            <p>
              {url
                ? "Continue to the separately deployed laboratory."
                : "The laboratory URL has not been configured for this deployment yet."}
            </p>
          </div>
          {url ? (
            <a
              className="primary-button"
              href={url}
              target="_blank"
              rel="noreferrer"
            >
              Open laboratory <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          ) : (
            <Link className="outline-button" href="/explore">
              Try the math explorer
            </Link>
          )}
        </section>
        <h2 className="learning-section-title">Areas to explore</h2>
        <div className="learning-topic-grid">
          {topics.map((topic) => (
            <article className="learning-topic" key={topic.number}>
              <span>{topic.number}</span>
              <h3>{topic.title}</h3>
              <p>{topic.description}</p>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
