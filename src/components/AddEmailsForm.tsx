"use client";

import { useActionState, useEffect, useRef } from "react";
import { addEmails } from "@/app/(app)/admin/members/actions";

export function AddEmailsForm({ emailsOn }: { emailsOn: boolean }) {
  const [state, formAction, pending] = useActionState(addEmails, undefined);
  const formRef = useRef<HTMLFormElement>(null);

  // Clear the box after a successful add.
  useEffect(() => {
    if (state?.message) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className="space-y-4">
      <label className="field">
        <span>Emails to let in</span>
        <textarea
          name="emails"
          rows={5}
          required
          placeholder={"jane@example.com\nsam@example.com"}
        />
        <span className="text-xs font-normal text-muted">
          One or many. Paste a list straight from a spreadsheet or email; we&apos;ll pick
          out the addresses.
        </span>
      </label>
      <label className="field">
        <span>Note (optional)</span>
        <input name="note" type="text" placeholder="e.g. November cohort" />
      </label>
      <label className="flex items-start gap-3 text-sm">
        <input type="checkbox" name="invite" defaultChecked={emailsOn} className="mt-1 accent-[var(--ink)]" />
        <span>
          <span className="font-semibold">Email each person an invite</span>
          <span className="block text-muted">
            They click the link and choose their own password. You can also give
            someone a temporary password from the list instead.
          </span>
        </span>
      </label>
      {state?.error && (
        <p role="alert" className="rounded-xl bg-coral/15 px-4 py-3 text-sm text-[#8a2e18]">
          {state.error}
        </p>
      )}
      {state?.message && (
        <p role="status" className="rounded-xl bg-lime/40 px-4 py-3 text-sm">
          {state.message}
        </p>
      )}
      {state?.problems && state.problems.length > 0 && (
        <ul role="alert" className="space-y-1 rounded-xl bg-coral/15 px-4 py-3 text-sm text-[#8a2e18]">
          {state.problems.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      )}
      <button type="submit" className="btn-primary" disabled={pending}>
        {pending ? "Adding…" : "Add to list"}
      </button>
    </form>
  );
}
