"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Menu } from "lucide-react";
import { signOut as authSignOut } from "next-auth/react";

const navigation = [
  { label: "Learning Paths", href: "/courses" },
  { label: "Explore", href: "/explore" },
  { label: "Laboratory", href: "/laboratories" },
  { label: "Projects", href: "/projects" },
];

type CurrentUser = {
  name: string;
  email: string;
  googleLinked: boolean;
};

type CurrentUserResponse = {
  data?: { user: CurrentUser | null };
};

const AUTH_CHANGE_EVENT = "bishop-auth-change";

export function announceAuthChange() {
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
}

function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => Array.from(part)[0] ?? "")
    .join("")
    .toLocaleUpperCase();
}

export function Header() {
  const router = useRouter();
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [authLoaded, setAuthLoaded] = useState(false);
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    let active = true;
    async function refreshUser() {
      try {
        const response = await fetch("/api/auth/me", { cache: "no-store" });
        const result = (await response.json()) as CurrentUserResponse;
        if (!response.ok || !result.data) {
          throw new Error("Could not load the current account.");
        }
        if (active) {
          setUser(result.data.user);
          setAuthError("");
        }
      } catch {
        if (active) setAuthError("Account status could not be refreshed.");
      } finally {
        if (active) setAuthLoaded(true);
      }
    }

    void refreshUser();
    window.addEventListener(AUTH_CHANGE_EVENT, refreshUser);
    return () => {
      active = false;
      window.removeEventListener(AUTH_CHANGE_EVENT, refreshUser);
    };
  }, []);

  async function signOut() {
    setAuthError("");
    try {
      await authSignOut({ redirect: false });
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (!response.ok) {
        throw new Error("Could not sign out. Please try again.");
      }
      setUser(null);
      announceAuthChange();
      router.refresh();
    } catch (error) {
      setAuthError(
        error instanceof Error ? error.message : "Could not sign out.",
      );
    }
  }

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
          {authLoaded && user ? (
            <>
              <Link className="account-link" href="/dashboard">
                <span className="account-avatar" aria-hidden="true">
                  {initials(user.name)}
                </span>
                <span className="account-name">{user.name}</span>
              </Link>
              <button className="sign-out" onClick={signOut} type="button">
                Sign out
              </button>
            </>
          ) : authLoaded ? (
            <>
              <Link className="sign-in" href="/login">
                Sign in
              </Link>
              <Link className="nav-cta" href="/register">
                Start understanding AI
                <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
            </>
          ) : null}
        </div>

        <details className="mobile-menu">
          <summary aria-label="Open navigation">
            {authLoaded && user && (
              <span className="account-avatar" aria-hidden="true">
                {initials(user.name)}
              </span>
            )}
            <Menu size={22} aria-hidden="true" />
          </summary>
          <nav aria-label="Mobile navigation">
            {navigation.map((item) => (
              <Link key={item.href} href={item.href}>
                {item.label}
              </Link>
            ))}
            {authLoaded && user ? (
              <>
                <div className="mobile-account">
                  <span className="account-avatar" aria-hidden="true">
                    {initials(user.name)}
                  </span>
                  <span>
                    <strong>{user.name}</strong>
                    <small>{user.email}</small>
                  </span>
                </div>
                <Link href="/dashboard">Dashboard</Link>
                <button className="mobile-sign-out" onClick={signOut} type="button">
                  Sign out
                </button>
              </>
            ) : authLoaded ? (
              <Link href="/login">Sign in</Link>
            ) : null}
            {authError && (
              <p className="mobile-auth-error" role="status">
                {authError}
              </p>
            )}
          </nav>
        </details>
      </div>
    </header>
  );
}
