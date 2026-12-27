import { Suspense } from "react";
import LoginForm from "./login-form";

export default function LoginPage() {
  return (
    <main className="shell" style={{ paddingTop: 70 }}>
      <section className="panel" style={{ maxWidth: 470, margin: "0 auto" }}>
        <div className="brand">INKWECHAM<small>SECURE WORKSPACE ACCESS</small></div>
        <h1 style={{ font: "800 30px Manrope", color: "var(--navy)", margin: "28px 0 8px" }}>Sign in</h1>
        <p style={{ color: "var(--muted)" }}>Access your protected business workspace.</p>
        <Suspense fallback={<p className="muted" role="status">Loading secure sign-in…</p>}>
          <LoginForm />
        </Suspense>
      </section>
    </main>
  );
}
