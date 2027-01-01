import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Binary,
  Blocks,
  ChartNoAxesCombined,
  CircleDot,
  FlaskConical,
  Sigma,
  Waypoints,
} from "lucide-react";

const learningPaths = [
  {
    number: "01",
    title: "Understand AI",
    description:
      "Discover artificial intelligence, its history, capabilities, limitations and applications.",
    meta: "Start with the essentials",
    icon: CircleDot,
  },
  {
    number: "02",
    title: "Understand How Machines Learn",
    description:
      "Explore data, algorithms, probability, statistics and the principles of machine learning.",
    meta: "Explore how learning works",
    icon: ChartNoAxesCombined,
  },
  {
    number: "03",
    title: "Understand the Mathematics",
    description:
      "Discover the mathematical foundations behind intelligent systems.",
    meta: "Build your foundations",
    icon: Sigma,
  },
  {
    number: "04",
    title: "Build Intelligent Systems",
    description:
      "Move from theory into practical experiments, programming and machine-learning applications.",
    meta: "Put ideas into practice",
    icon: Waypoints,
  },
];

const methodology = [
  {
    number: "01",
    title: "Explore the ideas",
    description:
      "Interactive mathematical demonstrations make abstract concepts easier to see and question.",
  },
  {
    number: "02",
    title: "Experiment with algorithms",
    description:
      "Explore how machine-learning algorithms behave as data and assumptions change.",
  },
  {
    number: "03",
    title: "Build understanding",
    description:
      "Take your learning into practical experiments with the PRML Laboratory.",
  },
];

