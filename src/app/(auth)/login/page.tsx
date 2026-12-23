import type { Metadata } from "next";
import { AuthForm } from "@/components/AuthForm";
import { OtherLoginOptions } from "@/components/OtherLoginOptions";
import { login } from "../actions";
import { safeNextPath } from "@/lib/redirect";
import { getLoginOptions } from "@/lib/login-options";

export const metadata: Metadata = { title: "Log in" };

const ERRORS: Record<string, string> = {
  link: "That link didn't work or has expired. Please try again.",
  provider: "That login option isn't working right now. Please try another way.",
  password: "That email and password didn't match. Please try again.",
  unconfirmed: "Please confirm your email first. Check your inbox for the link we sent.",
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
      <h1 className="text-3xl font-extrabold tracking-tight">Welcome back</h1>
      <p className="mt-2 mb-8 text-muted">Pick up right where you left off.</p>
      {error && (
        <p className="mb-6 rounded-xl bg-coral/15 px-4 py-3 text-sm text-[#8a2e18]">
          {ERRORS[error] ?? ERRORS.link}
        </p>
      )}
      <OtherLoginOptions next={nextPath} />
      <AuthForm action={login} next={nextPath} emailLinkOption={getLoginOptions().emailLink} />
    </>
  );
}
