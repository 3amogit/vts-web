import type { Metadata } from "next";
import { AuthForm } from "@/components/AuthForm";
import { OtherLoginOptions, hasOtherLoginOptions } from "@/components/OtherLoginOptions";
import { signup } from "../actions";

export const metadata: Metadata = { title: "Sign up" };

export default function SignupPage() {
  return (
    <>
      <OtherLoginOptions next="/dashboard" title="Create your account" />
      <AuthForm mode="signup" action={signup} hideTitle={hasOtherLoginOptions()} />
    </>
  );
}
