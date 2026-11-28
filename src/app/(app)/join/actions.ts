"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { hasAccess } from "@/lib/membership";

export type RecheckState = { message?: string } | undefined;

// "I've already paid": ask the provider again right now instead of waiting.
export async function recheckMembership(): Promise<RecheckState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/join");

  if (await hasAccess(supabase, user, { forceRecheck: true })) redirect("/dashboard");
  return {
    message:
      "We still can't find a paid membership for this email. If you just paid, wait a minute and try again.",
  };
}
