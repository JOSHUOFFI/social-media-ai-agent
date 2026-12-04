import type { ReactNode } from "react";
import Link from "next/link";

export function AuthShell({
  mode,
  children,
}: {
  mode: "sign-in" | "sign-up";
  children: ReactNode;
}) {
  const isSignIn = mode === "sign-in";

  return (
    <main className="auth-page">
      <section className="auth-story" aria-label="Socially introduction">
        <Link href="/" className="brand-lockup">
          <span className="brand-mark" aria-hidden="true">s</span>
          <span>socially</span>
        </Link>

        <div className="story-content">
          <span className="story-kicker">YOUR CREATIVE HQ</span>
          <h1>Make room for your best ideas.</h1>
          <p>Plan, create, and grow your social presence from one calm, focused workspace.</p>

          <div className="story-preview" aria-hidden="true">
            <div className="preview-topline"><span /><span /><span /></div>
            <div className="preview-heading"><span className="preview-avatar">S</span><span><b>Weekly content plan</b><small>Ready when you are</small></span><span className="preview-menu">•••</span></div>
            <div className="preview-grid"><span className="preview-tile tile-lilac">MON<b>01</b></span><span className="preview-tile tile-peach">TUE<b>02</b></span><span className="preview-tile tile-blue">WED<b>03</b></span></div>
            <div className="preview-footer"><span className="preview-check">✓</span><span>3 posts ready for this week</span><span className="preview-progress"><i /></span></div>
          </div>
        </div>

        <div className="story-footer"><span>Thoughtful tools for a more connected brand.</span><span>© 2026 Socially</span></div>
      </section>

      <section className="auth-panel">
        <div className="auth-mobile-brand"><span className="brand-mark" aria-hidden="true">s</span><span>socially</span></div>
        <div className="auth-card">
          <div className="auth-heading">
            <span className="auth-eyebrow">{isSignIn ? "WELCOME BACK" : "GET STARTED"}</span>
            <h2>{isSignIn ? "Sign in to your account" : "Create your account"}</h2>
            <p>{isSignIn ? "Pick up right where your ideas left off." : "Your next great post starts here."}</p>
          </div>
          {children}
          <p className="auth-switch">
            {isSignIn ? "New to Socially?" : "Already have an account?"}{" "}
            <Link href={isSignIn ? "/sign-up" : "/sign-in"}>{isSignIn ? "Create an account" : "Sign in"}</Link>
          </p>
        </div>
        <p className="panel-footer">A thoughtful space for your social presence.</p>
      </section>
    </main>
  );
}
