"use client";

import { useActionState, useState } from "react";
import { sendLoginLink } from "@/app/(auth)/actions";

// "Email me a login link": a one-click login with no password.
export function EmailLinkForm({ next }: { next: string }) {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(sendLoginLink, undefined);

  if (state?.message) {
    return (
      <p role="status" className="rounded-lg bg-accent-soft p-3 text-sm">
        {state.message}
      </p>
    );
  }

  if (!open) {
    return (
      <button type="button" className="btn-secondary w-full" onClick={() => setOpen(true)}>
        Email me a login link
      </button>
    );
  }

  return (
    <form action={formAction} className="space-y-3 rounded-lg border border-border p-4">
      <input type="hidden" name="next" value={next} />
      <label className="field">
        <span>Email</span>
        <input name="email" type="email" autoComplete="email" required autoFocus />
      </label>
      <p className="text-xs text-muted">
        We&apos;ll email you a link that logs you in, no password needed. New here? It
        creates your account too.
      </p>
      {state?.error && (
        <p role="alert" className="text-sm text-red-700 dark:text-red-400">
          {state.error}
        </p>
      )}
      <button type="submit" className="btn-primary w-full" disabled={pending}>
        {pending ? "Sending…" : "Send me the link"}
      </button>
    </form>
  );
}
