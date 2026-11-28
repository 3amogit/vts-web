"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isAdmin } from "@/lib/admin";
import { siteUrl } from "@/lib/site-url";
import { listAccounts, sendInviteEmail, setTemporaryPassword } from "@/lib/member-accounts";

export type AddState = { message?: string; error?: string; problems?: string[] } | undefined;
export type RowState =
  | { message?: string; error?: string; password?: string }
  | undefined;

const EMAIL = /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/;
const NO_KEY =
  "To make logins, add SUPABASE_SECRET_KEY in Vercel first (see docs/membership-setup.md).";

// Pull email addresses out of whatever was pasted: one per line, commas,
// spaces, or "Name <email>" all work.
function parseEmails(text: string) {
  const found = text
    .split(/[\s,;]+/)
    .map((part) => part.replace(/^<|>$/g, "").trim().toLowerCase())
    .filter((part) => EMAIL.test(part));
  return [...new Set(found)];
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export async function addEmails(_prev: AddState, formData: FormData): Promise<AddState> {
  const supabase = await createClient();
  if (!(await isAdmin(supabase))) return { error: "Only admins can do this." };

  const emails = parseEmails(String(formData.get("emails") ?? ""));
  const note = String(formData.get("note") ?? "").trim() || null;
  const invite = formData.get("invite") === "on";
  if (emails.length === 0) return { error: "We couldn't find any email addresses in that." };

  const { data: existing } = await supabase
    .from("allowed_emails")
    .select("email")
    .in("email", emails);
  const already = new Set((existing ?? []).map((r: { email: string }) => r.email));
  const fresh = emails.filter((e) => !already.has(e));

  if (fresh.length) {
    const { error } = await supabase
      .from("allowed_emails")
      .insert(fresh.map((email) => ({ email, note })));
    if (error) return { error: "Couldn't save those emails. Please try again." };
  }

  const parts = [`Added ${plural(fresh.length, "email", "emails")}.`];
  if (already.size) parts.push(`${already.size} ${already.size === 1 ? "was" : "were"} already on the list.`);

  const problems: string[] = [];
  if (invite && fresh.length) {
    const admin = createAdminClient();
    if (!admin) {
      problems.push(`No invites were sent. ${NO_KEY}`);
    } else {
      const site = await siteUrl();
      let sent = 0;
      for (const email of fresh) {
        const result = await sendInviteEmail(admin, email, site);
        if (result.ok) sent++;
        else problems.push(`${email}: ${result.error}`);
      }
      if (sent) parts.push(`Sent ${plural(sent, "invite", "invites")}.`);
    }
  }

  revalidatePath("/admin/members");
  return { message: parts.join(" "), problems };
}

export async function removeEmail(formData: FormData) {
  const supabase = await createClient();
  if (!(await isAdmin(supabase))) return;
  const email = String(formData.get("email") ?? "");
  await supabase.from("allowed_emails").delete().eq("email", email);
  revalidatePath("/admin/members");
}

// One button per person on the list: "Email invite" or "Temporary password".
export async function memberAction(_prev: RowState, formData: FormData): Promise<RowState> {
  const supabase = await createClient();
  if (!(await isAdmin(supabase))) return { error: "Only admins can do this." };
  const admin = createAdminClient();
  if (!admin) return { error: NO_KEY };

  const email = String(formData.get("email") ?? "").toLowerCase();
  const { data: listed } = await supabase.from("allowed_emails").select("email").eq("email", email).maybeSingle();
  if (!listed) return { error: "That email isn't on the list any more." };

  const existing = (await listAccounts(admin)).get(email);
  let state: RowState;
  if (formData.get("do") === "password") {
    const result = await setTemporaryPassword(admin, email, existing);
    state = result.ok ? { password: result.password } : { error: result.error };
  } else {
    const result = await sendInviteEmail(admin, email, await siteUrl());
    state = result.ok ? { message: result.note } : { error: result.error };
  }
  revalidatePath("/admin/members");
  return state;
}
