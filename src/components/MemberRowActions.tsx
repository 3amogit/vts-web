"use client";

import { useActionState, useState } from "react";
import { memberAction } from "@/app/(app)/admin/members/actions";

// "Email invite" and "Temporary password" buttons for one person on the list,
// plus the result (a temporary password is shown here once, then never again).
export function MemberRowActions({ email }: { email: string }) {
  const [state, formAction, pending] = useActionState(memberAction, undefined);
  const [copied, setCopied] = useState(false);

  return (
    <div className="mt-2">
      <form action={formAction} className="flex flex-wrap gap-2">
        <input type="hidden" name="email" value={email} />
        <button
          type="submit"
          name="do"
          value="invite"
          disabled={pending}
          className="rounded-full border border-border px-3 py-1 text-xs font-semibold hover:border-ink"
        >
          Email invite
        </button>
        <button
          type="submit"
          name="do"
          value="password"
          disabled={pending}
          className="rounded-full border border-border px-3 py-1 text-xs font-semibold hover:border-ink"
        >
          Temporary password
        </button>
        {pending && <span className="text-xs text-muted">Working…</span>}
      </form>

      {state?.password && (
        <div role="status" className="mt-3 rounded-2xl bg-lime/40 p-4 text-sm">
          <p className="font-semibold">Temporary password for {email}:</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <code className="rounded-lg bg-paper px-3 py-1.5 font-mono text-base tracking-wide">
              {state.password}
            </code>
            <button
              type="button"
              className="rounded-full bg-ink px-3 py-1.5 text-xs font-semibold text-paper"
              onClick={() => {
                navigator.clipboard?.writeText(state.password!);
                setCopied(true);
              }}
            >
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
          <p className="mt-2 text-muted">
            Send it to them privately. It&apos;s only shown now. They&apos;ll choose their own
            password straight after logging in.
          </p>
        </div>
      )}
      {state?.message && (
        <p role="status" className="mt-3 rounded-2xl bg-lime/40 px-4 py-2 text-sm">
          {state.message}
        </p>
      )}
      {state?.error && (
        <p role="alert" className="mt-3 rounded-2xl bg-coral/15 px-4 py-2 text-sm text-[#8a2e18]">
          {state.error}
        </p>
      )}
    </div>
  );
}
