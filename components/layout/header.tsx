import Link from "next/link";
import { ArrowUpRight, Menu } from "lucide-react";

const navigation = [
  { label: "Learning Paths", href: "/courses" },
  { label: "Explore", href: "/explore" },
  { label: "Laboratory", href: "/laboratories" },
  { label: "Projects", href: "/projects" },
];

export function Header() {
  return (
    <header className="site-header">
      <div className="nav-shell">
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

        <nav className="desktop-nav" aria-label="Primary navigation">
          {navigation.map((item) => (
            <Link key={item.href} href={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="nav-actions">
          <Link className="sign-in" href="/dashboard">
            Sign in
          </Link>
          <Link className="nav-cta" href="/courses">
            Start understanding AI
            <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </div>

        <details className="mobile-menu">
          <summary aria-label="Open navigation">
            <Menu size={22} aria-hidden="true" />
          </summary>
          <nav aria-label="Mobile navigation">
            {navigation.map((item) => (
              <Link key={item.href} href={item.href}>
                {item.label}
              </Link>
            ))}
            <Link href="/dashboard">Sign in</Link>
          </nav>
        </details>
      </div>
    </header>
  );
}
