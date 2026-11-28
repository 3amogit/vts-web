import type { Metadata } from "next";
import { AuthForm } from "@/components/AuthForm";
import { OtherLoginOptions, hasOtherLoginOptions } from "@/components/OtherLoginOptions";
import { login } from "../actions";
import { safeNextPath } from "@/lib/redirect";

export const metadata: Metadata = { title: "Log in" };

const ERRORS: Record<string, string> = {
  link: "That link didn't work or has expired. Please try again.",
  provider: "That login option isn't working right now. Please try another way.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { next, error } = await searchParams;
  const nextPath = safeNextPath(next);
  return (
    <>
      {error && (
        <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-800 dark:bg-red-950 dark:text-red-200">
          {ERRORS[error] ?? ERRORS.link}
        </p>
      )}
      <OtherLoginOptions next={nextPath} title="Welcome back" />
      <AuthForm mode="login" action={login} next={nextPath} hideTitle={hasOtherLoginOptions()} />
    </>
  );
}
