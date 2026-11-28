import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SimpleAuthForm } from "@/components/SimpleAuthForm";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { updatePassword } from "../actions";

export const metadata: Metadata = { title: "Choose a new password" };

// Invited people who arrived from their invite email haven't set a password.
function isFirstVisit(user: { invited_at?: string; user_metadata?: Record<string, unknown> }) {
  return Boolean(user.invited_at) && !user.user_metadata?.password_set;
}

// The password reset email lands here (via /auth/callback, which logs the
// learner in for this one step).
export default async function ResetPasswordPage() {
  if (!isSupabaseConfigured()) return null; // the layout shows the setup notice
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/forgot-password?expired=1");

  // New members (from an invite email or a temporary password) haven't
  // chosen a password of their own yet.
  const isNew = Boolean(user.user_metadata?.must_change_password) || isFirstVisit(user);

  return (
    <>
      {isNew && <p className="hand -rotate-1 text-2xl text-coral">welcome in!</p>}
      <h1 className="text-3xl font-extrabold tracking-tight">
        {isNew ? "Choose your password" : "Choose a new password"}
      </h1>
      <p className="mt-2 mb-8 text-muted">
        {isNew
          ? "Pick a password you'll remember (at least 8 characters). You'll use it with your email to log in."
          : "At least 8 characters. Then you're straight back in."}
      </p>
      <SimpleAuthForm
        action={updatePassword}
        fields={[
          { name: "password", label: "New password", type: "password", autoComplete: "new-password" },
          { name: "confirm", label: "Type it again", type: "password", autoComplete: "new-password" },
        ]}
        submitLabel={isNew ? "Save and start" : "Save new password"}
      />
    </>
  );
}
