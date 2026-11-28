"use client";

import { useActionState } from "react";
import { sendLoginLink } from "@/app/(auth)/actions";

// "Email me a login link": a one-click login with no password.
export function EmailLinkForm({ next }: { next: string }) {
  const [state, formAction, pending] = useActionState(sendLoginLink, undefined);

  if (state?.message) {
    return (
      <p role="status" className="rounded-2xl bg-lime/40 px-4 py-3">
        {state.message}
      </p>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <label className="field">
        <span>Email</span>
        <input name="email" type="email" autoComplete="email" required autoFocus />
      </label>
      {state?.error && (
        <p role="alert" className="rounded-xl bg-coral/15 px-4 py-3 text-sm text-[#8a2e18]">
          {state.error}
        </p>
      )}
      <button type="submit" className="btn-primary w-full" disabled={pending}>
        {pending ? "Sending…" : "Email me a login link"}
      </button>
    </form>
  );
}
