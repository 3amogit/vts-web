import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { hasAccess } from "@/lib/membership";
import { RecheckButton } from "@/components/RecheckButton";

export const metadata: Metadata = { title: "Join the course" };

// Shown to people who are logged in but don't have a paid membership yet.
export default async function JoinPage() {
  if (!isSupabaseConfigured()) redirect("/");
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/join");
  if (await hasAccess(supabase, user)) redirect("/dashboard");

  const joinUrl = process.env.MEMBERSHIP_JOIN_URL;

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 sm:py-24">
      <p className="hand -rotate-1 text-2xl text-coral">almost in!</p>
      <h1 className="mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl">
        The course is for <span className="highlight italic">members.</span>
      </h1>
      <p className="mt-6 text-lg text-muted">
        Join the valuetostart community to unlock every lesson. Use the same email you
        logged in with here, <strong className="text-ink">{user.email}</strong>, so we can
        match you up.
      </p>
      <div className="mt-10 flex flex-wrap items-start gap-3">
        {joinUrl ? (
          <a href={joinUrl} className="btn-coral" target="_blank" rel="noopener noreferrer">
            Join on Circle <span aria-hidden>→</span>
          </a>
        ) : (
          // Placeholder until MEMBERSHIP_JOIN_URL is set in Vercel.
          <span className="btn-coral cursor-not-allowed opacity-60" aria-disabled>
            Join link coming soon
          </span>
        )}
        <RecheckButton />
      </div>
      <p className="mt-10 text-sm text-muted">
        Already a member with a different email? Log out and log back in with that email.
      </p>
    </div>
  );
}
