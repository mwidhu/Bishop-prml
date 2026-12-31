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
    title: "Mathematical Foundations",
    description:
      "Linear algebra and calculus for understanding how learning algorithms represent and transform data.",
    meta: "12 lessons",
    icon: Sigma,
  },
  {
    number: "02",
    title: "Probability & Statistics",
    description:
      "Build rigorous intuition for uncertainty, distributions, estimation and Bayesian reasoning.",
    meta: "18 lessons",
    icon: ChartNoAxesCombined,
  },
  {
    number: "03",
    title: "Linear Models",
    description:
      "Derive regression and classification methods from first principles and examine their geometry.",
    meta: "15 lessons",
    icon: CircleDot,
  },
];

const methodology = [
  {
    number: "01",
    title: "Reason mathematically",
    description:
      "Understand assumptions and derivations before committing them to code.",
  },
  {
    number: "02",
    title: "Visualize the model",
    description:
      "Manipulate parameters and observe probability, geometry and uncertainty.",
  },
  {
    number: "03",
    title: "Experiment computationally",
    description:
      "Carry concepts into controlled implementations in the external laboratory.",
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
              <span /> Pattern Recognition &amp; Machine Learning
            </p>
            <h1>
              Understand the
              <br />
              <span>Mathematics.</span>
            </h1>
            <p className="hero-lede">
              Explore the algorithms. Build intelligent systems through
              mathematical reasoning, visual exploration and practical
              experimentation.
            </p>
            <div className="hero-actions">
              <Link className="primary-button" href="/courses">
                Explore learning paths
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <Link className="secondary-button" href="/laboratories">
                Enter the laboratory
                <ArrowUpRight size={17} aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="science-panel" aria-label="Gaussian mixture visualization">
            <div className="panel-toolbar">
              <span className="panel-status">
                <span /> Interactive model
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
                <span>Components</span>
                <strong>02</strong>
              </div>
              <div>
                <span>Log likelihood</span>
                <strong>-1.284</strong>
              </div>
              <div>
                <span>Convergence</span>
                <strong className="converged">98.4%</strong>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="trust-strip" aria-label="Platform statistics">
        <div className="trust-shell">
          <div><strong>12</strong><span>Learning paths</span></div>
          <div><strong>Original</strong><span>Technical explanations</span></div>
          <div><strong>Interactive</strong><span>Mathematical models</span></div>
          <div><strong>Connected</strong><span>PRML laboratory</span></div>
        </div>
      </section>

      <section className="section paths-section">
        <div className="section-shell">
          <div className="section-heading">
            <div>
              <p className="section-kicker">Curriculum</p>
              <h2>Follow a structured learning path</h2>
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
            <p className="section-kicker">Learning methodology</p>
            <h2>From understanding to implementation</h2>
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
            <p className="section-kicker">Interactive mathematics</p>
            <h2>Move beyond static equations</h2>
            <p>
              Change parameters, observe distributions and develop precise
              intuition for the assumptions behind machine-learning models.
            </p>
            <Link className="outline-button" href="/explore">
              Open exploration environment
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
            <h2>Extend theory into working experiments</h2>
            <p>
              Move into independently deployed implementations for training,
              evaluating and exploring machine-learning systems.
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

      <section className="cta-section">
        <div className="cta-shell">
          <div>
            <p className="section-kicker">Begin with foundations</p>
            <h2>Build understanding that compounds.</h2>
          </div>
          <Link className="primary-button" href="/courses">
            Start learning
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </main>
  );
}
