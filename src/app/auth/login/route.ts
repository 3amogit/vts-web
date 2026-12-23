import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { safeNextPath } from "@/lib/redirect";
import { siteUrl } from "@/lib/site-url";
import { getLoginOptions, isSocialProvider } from "@/lib/login-options";

// Where the login page sends its form when it is embedded in another website
// (see docs/embed-login.md). The form opens this in the full window, so the
// browser keeps the login. The normal login page uses the server actions.
export async function POST(request: NextRequest) {
  const base = await siteUrl();
  // 303 makes the browser open the next page normally instead of re-sending
  // the password to it.
  const go = (to: string) => NextResponse.redirect(new URL(to, base), 303);

  // Only accept the form from our own login page, not a copy on another site.
  if (request.headers.get("origin") !== new URL(base).origin) return go("/login");

  const form = await request.formData();
  const next = safeNextPath(form.get("next"));
  const fail = (error: string) =>
    go(`/login?error=${error}&next=${encodeURIComponent(next)}`);

  const supabase = await createClient();

  const provider = form.get("provider");
  if (provider !== null) {
    if (!isSocialProvider(provider) || !getLoginOptions().social.includes(provider)) {
      return fail("provider");
    }
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: `${base}/auth/callback?next=${encodeURIComponent(next)}` },
    });
    return error || !data.url ? fail("provider") : go(data.url);
  }

  const { error } = await supabase.auth.signInWithPassword({
    email: String(form.get("email") ?? "").trim(),
    password: String(form.get("password") ?? ""),
  });
  if (error) return fail(error.code === "email_not_confirmed" ? "unconfirmed" : "password");
  return go(next);
}
