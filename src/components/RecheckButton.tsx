"use client";

import { useActionState } from "react";
import { recheckMembership } from "@/app/(app)/join/actions";

export function RecheckButton() {
  const [state, formAction, pending] = useActionState(recheckMembership, undefined);
  return (
    <form action={formAction}>
      <button type="submit" className="btn-secondary" disabled={pending}>
        {pending ? "Checking…" : "I've paid, check again"}
      </button>
      {state?.message && (
        <p role="status" className="mt-3 rounded-xl bg-coral/15 px-4 py-3 text-sm text-[#8a2e18]">
          {state.message}
        </p>
      )}
    </form>
  );
}
