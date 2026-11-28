import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseConfig } from "./config";
import { hasAccess } from "@/lib/membership";

// Pages that need a signed-in learner with paid access.
const MEMBER_PREFIXES = ["/dashboard", "/lessons"];
// Pages that only need a signed-in learner.
const SIGNED_IN_PREFIXES = [...MEMBER_PREFIXES, "/join", "/admin"];

const matches = (path: string, prefixes: string[]) =>
  prefixes.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));

// Keeps the login session fresh on every request and sends signed-out
// visitors to the login page when they open a protected page.
export async function updateSession(request: NextRequest) {
  const config = getSupabaseConfig();
  if (!config) return NextResponse.next({ request });

  let response = NextResponse.next({ request });

  const supabase = createServerClient(config.url, config.anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value),
        );
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
      },
    },
  });

  // Do not put code between createServerClient and getUser().
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const path = request.nextUrl.pathname;

  if (!user && matches(path, SIGNED_IN_PREFIXES)) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    url.searchParams.set("next", path);
    return redirectKeepingCookies(url, response);
  }

  // Logged in with a temporary password from the Members page: ask them to
  // choose their own before anything else.
  if (user?.user_metadata?.must_change_password && matches(path, SIGNED_IN_PREFIXES)) {
    const url = request.nextUrl.clone();
    url.pathname = "/reset-password";
    url.search = "";
    return redirectKeepingCookies(url, response);
  }

  // Signed in but no paid membership: send them to the "join" page.
  if (user && matches(path, MEMBER_PREFIXES) && !(await hasAccess(supabase, user))) {
    const url = request.nextUrl.clone();
    url.pathname = "/join";
    url.search = "";
    return redirectKeepingCookies(url, response);
  }

  return response;
}

// Redirect, but keep any refreshed login cookies so the learner stays signed in.
function redirectKeepingCookies(url: URL, from: NextResponse) {
  const redirect = NextResponse.redirect(url);
  from.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
  return redirect;
}
