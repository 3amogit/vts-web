import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { safeNextPath } from "@/lib/redirect";

// Links in our emails (and Google/Apple logins) land here. We swap the one-time
// code for a login session, then send the learner on to their dashboard.
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const next = safeNextPath(searchParams.get("next"));
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;

  const supabase = await createClient();

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}${next}`);
  } else if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
    if (!error) return NextResponse.redirect(`${origin}${next}`);
  }

  // Invite emails put the login details after a "#", which the server can't
  // see. Pass the visit on to a page that can (the browser keeps the "#" part).
  if (!code && !tokenHash && !searchParams.get("error")) {
    return NextResponse.redirect(`${origin}/auth/welcome?next=${encodeURIComponent(next)}`);
  }

  // Google or Apple sends ?error=... if the learner cancelled or setup is wrong.
  const reason = searchParams.get("error") ? "provider" : "link";
  return NextResponse.redirect(`${origin}/login?error=${reason}`);
}
