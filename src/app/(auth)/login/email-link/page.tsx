import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EmailLinkForm } from "@/components/EmailLinkForm";
import { getLoginOptions } from "@/lib/login-options";
import { safeNextPath } from "@/lib/redirect";

export const metadata: Metadata = { title: "Email me a login link" };

export default async function EmailLinkPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  if (!getLoginOptions().emailLink) notFound();
  const { next } = await searchParams;
  return (
    <>
      <h1 className="text-3xl font-extrabold tracking-tight">Log in without a password</h1>
      <p className="mt-2 mb-8 text-muted">
        We&apos;ll email you a link. Click it and you&apos;re in. New here? It creates your
        account too.
      </p>
      <EmailLinkForm next={safeNextPath(next)} />
      <p className="mt-6 text-center text-sm">
        <Link href="/login" className="font-medium text-muted hover:text-ink hover:underline">
          ← Back to log in
        </Link>
      </p>
    </>
  );
}
