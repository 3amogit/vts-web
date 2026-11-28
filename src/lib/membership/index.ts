import type { SupabaseClient, User } from "@supabase/supabase-js";
import { createAdminClient } from "@/lib/supabase/admin";
import { createCircleProvider } from "./circle";
import type { MembershipProvider } from "./types";

// Who can use the course.
//
// There are two ways to get in, which can be used alone or together:
//   "allowlist"  The email is on the list managed at /admin/members (or the
//                person is an admin). Checked straight in the database.
//   "circle"     The email has a paid Circle subscription. Circle's answer is
//                saved in the "memberships" table and refreshed every so often.
// To add another source later (e.g. Stripe), add a provider file like
// circle.ts and a case in getProvider(); nothing else needs to know.
//
// Settings (server-only):
//   MEMBERSHIP_PROVIDER         "allowlist", "circle", or "allowlist,circle"
//                               (either one is enough to get in). Leave unset to
//                               let every logged-in person in (e.g. while setting up).
//   MEMBERSHIP_RECHECK_MINUTES  How long a check is trusted before asking the
//                               provider again. Default 60.
//   MEMBERSHIP_JOIN_URL         Where people go to pay/join (shown on /join).

function enabledSources() {
  return (process.env.MEMBERSHIP_PROVIDER ?? "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
}

// The external provider (if any) whose answers are cached in "memberships".
export function getProvider(): MembershipProvider | null {
  if (enabledSources().includes("circle")) return createCircleProvider();
  return null;
}

export function isMembershipRequired() {
  return Boolean(process.env.MEMBERSHIP_PROVIDER?.trim());
}

function recheckMs() {
  const minutes = Number(process.env.MEMBERSHIP_RECHECK_MINUTES ?? 60);
  return (Number.isFinite(minutes) && minutes >= 0 ? minutes : 60) * 60_000;
}

type MembershipRow = { status: string; checked_at: string };

// Does this logged-in learner have access right now?
export async function hasAccess(
  supabase: SupabaseClient,
  user: User,
  { forceRecheck = false } = {},
): Promise<boolean> {
  if (!isMembershipRequired()) return true;

  // Allowed-emails list (and admins): a quick database check, always current.
  if (enabledSources().includes("allowlist")) {
    const { data, error } = await supabase.rpc("has_allowlist_access");
    if (error) console.error("Allowlist check failed", error.message);
    if (data === true) return true;
  }

  if (!getProvider()) return false;
  return hasProviderAccess(supabase, user, forceRecheck);
}

// External provider check (e.g. Circle): uses the saved answer if it's
// recent, otherwise asks the provider again.
async function hasProviderAccess(
  supabase: SupabaseClient,
  user: User,
  forceRecheck: boolean,
): Promise<boolean> {
  const { data: row } = await supabase
    .from("memberships")
    .select("status, checked_at")
    .eq("user_id", user.id)
    .maybeSingle<MembershipRow>();

  const fresh = row && Date.now() - new Date(row.checked_at).getTime() < recheckMs();
  if (row && fresh && !forceRecheck) return row.status === "active";

  const provider = getProvider();
  const admin = createAdminClient();
  if (!provider || !admin || !user.email) {
    // Misconfigured: keep whatever we knew before, otherwise no access.
    console.error("Membership check is not fully configured (provider, secret key or email missing).");
    return row?.status === "active";
  }

  try {
    const result = await provider.lookup(user.email);
    const { error } = await admin.from("memberships").upsert({
      user_id: user.id,
      source: provider.name,
      status: result.active ? "active" : "inactive",
      external_id: result.externalId ?? null,
      detail: result.detail,
      checked_at: new Date().toISOString(),
    });
    if (error) console.error("Could not save membership", error.message);
    return result.active;
  } catch (error) {
    // The provider is down or rejected us: don't lock out someone who had
    // access a moment ago, and try again on the next request.
    console.error("Membership lookup failed", error);
    return row?.status === "active";
  }
}
