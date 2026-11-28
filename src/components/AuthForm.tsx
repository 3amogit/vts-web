"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { AuthFormState } from "@/app/(auth)/actions";

type Props = {
  mode: "login" | "signup";
  action: (state: AuthFormState, formData: FormData) => Promise<AuthFormState>;
  next?: string;
  hideTitle?: boolean;
};

export function AuthForm({ mode, action, next, hideTitle }: Props) {
  const [state, formAction, pending] = useActionState(action, undefined);
  const isSignup = mode === "signup";

  if (state?.message) {
    return (
      <div className="card text-center">
        <h1 className="text-2xl font-semibold">Check your email</h1>
        <p className="mt-3 text-muted">{state.message}</p>
      </div>
    );
  }

  return (
    <form action={formAction} className="card space-y-4">
      {!hideTitle && (
        <h1 className="text-2xl font-semibold">
          {isSignup ? "Create your account" : "Welcome back"}
        </h1>
      )}

      {next && <input type="hidden" name="next" value={next} />}

      {isSignup && (
        <label className="field">
          <span>Your first name</span>
          <input name="name" type="text" autoComplete="given-name" />
        </label>
      )}

      <label className="field">
        <span>Email</span>
        <input name="email" type="email" autoComplete="email" required />
      </label>

      <label className="field">
        <span>Password</span>
        <input
          name="password"
          type="password"
          autoComplete={isSignup ? "new-password" : "current-password"}
          minLength={isSignup ? 8 : undefined}
          required
        />
      </label>

      {state?.error && (
        <p role="alert" className="text-sm text-red-700 dark:text-red-400">
          {state.error}
        </p>
      )}

      <button type="submit" className="btn-primary w-full" disabled={pending}>
        {pending ? "Please wait…" : isSignup ? "Sign up" : "Log in"}
      </button>

      <p className="text-center text-sm text-muted">
        {isSignup ? (
          <>
            Already have an account? <Link href="/login" className="link">Log in</Link>
          </>
        ) : (
          <>
            New here? <Link href="/signup" className="link">Create an account</Link>
          </>
        )}
      </p>
    </form>
  );
}
