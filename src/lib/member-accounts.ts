import "server-only";
import { randomInt } from "node:crypto";
import type { SupabaseClient, User } from "@supabase/supabase-js";

// Making and inviting member accounts from the Members page. These use the
// server-only admin client (SUPABASE_SECRET_KEY), because there is no public
// sign-up: only an admin can create a login for someone.

export type AccountStatus = "none" | "invited" | "active";

// Every login, by email. Fine for thousands of members; page through more.
export async function listAccounts(admin: SupabaseClient) {
  const byEmail = new Map<string, User>();
  for (let page = 1; page <= 50; page++) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) break;
    for (const u of data.users) if (u.email) byEmail.set(u.email.toLowerCase(), u);
    if (data.users.length < 1000) break;
  }
  return byEmail;
}

// "active" once they've logged in and chosen their own password (or used Google).
export function accountStatus(user: User | undefined): AccountStatus {
  if (!user) return "none";
  const meta = user.user_metadata ?? {};
  if (!user.last_sign_in_at || meta.must_change_password) return "invited";
  if (user.invited_at && !meta.password_set) return "invited";
  return "active";
}

// Readable, hard to guess, no look-alike characters: e.g. "k7mp-x3qa-9fht".
export function temporaryPassword() {
  const chars = "abcdefghjkmnpqrstuvwxyz23456789";
  const group = () => Array.from({ length: 4 }, () => chars[randomInt(chars.length)]).join("");
  return `${group()}-${group()}-${group()}`;
}

type Result = { ok: true; note: string } | { ok: false; error: string };

function emailError(error: { code?: string; status?: number; message: string }): string {
  if (error.code === "email_address_not_authorized") {
    return "Supabase won't send emails to this address yet: its built-in email only reaches your own team. Set up your own email sender (see the setup guide), or use a temporary password for now.";
  }
  if (error.status === 429 || error.code === "over_email_send_rate_limit") {
    return "Too many emails were sent just now. Please wait a while, or use a temporary password.";
  }
  return `The email couldn't be sent (${error.message}).`;
}

// Send an invite. If they already have a login, send a "set your password"
// email instead. Both links log them in and ask them to choose a password.
export async function sendInviteEmail(admin: SupabaseClient, email: string, site: string): Promise<Result> {
  const redirectTo = `${site}/auth/callback?next=/reset-password`;
  const { error } = await admin.auth.admin.inviteUserByEmail(email, { redirectTo });
  if (!error) return { ok: true, note: "Invite email sent." };
  if (error.code !== "email_exists" && !/already been registered/i.test(error.message)) {
    return { ok: false, error: emailError(error) };
  }
  const reset = await admin.auth.resetPasswordForEmail(email, { redirectTo });
  if (reset.error) return { ok: false, error: emailError(reset.error) };
  return { ok: true, note: "They already had a login, so we emailed them a link to set a new password." };
}

// Give someone a new temporary password (making their login if needed). They
// are asked to choose their own password right after they log in with it.
export async function setTemporaryPassword(
  admin: SupabaseClient,
  email: string,
  existing: User | undefined,
): Promise<{ ok: true; password: string } | { ok: false; error: string }> {
  const password = temporaryPassword();
  if (existing) {
    const { error } = await admin.auth.admin.updateUserById(existing.id, {
      password,
      email_confirm: true,
      user_metadata: { ...existing.user_metadata, must_change_password: true },
    });
    if (error) return { ok: false, error: `Couldn't set the password (${error.message}).` };
  } else {
    const { error } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { must_change_password: true },
    });
    if (error) return { ok: false, error: `Couldn't make the login (${error.message}).` };
  }
  return { ok: true, password };
}
