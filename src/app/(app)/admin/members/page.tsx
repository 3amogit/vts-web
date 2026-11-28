import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { isAdmin } from "@/lib/admin";
import { isMembershipRequired } from "@/lib/membership";
import { emailsEnabled } from "@/lib/login-options";
import { AddEmailsForm } from "@/components/AddEmailsForm";
import { MemberRowActions } from "@/components/MemberRowActions";
import { createAdminClient } from "@/lib/supabase/admin";
import { accountStatus, listAccounts, type AccountStatus } from "@/lib/member-accounts";
import { removeEmail } from "./actions";

export const metadata: Metadata = { title: "Members" };

type Row = { email: string; note: string | null; created_at: string };

export default async function MembersAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  if (!isSupabaseConfigured()) redirect("/");
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/admin/members");
  if (!(await isAdmin(supabase))) notFound();

  const { q } = await searchParams;
  let query = supabase
    .from("allowed_emails")
    .select("email, note, created_at")
    .order("created_at", { ascending: false });
  if (q) query = query.ilike("email", `%${q.toLowerCase()}%`);
  const { data } = await query.returns<Row[]>();
  const rows = data ?? [];

  // Whether each person has a login yet (needs the secret key).
  const admin = createAdminClient();
  const accounts = admin ? await listAccounts(admin) : null;
  const statusOf = (email: string): AccountStatus | null =>
    accounts ? accountStatus(accounts.get(email)) : null;

  const providers = (process.env.MEMBERSHIP_PROVIDER ?? "").toLowerCase();
  const lockOn = isMembershipRequired() && providers.includes("allowlist");

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
      <p className="hand -rotate-1 text-2xl text-coral">who gets in</p>
      <h1 className="mt-1 text-4xl font-extrabold tracking-tight">Members</h1>
      <p className="mt-3 max-w-2xl text-muted">
        People on this list can use the course. There&apos;s no public sign-up, so
        each person gets their login from here: an invite email, or a temporary
        password you send them. Removing someone takes away their access straight away.
      </p>

      <p
        className={`mt-6 inline-block rounded-full px-4 py-2 text-sm font-semibold ${
          lockOn ? "bg-lime" : "bg-coral/15 text-[#8a2e18]"
        }`}
      >
        {lockOn
          ? "The lock is on: only people on this list (and admins) can see the course."
          : "The lock is off: anyone who logs in can see the course. See the setup guide to turn it on."}
      </p>

      {!admin && (
        <p className="mt-3 rounded-2xl bg-coral/15 px-4 py-3 text-sm text-[#8a2e18]">
          To make logins and send invites, add <code>SUPABASE_SECRET_KEY</code> in Vercel
          (see the setup guide), then redeploy.
        </p>
      )}

      <div className="mt-8 grid gap-5 lg:grid-cols-5">
        <section className="card lg:col-span-2 self-start">
          <h2 className="mb-4 text-xl font-bold">Add people</h2>
          <AddEmailsForm emailsOn={emailsEnabled()} />
        </section>

        <section className="card lg:col-span-3">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="text-xl font-bold">
              On the list <span className="text-muted">({rows.length}{q ? " found" : ""})</span>
            </h2>
            <form className="flex gap-2">
              <input
                name="q"
                defaultValue={q}
                placeholder="Search emails"
                className="w-44 rounded-full border border-border bg-background px-4 py-2 text-sm outline-none focus:border-ink"
              />
            </form>
          </div>

          {rows.length === 0 ? (
            <p className="mt-6 text-muted">
              {q ? "No emails match that search." : "Nobody yet. Add the first emails on the left."}
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-border">
              {rows.map((row) => (
                <li key={row.email} className="flex items-start justify-between gap-4 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-center gap-2">
                      <span className="truncate font-medium">{row.email}</span>
                      <StatusPill status={statusOf(row.email)} />
                    </p>
                    <p className="text-xs text-muted">
                      Added {new Date(row.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                      {row.note ? ` · ${row.note}` : ""}
                    </p>
                    {admin && <MemberRowActions email={row.email} />}
                  </div>
                  <form action={removeEmail}>
                    <input type="hidden" name="email" value={row.email} />
                    <button
                      type="submit"
                      className="rounded-full px-3 py-1.5 text-sm font-semibold text-muted hover:bg-coral/15 hover:text-[#8a2e18]"
                    >
                      Remove
                    </button>
                  </form>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

function StatusPill({ status }: { status: AccountStatus | null }) {
  if (!status) return null;
  const look = {
    active: ["bg-lime text-ink", "Logged in"],
    invited: ["bg-accent-soft text-ink", "Not logged in yet"],
    none: ["bg-background text-muted", "No login yet"],
  }[status];
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${look[0]}`}>{look[1]}</span>;
}
