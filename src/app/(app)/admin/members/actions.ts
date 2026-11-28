"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { isAdmin } from "@/lib/admin";

export type AddState = { message?: string; error?: string } | undefined;

const EMAIL = /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/;

// Pull email addresses out of whatever was pasted: one per line, commas,
// spaces, or "Name <email>" all work.
function parseEmails(text: string) {
  const found = text
    .split(/[\s,;]+/)
    .map((part) => part.replace(/^<|>$/g, "").trim().toLowerCase())
    .filter((part) => EMAIL.test(part));
  return [...new Set(found)];
}

export async function addEmails(_prev: AddState, formData: FormData): Promise<AddState> {
  const supabase = await createClient();
  if (!(await isAdmin(supabase))) return { error: "Only admins can do this." };

  const emails = parseEmails(String(formData.get("emails") ?? ""));
  const note = String(formData.get("note") ?? "").trim() || null;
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

  revalidatePath("/admin/members");
  const parts = [`Added ${fresh.length} ${fresh.length === 1 ? "email" : "emails"}.`];
  if (already.size) parts.push(`${already.size} ${already.size === 1 ? "was" : "were"} already on the list.`);
  return { message: parts.join(" ") };
}

export async function removeEmail(formData: FormData) {
  const supabase = await createClient();
  if (!(await isAdmin(supabase))) return;
  const email = String(formData.get("email") ?? "");
  await supabase.from("allowed_emails").delete().eq("email", email);
  revalidatePath("/admin/members");
}
