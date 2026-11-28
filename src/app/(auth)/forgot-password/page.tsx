import type { Metadata } from "next";
import Link from "next/link";
import { SimpleAuthForm } from "@/components/SimpleAuthForm";
import { sendPasswordReset } from "../actions";
import { emailsEnabled } from "@/lib/login-options";

export const metadata: Metadata = { title: "Forgot password" };

export default async function ForgotPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ expired?: string }>;
}) {
  const { expired } = await searchParams;

  // Until the site can send emails, a new password comes from the course team.
  if (!emailsEnabled()) {
    return (
      <>
        <h1 className="text-3xl font-extrabold tracking-tight">Forgot your password?</h1>
        <p className="mt-2 text-muted">
          No problem. Message the person who gave you your login, and they&apos;ll send
          you a new temporary password. You&apos;ll choose your own password again right
          after logging in with it.
        </p>
        <p className="mt-8 text-center text-sm">
          <Link href="/login" className="font-medium text-muted hover:text-ink hover:underline">
            ← Back to log in
          </Link>
        </p>
      </>
    );
  }

  return (
    <>
      <h1 className="text-3xl font-extrabold tracking-tight">Forgot your password?</h1>
      <p className="mt-2 mb-8 text-muted">
        No problem. Enter your email and we&apos;ll send you a link to choose a new one.
      </p>
      {expired && (
        <p className="mb-6 rounded-xl bg-coral/15 px-4 py-3 text-sm text-[#8a2e18]">
          That reset link has expired. Please ask for a new one.
        </p>
      )}
      <SimpleAuthForm
        action={sendPasswordReset}
        fields={[{ name: "email", label: "Email", type: "email", autoComplete: "email" }]}
        submitLabel="Send me a reset link"
      />
      <p className="mt-6 text-center text-sm">
        <Link href="/login" className="font-medium text-muted hover:text-ink hover:underline">
          ← Back to log in
        </Link>
      </p>
    </>
  );
}
