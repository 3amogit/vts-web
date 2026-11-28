"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { safeNextPath } from "@/lib/redirect";
import { getLoginOptions, isSocialProvider } from "@/lib/login-options";

export type AuthFormState = { error?: string; message?: string } | undefined;

// The address of the site the learner is on, so login links bring them back
// to the same place (this also keeps Vercel preview links working).
async function siteUrl() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  if (host) {
    const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
    return `${proto}://${host}`;
  }
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
}

function callbackUrl(base: string, next: string) {
  return `${base}/auth/callback?next=${encodeURIComponent(next)}`;
}

export async function login(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const next = safeNextPath(formData.get("next"));

  if (!email || !password) return { error: "Please enter your email and password." };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    if (error.code === "email_not_confirmed") {
      return { error: "Please confirm your email first. Check your inbox for the link we sent." };
    }
    return { error: "That email and password didn't match. Please try again." };
  }

  redirect(next);
}

export async function signup(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) return { error: "Please enter your email and a password." };
  if (password.length < 8) return { error: "Please use a password of at least 8 characters." };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { display_name: name || null },
      emailRedirectTo: callbackUrl(await siteUrl(), "/dashboard"),
    },
  });

  if (error) return { error: error.message };

  // If email confirmation is turned off in Supabase, the learner is signed in now.
  if (data.session) redirect("/dashboard");

  return {
    message: "Almost there! We've sent you an email. Click the link in it to confirm your account.",
  };
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

// "Continue with Google / Apple": send the learner to the provider's sign-in
// page. They come back to /auth/callback, which logs them in.
export async function loginWithProvider(formData: FormData) {
  const provider = formData.get("provider");
  const next = safeNextPath(formData.get("next"));
  if (!isSocialProvider(provider) || !getLoginOptions().social.includes(provider)) {
    redirect("/login?error=provider");
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: { redirectTo: callbackUrl(await siteUrl(), next) },
  });
  if (error || !data.url) redirect("/login?error=provider");
  redirect(data.url);
}

// "Email me a login link": no password needed. Also creates the account if
// this email is new.
export async function sendLoginLink(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  if (!getLoginOptions().emailLink) return { error: "Login links are switched off." };
  const email = String(formData.get("email") ?? "").trim();
  const next = safeNextPath(formData.get("next"));
  if (!email) return { error: "Please enter your email." };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: callbackUrl(await siteUrl(), next) },
  });
  if (error) {
    if (error.status === 429) {
      return { error: "Too many emails were sent just now. Please wait a few minutes and try again." };
    }
    return { error: "We couldn't send the email. Please check the address and try again." };
  }
  return {
    message: `We've sent a login link to ${email}. Open it on this device to continue.`,
  };
}
