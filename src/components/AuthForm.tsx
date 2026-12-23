"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { AuthFormState } from "@/app/(auth)/actions";
import { useEmbedded } from "@/lib/use-embedded";

type Props = {
  action: (state: AuthFormState, formData: FormData) => Promise<AuthFormState>;
  next?: string;
  // Show a small "Email me a login link instead" link (login page only).
  emailLinkOption?: boolean;
};

// Email + password login form. There is no public sign-up: accounts are made
// on the Members page.
export function AuthForm({ action, next, emailLinkOption }: Props) {
  const [state, formAction, pending] = useActionState(action, undefined);
  const embedded = useEmbedded();
  // Inside another website, open links and the login itself in the full window.
  const target = embedded ? "_top" : undefined;
  const formProps = embedded
    ? { action: "/auth/login", method: "post", target }
    : { action: formAction };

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
      <form key={embedded ? "embedded" : "page"} {...formProps} className="space-y-4">
        {next && <input type="hidden" name="next" value={next} />}

        <label className="field">
          <span>Email</span>
          <input name="email" type="email" autoComplete="email" required />
        </label>

        <label className="field">
          <span className="flex items-baseline justify-between">
            Password
            <Link href="/forgot-password" target={target} className="text-sm font-medium text-muted hover:text-ink hover:underline">
              Forgot password?
            </Link>
          </span>
          <input
            name="password"
            type="password"
            autoComplete="current-password"
            required
          />
        </label>

        {state?.error && (
          <p role="alert" className="rounded-xl bg-coral/15 px-4 py-3 text-sm text-[#8a2e18]">
            {state.error}
          </p>
        )}

        <button type="submit" className="btn-primary w-full" disabled={pending}>
          {pending ? "Please wait…" : "Log in"}
        </button>
      </form>

      {emailLinkOption && (
        <p className="mt-4 text-center text-sm">
          <Link
            href={next && next !== "/dashboard" ? `/login/email-link?next=${encodeURIComponent(next)}` : "/login/email-link"}
            target={target}
            className="font-medium text-muted hover:text-ink hover:underline"
          >
            Email me a login link instead
          </Link>
        </p>
      )}

      <p className="mt-6 text-center text-sm text-muted">
        No login yet? You&apos;ll get one by email when you join the course.
      </p>
    </div>
  );
}
