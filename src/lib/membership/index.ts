import type { SupabaseClient, User } from "@supabase/supabase-js";
import { createAdminClient } from "@/lib/supabase/admin";
import { createCircleProvider } from "./circle";
import type { MembershipProvider } from "./types";

// Paid access to the course.
//
// The app keeps its own record of who has access (the "memberships" table),
// and refreshes it from a provider every so often. Today the provider is
// Circle. To switch to something else, add a provider file and change
// getProvider() below; nothing else in the app needs to know.
//
// Settings (server-only):
//   MEMBERSHIP_PROVIDER         "circle" to require paid access. Leave unset to
//                               let every logged-in person in (e.g. while setting up).
//   MEMBERSHIP_RECHECK_MINUTES  How long a check is trusted before asking the
//                               provider again. Default 60.
//   MEMBERSHIP_JOIN_URL         Where people go to pay/join (shown on /join).

export function getProvider(): MembershipProvider | null {
  switch (process.env.MEMBERSHIP_PROVIDER?.trim().toLowerCase()) {
    case "circle":
      return createCircleProvider();
    default:
      return null;
  }
}

export function isMembershipRequired() {
  return Boolean(process.env.MEMBERSHIP_PROVIDER?.trim());
}

function recheckMs() {
  const minutes = Number(process.env.MEMBERSHIP_RECHECK_MINUTES ?? 60);
  return (Number.isFinite(minutes) && minutes >= 0 ? minutes : 60) * 60_000;
}

type MembershipRow = { status: string; checked_at: string };

// Does this logged-in learner have paid access right now?
// Uses the saved answer if it's recent, otherwise asks the provider again.
export async function hasAccess(
  supabase: SupabaseClient,
  user: User,
  { forceRecheck = false } = {},
): Promise<boolean> {
  if (!isMembershipRequired()) return true;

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
