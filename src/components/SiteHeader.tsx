import Link from "next/link";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { logout } from "@/app/(auth)/actions";
import { Logo } from "./Logo";

export async function SiteHeader() {
  let signedIn = false;
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    signedIn = Boolean(user);
  }

  return (
    <header className="sticky top-0 z-10 border-b border-border bg-paper/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        <Link href={signedIn ? "/dashboard" : "/"} aria-label="valuetostart home">
          <Logo className="text-xl" />
        </Link>
        <nav className="flex items-center gap-2 text-sm font-semibold sm:gap-4">
          {signedIn ? (
            <>
              <Link href="/dashboard" className="rounded-full px-3 py-2 hover:bg-background">
                My course
              </Link>
              <form action={logout}>
                <button type="submit" className="rounded-full px-3 py-2 text-muted hover:bg-background hover:text-ink">
                  Log out
                </button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className="rounded-full px-3 py-2 hover:bg-background">
                Log in
              </Link>
              <Link href="/signup" className="btn-primary px-5 py-2">
                Get started
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
