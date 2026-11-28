import type { LookupResult, MembershipProvider } from "./types";

// Checks membership in a Circle community through Circle's Admin API (v2).
//
// Settings (server-only, in Vercel):
//   CIRCLE_API_TOKEN      Admin API v2 token from Circle → Settings → Developers.
//   CIRCLE_ACCESS_RULE    "subscription" (default): the member needs an active
//                         (or trial) paid subscription on a Circle paywall.
//                         "member": any active community member gets in.
//   CIRCLE_PAYWALL_IDS    Optional, with "subscription": only these paywalls
//                         count (comma-separated ids). Default: any paywall.
//   CIRCLE_REQUIRED_TAG   Optional extra rule: the member must have this tag.
//   CIRCLE_API_BASE       Optional. Defaults to https://app.circle.so/api/admin/v2

type CircleSubscription = {
  id: number | string;
  status?: string;
  paywall_id?: number | string;
  community_member_id?: number | string;
};

// Subscription statuses that count as "paid up". Circle keeps a cancelled
// subscription "active" until the end of the period already paid for.
const PAID_STATUSES = new Set(["active", "trial", "trialing"]);

type CircleMember = {
  id: number | string;
  email?: string;
  active?: boolean;
  member_tags?: { id: number; name: string }[];
};

const DEFAULT_BASE = "https://app.circle.so/api/admin/v2";

async function circleGet(path: string, token: string): Promise<Response> {
  const base = (process.env.CIRCLE_API_BASE ?? DEFAULT_BASE).replace(/\/$/, "");
  const url = `${base}${path}`;
  // Circle's docs show both "Token <key>" and "Bearer <key>"; try the first,
  // and fall back to the other if the token is rejected.
  let res = await fetch(url, {
    headers: { Authorization: `Token ${token}`, Accept: "application/json" },
    cache: "no-store",
  });
  if (res.status === 401) {
    res = await fetch(url, {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
      cache: "no-store",
    });
  }
  return res;
}

export function createCircleProvider(): MembershipProvider | null {
  const token = process.env.CIRCLE_API_TOKEN;
  if (!token) return null;
  const requiredTag = process.env.CIRCLE_REQUIRED_TAG?.trim().toLowerCase() || null;
  const rule = process.env.CIRCLE_ACCESS_RULE?.trim().toLowerCase() === "member" ? "member" : "subscription";
  const paywallIds = (process.env.CIRCLE_PAYWALL_IDS ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  return {
    name: "circle",
    async lookup(email: string): Promise<LookupResult> {
      const res = await circleGet(
        `/community_members/search?email=${encodeURIComponent(email)}`,
        token,
      );
      if (res.status === 404) return { active: false, detail: "not a Circle member" };
      if (!res.ok) throw new Error(`Circle API returned ${res.status}`);

      const body = (await res.json()) as CircleMember | { records?: CircleMember[] };
      const member: CircleMember | undefined =
        "records" in body && Array.isArray(body.records)
          ? body.records.find((m) => m.email?.toLowerCase() === email.toLowerCase())
          : (body as CircleMember);

      if (!member?.id) return { active: false, detail: "not a Circle member" };
      const externalId = String(member.id);
      if (member.active === false) {
        return { active: false, externalId, detail: "Circle member is deactivated" };
      }
      if (requiredTag) {
        const hasTag = (member.member_tags ?? []).some(
          (t) => t.name.trim().toLowerCase() === requiredTag,
        );
        if (!hasTag) {
          return { active: false, externalId, detail: `missing Circle tag "${requiredTag}"` };
        }
      }
      if (rule === "member") {
        return { active: true, externalId, detail: "active Circle member" };
      }

      const params = new URLSearchParams({
        community_member_id: externalId,
        status: "active,trial",
        per_page: "100",
      });
      if (paywallIds.length) params.set("paywall_ids", paywallIds.join(","));
      const subsRes = await circleGet(`/community_member_subscriptions?${params}`, token);
      if (!subsRes.ok) throw new Error(`Circle subscriptions API returned ${subsRes.status}`);
      const subs = (await subsRes.json()) as { records?: CircleSubscription[] };
      const paid = (subs.records ?? []).find(
        (sub) =>
          String(sub.community_member_id ?? externalId) === externalId &&
          PAID_STATUSES.has(String(sub.status).toLowerCase()) &&
          (!paywallIds.length || paywallIds.includes(String(sub.paywall_id))),
      );
      if (!paid) {
        return { active: false, externalId, detail: "no active paid Circle subscription" };
      }
      return {
        active: true,
        externalId,
        detail: `active Circle subscription ${paid.id} (paywall ${paid.paywall_id ?? "?"})`,
      };
    },
  };
}
