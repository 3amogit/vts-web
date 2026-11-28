"use client";

import { useActionState } from "react";
import type { AuthFormState } from "@/app/(auth)/actions";

type Field = {
  name: string;
  label: string;
  type: "email" | "password";
  autoComplete: string;
};

// A small one-purpose form (forgot password, choose a new password).
export function SimpleAuthForm({
  action,
  fields,
  submitLabel,
}: {
  action: (state: AuthFormState, formData: FormData) => Promise<AuthFormState>;
  fields: Field[];
  submitLabel: string;
}) {
  const [state, formAction, pending] = useActionState(action, undefined);

  if (state?.message) {
    return (
      <p role="status" className="rounded-2xl bg-lime/40 px-4 py-3">
        {state.message}
      </p>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      {fields.map((field, i) => (
        <label key={field.name} className="field">
          <span>{field.label}</span>
          <input
            name={field.name}
            type={field.type}
            autoComplete={field.autoComplete}
            minLength={field.type === "password" ? 8 : undefined}
            required
            autoFocus={i === 0}
          />
        </label>
      ))}
      {state?.error && (
        <p role="alert" className="rounded-xl bg-coral/15 px-4 py-3 text-sm text-[#8a2e18]">
          {state.error}
        </p>
      )}
      <button type="submit" className="btn-primary w-full" disabled={pending}>
        {pending ? "Please wait…" : submitLabel}
      </button>
    </form>
  );
}
