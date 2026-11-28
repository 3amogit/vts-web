"use server";

import { redirect } from "next/navigation";
import { siteUrl } from "@/lib/site-url";
import { createClient } from "@/lib/supabase/server";
import { safeNextPath } from "@/lib/redirect";
import { emailsEnabled, getLoginOptions, isSocialProvider } from "@/lib/login-options";

export type AuthFormState = { error?: string; message?: string } | undefined;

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
    // Only people who already have an account (made on the Members page).
    options: { emailRedirectTo: callbackUrl(await siteUrl(), next), shouldCreateUser: false },
  });
  // For an email with no account, give the same answer so nobody can use this
  // to find out who is a member.
  const noAccount = error && ["otp_disabled", "signup_disabled", "user_not_found"].includes(error.code ?? "");
  if (error && !noAccount) {
    if (error.status === 429) {
      return { error: "Too many emails were sent just now. Please wait a few minutes and try again." };
    }
    return { error: "We couldn't send the email. Please check the address and try again." };
  }
  return {
    message: `If ${email} has an account, we've sent it a login link. Open it on this device to continue.`,
  };
}

// "Forgot password?": email a link that lets the learner choose a new password.
export async function sendPasswordReset(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  if (!emailsEnabled()) return { error: "Password reset emails are switched off." };
  const email = String(formData.get("email") ?? "").trim();
  if (!email) return { error: "Please enter your email." };

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: callbackUrl(await siteUrl(), "/reset-password"),
  });
  if (error?.status === 429) {
    return { error: "Too many emails were sent just now. Please wait a few minutes and try again." };
  }
  // Say the same thing whether or not the email has an account, so nobody can
  // use this form to find out who has signed up.
  return {
    message: `If ${email} has an account, we've sent it a link to choose a new password.`,
  };
}

// The page the reset email links to: save the new password.
export async function updatePassword(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  if (password.length < 8) return { error: "Please use a password of at least 8 characters." };
  if (password !== confirm) return { error: "The two passwords don't match." };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { error: "This reset link has expired. Please ask for a new one." };
  }
  // Also clears the "please choose your own password" flag that a temporary
  // password from the Members page sets.
  const { error } = await supabase.auth.updateUser({
    password,
    data: { must_change_password: false, password_set: true },
  });
  if (error) {
    if (error.code === "same_password") {
      return { error: "That's your current password. Please choose a new one." };
    }
    return { error: "We couldn't save your new password. Please try again." };
  }
  redirect("/dashboard");
}
