import type { Metadata } from "next";
import Link from "next/link";
import { SimpleAuthForm } from "@/components/SimpleAuthForm";
import { sendPasswordReset } from "../actions";

export const metadata: Metadata = { title: "Forgot password" };

export default async function ForgotPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ expired?: string }>;
}) {
  const { expired } = await searchParams;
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
