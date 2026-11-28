"use client";

import { useActionState, useState } from "react";
import { sendLoginLink } from "@/app/(auth)/actions";

// "Email me a login link": a one-click login with no password.
export function EmailLinkForm({ next }: { next: string }) {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(sendLoginLink, undefined);

  if (state?.message) {
    return (
      <p role="status" className="rounded-2xl bg-lime/40 px-4 py-3 text-sm">
        {state.message}
      </p>
    );
  }

  if (!open) {
    return (
      <button type="button" className="btn-secondary w-full" onClick={() => setOpen(true)}>
        <span aria-hidden>✉️</span> Email me a login link
      </button>
    );
  }

  return (
    <form action={formAction} className="space-y-3 rounded-3xl bg-paper p-5">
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
        <p role="alert" className="text-sm text-[#8a2e18]">
          {state.error}
        </p>
      )}
      <button type="submit" className="btn-primary w-full" disabled={pending}>
        {pending ? "Sending…" : "Send me the link"}
      </button>
    </form>
  );
}
