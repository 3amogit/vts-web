"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { AuthFormState } from "@/app/(auth)/actions";

type Props = {
  mode: "login" | "signup";
  action: (state: AuthFormState, formData: FormData) => Promise<AuthFormState>;
  next?: string;
  // Show a small "Email me a login link instead" link (login page only).
  emailLinkOption?: boolean;
};

// Email + password form for logging in or signing up.
export function AuthForm({ mode, action, next, emailLinkOption }: Props) {
  const [state, formAction, pending] = useActionState(action, undefined);
  const isSignup = mode === "signup";

  if (state?.message) {
    return (
      <div className="rounded-3xl bg-paper p-6 text-center">
        <p className="hand text-2xl">check your inbox ✉️</p>
        <p className="mt-2 text-muted">{state.message}</p>
      </div>
    );
  }

  return (
    <div>
      <form action={formAction} className="space-y-4">
        {next && <input type="hidden" name="next" value={next} />}

        <label className="field">
          <span>Email</span>
          <input name="email" type="email" autoComplete="email" required />
        </label>

        <label className="field">
          <span className="flex items-baseline justify-between">
            Password
            {!isSignup && (
              <Link href="/forgot-password" className="text-sm font-medium text-muted hover:text-ink hover:underline">
                Forgot password?
              </Link>
            )}
          </span>
          <input
            name="password"
            type="password"
            autoComplete={isSignup ? "new-password" : "current-password"}
            minLength={isSignup ? 8 : undefined}
            required
          />
        </label>

        {state?.error && (
          <p role="alert" className="rounded-xl bg-coral/15 px-4 py-3 text-sm text-[#8a2e18]">
            {state.error}
          </p>
        )}

        <button type="submit" className="btn-primary w-full" disabled={pending}>
          {pending ? "Please wait…" : isSignup ? "Create my account" : "Log in"}
        </button>
      </form>

      {emailLinkOption && (
        <p className="mt-4 text-center text-sm">
          <Link
            href={next && next !== "/dashboard" ? `/login/email-link?next=${encodeURIComponent(next)}` : "/login/email-link"}
            className="font-medium text-muted hover:text-ink hover:underline"
          >
            Email me a login link instead
          </Link>
        </p>
      )}

      <p className="mt-6 text-center text-sm text-muted">
        {isSignup ? (
          <>
            Already have an account?{" "}
            <Link href="/login" className="link text-ink">
              Log in
            </Link>
          </>
        ) : (
          <>
            New here?{" "}
            <Link href="/signup" className="link text-ink">
              Create an account
            </Link>
          </>
        )}
      </p>
    </div>
  );
}
