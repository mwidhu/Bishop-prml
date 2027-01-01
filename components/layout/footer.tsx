import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-shell">
        <div className="footer-brand">
          <Link className="brand" href="/" aria-label="Bishop PRML Academy home">
            <span className="brand-mark" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
            <span className="brand-copy">
              <strong>Bishop</strong>
              <small>PRML Academy</small>
            </span>
          </Link>
          <p>Understand the technology shaping our future.</p>
        </div>
        <div className="footer-links">
          <div>
            <h2>Learn</h2>
            <Link href="/courses">Learning paths</Link>
            <Link href="/explore">Interactive mathematics</Link>
            <Link href="/projects">Projects</Link>
          </div>
          <div>
            <h2>Platform</h2>
            <Link href="/laboratories">Laboratory</Link>
            <Link href="/dashboard">Dashboard</Link>
            <Link href="/about">About</Link>
            <Link href="/support">Support the Academy</Link>
          </div>
          <div>
            <h2>Reference</h2>
            <Link href="/pricing">Pricing</Link>
            <a
              href="https://www.microsoft.com/en-us/research/uploads/prod/2006/01/Bishop-Pattern-Recognition-and-Machine-Learning-2006.pdf"
              target="_blank"
              rel="noreferrer"
            >
              Bishop&apos;s PRML
              <ArrowUpRight size={13} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© 2026 Bishop PRML Academy</span>
        <span>Independent educational platform</span>
      </div>
    </footer>
  );
}
