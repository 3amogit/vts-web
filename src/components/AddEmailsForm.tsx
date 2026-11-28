"use client";

import { useActionState, useEffect, useRef } from "react";
import { addEmails } from "@/app/(app)/admin/members/actions";

export function AddEmailsForm() {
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
      <button type="submit" className="btn-primary" disabled={pending}>
        {pending ? "Adding…" : "Add to list"}
      </button>
    </form>
  );
}
