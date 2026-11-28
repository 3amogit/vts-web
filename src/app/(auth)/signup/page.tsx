import type { Metadata } from "next";
import { AuthForm } from "@/components/AuthForm";
import { OtherLoginOptions } from "@/components/OtherLoginOptions";
import { signup } from "../actions";

export const metadata: Metadata = { title: "Sign up" };

export default function SignupPage() {
  return (
    <>
      <h1 className="text-3xl font-extrabold tracking-tight">Let&apos;s get you started</h1>
      <p className="mt-2 mb-8 text-muted">Create your account to begin the course.</p>
      <OtherLoginOptions next="/dashboard" />
      <AuthForm mode="signup" action={signup} />
    </>
  );
}
