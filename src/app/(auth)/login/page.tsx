import type { Metadata } from "next";
import { AuthForm } from "@/components/AuthForm";
import { login } from "../actions";
import { safeNextPath } from "@/lib/redirect";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { next, error } = await searchParams;
  return (
    <>
      {error && (
        <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-800 dark:bg-red-950 dark:text-red-200">
          That link didn&apos;t work or has expired. Please log in, or sign up again.
        </p>
      )}
      <AuthForm mode="login" action={login} next={safeNextPath(next)} />
    </>
  );
}
