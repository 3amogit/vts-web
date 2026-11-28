import type { SupabaseClient } from "@supabase/supabase-js";

// Is the signed-in person an admin? (Set in Supabase; see docs/membership-setup.md.)
export async function isAdmin(supabase: SupabaseClient) {
  const { data } = await supabase.rpc("is_admin");
  return data === true;
}
