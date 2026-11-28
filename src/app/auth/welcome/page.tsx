"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/browser";
import { safeNextPath } from "@/lib/redirect";
import { Logo } from "@/components/Logo";

// Invite and "set your password" emails sent from the Members page land here.
// Those links carry the login details after a "#" in the address, which only
// the browser can read, so this page logs the person in and then sends them
// on to choose their password.
export default function WelcomePage() {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.slice(1));
    const next = safeNextPath(new URLSearchParams(window.location.search).get("next"), "/reset-password");
    const access_token = hash.get("access_token");
    const refresh_token = hash.get("refresh_token");
    if (!access_token || !refresh_token) {
      setFailed(true);
      return;
    }
    createClient()
      .auth.setSession({ access_token, refresh_token })
      .then(({ error }) => {
        if (error) setFailed(true);
        // A full page load, so the server sees the new login.
        else window.location.replace(next);
      });
  }, []);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-background px-4 text-center">
      <Logo className="text-2xl" />
      {failed ? (
        <div className="card max-w-md">
          <h1 className="text-2xl font-extrabold tracking-tight">This link has expired</h1>
          <p className="mt-2 text-muted">
            Links in our emails only work once and for a limited time. Ask us for a new
            invite, or set a password yourself:
          </p>
          <Link href="/forgot-password" className="btn-primary mt-6">
            Get a new link
          </Link>
        </div>
      ) : (
        <p className="hand text-2xl text-muted">logging you in…</p>
      )}
    </main>
  );
}
