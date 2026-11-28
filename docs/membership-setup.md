# Choosing who can use the course

There are two ways to let people in. You can use either one, or both at once
(being on either is enough):

- **Allowed emails list** (works now): you add people's emails on the
  **Members** page in the app. Simple and needs no other accounts.
- **Circle** (for later): anyone with an active paid subscription on your
  Circle paywall gets in automatically.

Everyone else who logs in sees a "The course is for members" page.

Until you finish the steps below, everyone who logs in can still see the
course, so nothing breaks while you set up.

---

# Option A: Allowed emails list

## 1. Make yourself an admin (once)

1. Sign up on your site with your own email, if you haven't already.
2. In Supabase, open **SQL Editor**, paste this (with your email), and click
   **Run**:

   ```sql
   update public.profiles set is_admin = true
   where id = (select id from auth.users where email = 'you@example.com');
   ```

3. Refresh the site. You'll see a **Members** link at the top. Admins can
   always see the course.

## 2. Add people

Open **Members**, paste one or more emails (a list from a spreadsheet is
fine), and click **Add to list**. People then sign up or log in with that
exact email. **Remove** takes access away straight away.

## 3. Turn the lock on

In Vercel → **Settings → Environment Variables**, add:

| Name | Value |
| --- | --- |
| `MEMBERSHIP_PROVIDER` | `allowlist` |
| `MEMBERSHIP_JOIN_URL` | optional: where people can join or ask for access |

Then **Deployments → Redeploy**. The Members page shows whether the lock is on.

Keep Supabase's **Confirm email** setting on (Authentication → Sign In /
Providers → Email). It stops someone signing up with an email that isn't theirs.

---

# Option B: Circle (later)

The app checks whether each logged-in person has an **active paid
subscription on your Circle paywall**, using the email they logged in with.
The answer is saved in the app's own database (the `memberships` table) and
re-checked every hour, so if someone cancels, they lose access once their
paid period ends.

To use both, set `MEMBERSHIP_PROVIDER` to `allowlist,circle`.

## 1. Create a Circle API token

1. In Circle, go to **Settings → Developers → API tokens** (needs a plan with
   API access).
2. Click **Create token**, choose type **Admin V2**, and name it "VTS website".
3. Copy the token. Don't paste it anywhere except Vercel in step 3.

## 2. Copy your Supabase secret key

The app needs to save membership results in a table learners can't edit, so
it needs Supabase's server-only key.

1. In Supabase, go to **Project Settings → API Keys**.
2. Under **Secret keys**, create one if there isn't one (name it "vts-web"),
   then copy it. It starts with `sb_secret_`.
3. Only ever put this in Vercel. Never in the website code or in chat.

## 3. Add the settings in Vercel

Open your project → **Settings → Environment Variables** and add:

| Name | Value |
| --- | --- |
| `SUPABASE_SECRET_KEY` | the `sb_secret_...` key from step 2 |
| `CIRCLE_API_TOKEN` | the Circle token from step 1 |
| `MEMBERSHIP_JOIN_URL` | the link where people join and pay on Circle |
| `MEMBERSHIP_PROVIDER` | `circle` (or `allowlist,circle` to use both) |

Add or change `MEMBERSHIP_PROVIDER` **last**: it's the switch that turns the check on.
Then go to **Deployments** and **Redeploy** the latest one.

### Optional settings

| Name | What it does |
| --- | --- |
| `CIRCLE_PAYWALL_IDS` | Only count subscriptions to these paywalls (comma-separated ids). Leave out to accept any paid Circle paywall. |
| `CIRCLE_ACCESS_RULE` | `member` lets any active Circle member in, paid or not. Default is `subscription`. |
| `MEMBERSHIP_RECHECK_MINUTES` | How often to re-check with Circle. Default `60`. |

## Turning it off

Delete `MEMBERSHIP_PROVIDER` in Vercel and redeploy. Everyone who logs in can
see the course again.

## Troubleshooting

- **"I'm on the list but stuck on the join page."** They must log in with
  exactly the email on the list.
- **"I paid but I'm stuck on the join page."** They must log in with the same
  email they used on Circle. They can press "I've paid, check again".
- **Why does someone have or not have access?** In Supabase, open **Table
  Editor → memberships**. The `detail` column says what the last check found.
