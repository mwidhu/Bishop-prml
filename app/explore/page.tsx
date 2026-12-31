import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { GaussianExplorer } from "@/components/explore/gaussian-explorer";

export const metadata: Metadata = {
  title: "Explore AI Mathematics — Bishop PRML Academy",
  description:
    "Explore the mathematical ideas behind machine learning with interactive demonstrations.",
};

export default function ExplorePage() {
  return (
    <main className="learning-page">
      <div className="learning-shell">
        <p className="section-kicker">Explore the ideas</p>
        <h1>Make the mathematics visible.</h1>
        <p className="learning-lede">
          Change a model&apos;s assumptions and observe what happens. Start
          with probability distributions, a core tool for describing
          uncertainty in machine learning.
        </p>
        <GaussianExplorer />
        <section className="learning-next">
          <div>
            <p className="section-kicker">Keep learning</p>
            <h2>Build the foundations behind intelligent systems.</h2>
          </div>
          <Link className="primary-button" href="/courses">
            Browse learning paths <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </section>
      </div>
    </main>
  );
}
