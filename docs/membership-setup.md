# Only letting paying members in

The app checks whether each logged-in person has an **active paid
subscription on your Circle paywall**, using the email they logged in with.
People without one see a "Join on Circle" page instead of the course.

The answer is saved in the app's own database (the `memberships` table) and
re-checked every hour, so if someone cancels, they lose access once their
paid period ends. Circle is just the first "source": switching to Stripe or
anything else later means adding one file in `src/lib/membership/`.

Until you finish the steps below, everyone who logs in can still see the
course, so nothing breaks while you set up.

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
| `MEMBERSHIP_PROVIDER` | `circle` |

Add `MEMBERSHIP_PROVIDER` **last**: it's the switch that turns the check on.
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

- **"I paid but I'm stuck on the join page."** They must log in with the same
  email they used on Circle. They can press "I've paid, check again".
- **Why does someone have or not have access?** In Supabase, open **Table
  Editor → memberships**. The `detail` column says what the last check found.
