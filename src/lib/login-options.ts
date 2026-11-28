// Which extra ways to log in are shown, on top of email + password.
//
// Set LOGIN_OPTIONS in Vercel/Netlify to a comma-separated list, e.g.
//   LOGIN_OPTIONS=google,apple,email_link
// Only list a provider once it has been switched on in Supabase
// (Authentication → Sign In / Providers), otherwise its button will fail.
// The email login link ("email_link") also needs EMAILS_ENABLED=true, because
// Supabase's built-in email only reaches your own team (see emailsEnabled).

export type SocialProvider = "google" | "apple";

export type LoginOptions = {
  social: SocialProvider[];
  emailLink: boolean;
};

const SOCIAL: SocialProvider[] = ["google", "apple"];

export function getLoginOptions(): LoginOptions {
  const raw = process.env.LOGIN_OPTIONS ?? "";
  const items = raw
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  return {
    // Keep a fixed order (Apple, then Google) whatever order they were listed in.
    social: (["apple", "google"] as SocialProvider[]).filter((p) => items.includes(p)),
    emailLink: items.includes("email_link") && emailsEnabled(),
  };
}

// Whether the site can email learners (login links, "forgot password").
// Turn on with EMAILS_ENABLED=true once a custom email sender (SMTP) is set up
// in Supabase. Until then those features are hidden, and people who forget
// their password are told to ask for a new temporary one.
export function emailsEnabled() {
  return process.env.EMAILS_ENABLED === "true";
}

export function isSocialProvider(value: unknown): value is SocialProvider {
  return typeof value === "string" && SOCIAL.includes(value as SocialProvider);
}
