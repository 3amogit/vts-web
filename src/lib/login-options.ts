// Which extra ways to log in are shown, on top of email + password.
//
// Set LOGIN_OPTIONS in Vercel/Netlify to a comma-separated list, e.g.
//   LOGIN_OPTIONS=google,apple,email_link
// Only list a provider once it has been switched on in Supabase
// (Authentication → Sign In / Providers), otherwise its button will fail.
// If LOGIN_OPTIONS is not set, only the email login link is shown, since it
// works with Supabase's built-in email and needs no extra setup.

export type SocialProvider = "google" | "apple";

export type LoginOptions = {
  social: SocialProvider[];
  emailLink: boolean;
};

const SOCIAL: SocialProvider[] = ["google", "apple"];

export function getLoginOptions(): LoginOptions {
  const raw = process.env.LOGIN_OPTIONS ?? "email_link";
  const items = raw
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  return {
    // Keep a fixed order (Apple, then Google) whatever order they were listed in.
    social: (["apple", "google"] as SocialProvider[]).filter((p) => items.includes(p)),
    emailLink: items.includes("email_link"),
  };
}

export function isSocialProvider(value: unknown): value is SocialProvider {
  return typeof value === "string" && SOCIAL.includes(value as SocialProvider);
}
