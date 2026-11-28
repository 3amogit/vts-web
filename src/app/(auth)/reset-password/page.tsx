import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SimpleAuthForm } from "@/components/SimpleAuthForm";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { updatePassword } from "../actions";

export const metadata: Metadata = { title: "Choose a new password" };

// The password reset email lands here (via /auth/callback, which logs the
// learner in for this one step).
export default async function ResetPasswordPage() {
  if (!isSupabaseConfigured()) return null; // the layout shows the setup notice
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/forgot-password?expired=1");

  return (
    <>
      <h1 className="text-3xl font-extrabold tracking-tight">Choose a new password</h1>
      <p className="mt-2 mb-8 text-muted">At least 8 characters. Then you&apos;re straight back in.</p>
      <SimpleAuthForm
        action={updatePassword}
        fields={[
          { name: "password", label: "New password", type: "password", autoComplete: "new-password" },
          { name: "confirm", label: "Type it again", type: "password", autoComplete: "new-password" },
        ]}
        submitLabel="Save new password"
      />
    </>
  );
}
