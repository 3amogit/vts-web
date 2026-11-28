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

There is **no public sign-up**. The site's front page goes straight to the
login, and each person gets their login from you on the **Members** page.

## 1. Make yourself an admin (once)

In Supabase, open **SQL Editor**, paste this (with your email), and click
**Run**:

```sql
update public.profiles set is_admin = true
where id = (select id from auth.users where email = 'you@example.com');
```

Refresh the site. You'll see a **Members** link at the top. Admins can always
see the course.

## 2. Let the site make logins (once)

The Members page needs Supabase's server-only key to make logins for people.

1. In Supabase, go to **Project Settings → API Keys**.
2. Under **Secret keys**, create one if there isn't one (name it "vts-web"),
   then copy it. It starts with `sb_secret_`. Never paste it anywhere except
   Vercel.
3. In Vercel → **Settings → Environment Variables**, add `SUPABASE_SECRET_KEY`
   with that value.

## 3. Turn off public sign-up in Supabase (once)

In Supabase → **Authentication → Sign In / Providers**, switch **off**
"Allow new users to sign up" and click **Save**. Now only logins made on the
Members page exist. Google login still works for people who already have a
login with the same email.

Also check **Authentication → URL Configuration → Redirect URLs** includes
`https://vts-web-one.vercel.app/**` (with your real site address), so the links
in emails come back to your site.

## 4. Add people

Open **Members**, paste one or more emails (a list from a spreadsheet is
fine), and click **Add to list**. Then give each person their login in one of
two ways:

- **Invite email** (tick "Email each person an invite", or press **Email
  invite** next to someone). They get an email, click the link, and choose
  their own password. This needs your own email sender, see step 6.
- **Temporary password** (press **Temporary password** next to someone). The
  page shows a password like `k7mp-x3qa-9fht` once. Send it to them privately
  (for example in a Circle message). When they log in with it, the site asks
  them to choose their own password straight away. Pressing it again gives
  them a new one, which is also how you help someone who's locked out.

Each person shows "No login yet", "Not logged in yet" or "Logged in".
**Remove** takes away their access straight away.

## 5. Turn the lock on

In Vercel → **Settings → Environment Variables**, add:

| Name | Value |
| --- | --- |
| `MEMBERSHIP_PROVIDER` | `allowlist` |
| `MEMBERSHIP_JOIN_URL` | optional: where people can join or ask for access |

Then **Deployments → Redeploy**. The Members page shows whether the lock is on.

## 6. Send emails from your own address (for invites)

Supabase's built-in email only sends to people on your Supabase team, a few
per hour, so invites and "forgot password" emails won't reach members until
you connect an email sender. Temporary passwords work without this.

1. Make a free account with an email sender such as Resend (resend.com) and
   add your domain there, following their steps.
2. Create an SMTP password / API key there.
3. In Supabase → **Authentication → Emails → SMTP Settings**, switch on
   custom SMTP and fill in the details they give you (host, port, username,
   password, and a sender like `hello@yourdomain.com`).
4. Optional: in **Authentication → Emails → Templates → Invite user**, change
   the wording to match your brand.
5. In Vercel, add `EMAILS_ENABLED` = `true` and redeploy. This switches on
   "Forgot password?" emails and ticks the invite box by default. Until then,
   "Forgot password?" tells people to ask you for a new temporary password.

## Bringing back the front page

The old landing page is still in the code. To show it again, add
`SHOW_LANDING_PAGE` = `true` in Vercel and redeploy.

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

## After changing a setting in Vercel

Vercel only uses new or changed Environment Variables after the site is built
again. Either go to **Deployments → Redeploy**, or merge any change into
`main` (every merge rebuilds the live site).
