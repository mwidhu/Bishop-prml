import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "About — Bishop PRML Academy",
  description:
    "Learn about Bishop PRML Academy's mission to make artificial intelligence understandable to everyone.",
};

const principles = [
  {
    number: "01",
    title: "Understand the technology",
    description:
      "Learn what AI is, how machine learning works, and where these systems are useful.",
  },
  {
    number: "02",
    title: "Question its decisions",
    description:
      "Build the mathematical and practical literacy to examine models, evidence and limitations.",
  },
  {
    number: "03",
    title: "Shape its future",
    description:
      "Become an informed participant in the development and application of intelligent systems.",
  },
];

export default function AboutPage() {
  return (
    <main className="learning-page">
      <div className="learning-shell">
        <p className="section-kicker">Our vision</p>
        <h1>AI understanding should belong to everyone.</h1>
        <p className="learning-lede">
          Artificial intelligence is transforming how we learn, work,
          communicate and solve problems. Understanding it should not be
          limited to scientists and software engineers.
        </p>
        <section className="about-statement">
          <p>
            Bishop PRML Academy exists to make the intelligence behind these
            technologies understandable. We help learners discover what AI is,
            how machines learn, the mathematics behind intelligent systems and
            the practical skills to build them.
          </p>
        </section>
        <h2 className="learning-section-title">What we believe</h2>
        <div className="learning-topic-grid">
          {principles.map((principle) => (
            <article className="learning-topic" key={principle.number}>
              <span>{principle.number}</span>
              <h3>{principle.title}</h3>
              <p>{principle.description}</p>
            </article>
          ))}
        </div>
        <section className="learning-next">
          <div>
            <p className="section-kicker">Start your journey</p>
            <h2>Understand the technology. Question its decisions.</h2>
          </div>
          <Link className="primary-button" href="/courses">
            Explore learning paths <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </section>
      </div>
    </main>
  );
}
