"use client";

import { loginWithProvider } from "@/app/(auth)/actions";
import { useEmbedded } from "@/lib/use-embedded";

// Wraps a "Continue with ..." button. Google and Apple refuse to open inside
// another website, so there the button continues in the full window.
export function ProviderForm({ children }: { children: React.ReactNode }) {
  return useEmbedded() ? (
    <form action="/auth/login" method="post" target="_top">
      {children}
    </form>
  ) : (
    <form action={loginWithProvider}>{children}</form>
  );
}