export default function Home() {
  return (
    <main>
      <section className="hero">
        <div className="hero-grid" aria-hidden="true" />
        <div className="hero-orb hero-orb-one" aria-hidden="true" />
        <div className="hero-orb hero-orb-two" aria-hidden="true" />

        <div className="hero-shell">
          <div className="hero-copy">
            <p className="eyebrow">
              <span /> Bishop PRML Academy
            </p>
            <h1>
              Don&apos;t just live
              <br />
              in the AI generation.
              <br />
              <span>Understand it.</span>
            </h1>
            <p className="hero-lede">
              Artificial intelligence is transforming how we learn, work,
              communicate and solve problems. Understanding it should be
              accessible to everyone—not only scientists and software
              engineers.
            </p>
            <div className="hero-actions">
              <Link className="primary-button" href="/courses">
                Start Understanding AI
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <Link className="secondary-button" href="/laboratories">
                Explore Learning Paths
                <ArrowUpRight size={17} aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="science-panel" aria-label="Illustration of a Gaussian mixture model">
            <div className="panel-toolbar">
              <span className="panel-status">
                <span /> Model visualization
              </span>
              <span>GAUSSIAN MIXTURE / 2D</span>
            </div>
            <div className="plot-area">
              <svg
                viewBox="0 0 620 390"
                role="img"
                aria-label="Two clusters with a learned decision boundary"
              >
                <defs>
                  <linearGradient id="curveFill" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#55a1ff" stopOpacity=".12" />
                    <stop offset="100%" stopColor="#8a64ff" stopOpacity=".03" />
                  </linearGradient>
                  <filter id="glow">
                    <feGaussianBlur stdDeviation="3" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>
                <g className="plot-grid">
                  {[0, 1, 2, 3, 4, 5].map((line) => (
                    <line
                      key={`x${line}`}
                      x1={line * 124}
                      y1="20"
                      x2={line * 124}
                      y2="360"
                    />
                  ))}
                  {[0, 1, 2, 3, 4, 5, 6].map((line) => (
                    <line
                      key={`y${line}`}
                      x1="20"
                      y1={line * 57 + 20}
                      x2="600"
                      y2={line * 57 + 20}
                    />
                  ))}
                </g>
                <path
                  d="M 92 306 C 150 270, 204 250, 260 210 C 330 160, 400 120, 510 76"
                  fill="none"
                  stroke="#78aaff"
                  strokeWidth="2"
                  strokeDasharray="7 7"
                  filter="url(#glow)"
                />
                <g className="cluster-one">
                  {[
                    [112, 268],
                    [138, 246],
                    [170, 278],
                    [205, 232],
                    [226, 260],
                    [148, 300],
                    [184, 214],
                    [244, 224],
                    [118, 224],
                    [256, 286],
                  ].map(([cx, cy], index) => (
                    <circle key={index} cx={cx} cy={cy} r="5" />
                  ))}
                </g>
                <g className="cluster-two">
                  {[
                    [356, 132],
                    [390, 108],
                    [420, 146],
                    [452, 92],
                    [484, 126],
                    [520, 74],
                    [368, 172],
                    [438, 178],
                    [498, 164],
                    [548, 112],
                  ].map(([cx, cy], index) => (
                    <circle key={index} cx={cx} cy={cy} r="5" />
                  ))}
                </g>
                <ellipse
                  cx="188"
                  cy="258"
                  rx="82"
                  ry="70"
                  fill="url(#curveFill)"
                  stroke="#55a1ff"
                  strokeOpacity=".28"
                />
                <ellipse
                  cx="448"
                  cy="128"
                  rx="104"
                  ry="78"
                  fill="none"
                  stroke="#a47cff"
                  strokeOpacity=".28"
                />
              </svg>
              <div className="plot-equation">
                <span>p(x)</span>
                <strong>= Σ πₖ𝒩(x | μₖ, Σₖ)</strong>
              </div>
            </div>
            <div className="panel-footer">
              <div>
                <span>Data groups</span>
                <strong>02</strong>
              </div>
              <div>
                <span>Model</span>
                <strong>Mixture</strong>
              </div>
              <div>
                <span>Boundary</span>
                <strong className="converged">Learned</strong>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="trust-strip" aria-labelledby="why-ai-matters">
        <div className="trust-shell">
          <div className="trust-intro">
            <p className="section-kicker">Why understanding AI matters</p>
            <h2 id="why-ai-matters">
              AI literacy is becoming essential to participating in the modern
              world.
            </h2>
          </div>
          <div className="trust-statement">
            <strong>Everyone deserves the opportunity to understand it.</strong>
            <span>
              Just as literacy opened doors to knowledge and opportunity, AI
              literacy helps people engage with the technology shaping their
              future.
            </span>
          </div>
        </div>
      </section>

      <section className="section paths-section">
        <div className="section-shell">
          <div className="section-heading">
            <div>
              <p className="section-kicker">Your journey into artificial intelligence</p>
              <h2>From understanding to building</h2>
            </div>
            <Link className="text-link" href="/courses">
              View all paths <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <div className="path-grid">
            {learningPaths.map((path) => {
              const Icon = path.icon;
              return (
                <article className="path-card" key={path.title}>
                  <div className="path-card-top">
                    <span>{path.number}</span>
                    <Icon size={22} strokeWidth={1.6} aria-hidden="true" />
                  </div>
                  <h3>{path.title}</h3>
                  <p>{path.description}</p>
                  <div className="path-card-bottom">
                    <span>{path.meta}</span>
                    <Link href="/courses" aria-label={`Explore ${path.title}`}>
                      <ArrowUpRight size={17} aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section methodology-section">
        <div className="section-shell">
          <div className="method-heading">
            <p className="section-kicker">From knowledge to creation</p>
            <h2>Understanding is only the beginning.</h2>
            <p className="method-intro">
              Explore interactive mathematical demonstrations, experiment
              with machine-learning algorithms and grow your understanding
              through practical exploration.
            </p>
          </div>
          <div className="method-grid">
            {methodology.map((item) => (
              <article key={item.number}>
                <span>{item.number}</span>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section explore-section">
        <div className="section-shell explore-shell">
          <div className="explore-copy">
            <p className="section-kicker">See the ideas behind AI</p>
            <h2>Make abstract ideas visible.</h2>
            <p>
              Discover how machines learn, explore the mathematics behind
              intelligent systems and build intuition by seeing models in
              action.
            </p>
            <Link className="outline-button" href="/explore">
              Explore interactive mathematics
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
          <div className="distribution-card">
            <div className="distribution-toolbar">
              <span>Normal distribution</span>
              <span>μ 0.0 &nbsp; σ 1.0</span>
            </div>
            <svg viewBox="0 0 560 300" role="img" aria-label="Normal distribution curve">
              <g className="distribution-grid">
                {[0, 1, 2, 3, 4, 5, 6].map((line) => (
                  <line
                    key={`v${line}`}
                    x1={line * 90 + 20}
                    y1="20"
                    x2={line * 90 + 20}
                    y2="250"
                  />
                ))}
                {[0, 1, 2, 3, 4].map((line) => (
                  <line
                    key={`h${line}`}
                    x1="20"
                    y1={line * 58 + 18}
                    x2="540"
                    y2={line * 58 + 18}
                  />
                ))}
              </g>
              <path
                d="M20 245 C80 244, 120 238, 160 205 C205 168, 228 56, 280 52 C332 56, 355 168, 400 205 C440 238, 480 244, 540 245"
                fill="none"
                stroke="#66a0ff"
                strokeWidth="4"
              />
              <path
                d="M20 245 C80 244, 120 238, 160 205 C205 168, 228 56, 280 52 C332 56, 355 168, 400 205 C440 238, 480 244, 540 245 L540 250 L20 250 Z"
                fill="#66a0ff"
                fillOpacity=".08"
              />
              <line
                x1="280"
                y1="52"
                x2="280"
                y2="250"
                stroke="#9a7aff"
                strokeDasharray="5 5"
              />
            </svg>
            <div className="distribution-equation">
              <span>𝒩(x | μ, σ²)</span>
              <strong>evidence density</strong>
            </div>
          </div>
        </div>
      </section>

      <section className="section laboratory-section">
        <div className="section-shell lab-shell">
          <div className="lab-icon" aria-hidden="true">
            <FlaskConical size={28} strokeWidth={1.5} />
          </div>
          <div className="lab-copy">
            <p className="section-kicker">PRML Laboratory</p>
            <h2>Take your understanding into practice.</h2>
            <p>
              Experiment with machine-learning algorithms and build your
              understanding through practical programming and applications.
            </p>
          </div>
          <div className="lab-tools" aria-label="Laboratory areas">
            <span><Binary size={16} /> Neural networks</span>
            <span><Blocks size={16} /> Graphical models</span>
            <span><BarChart3 size={16} /> Dataset analysis</span>
            <span><Waypoints size={16} /> Bayesian learning</span>
          </div>
          <Link className="primary-button" href="/laboratories">
            Explore the laboratory
            <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </section>

      <section className="support-home-section">
        <div className="section-shell support-home-shell">
          <div className="support-home-copy">
            <p className="section-kicker">Keep AI learning open</p>
            <h2>Help more people understand the technology shaping our future.</h2>
            <p>
              Your voluntary support helps sustain free learning materials,
              visual explanations and practical exploration for curious minds.
            </p>
          </div>
          <Link className="support-home-button" href="/support">
            Support the Academy
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </section>

      <section className="cta-section">
        <div className="cta-shell">
          <div>
            <p className="section-kicker">Our vision</p>
            <h2>
              Understand the technology. Question its decisions. Shape its
              future.
            </h2>
            <p className="vision-copy">
              A world where people are not merely consumers of artificial
              intelligence, but informed participants in its development and
              application.
            </p>
          </div>
          <Link className="primary-button" href="/courses">
            Start Understanding AI
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </main>
  );
}
