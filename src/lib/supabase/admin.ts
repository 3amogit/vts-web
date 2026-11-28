import { createClient } from "@supabase/supabase-js";
import { getSupabaseConfig } from "./config";

// A Supabase client that acts as the server itself, not as a learner, so it
// can write rows learners aren't allowed to (like memberships). It uses the
// SUPABASE_SECRET_KEY, which must only ever live in server settings.
export function createAdminClient() {
  const config = getSupabaseConfig();
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  if (!config || !secretKey) return null;
  return createClient(config.url, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
