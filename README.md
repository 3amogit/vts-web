# VTS course web app

An online course that walks people through starting a business, one small
step at a time. Members get a login from the admin (on the Members page),
work through lessons that ask them questions, and their answers and progress
are saved. There is no public sign-up.

- **Website:** Next.js (React), hosted on Vercel for now.
- **Accounts and database:** Supabase. Members log in with email and
  password (a temporary one or an invite to start), an emailed login link,
  Google, or Apple
  ([setup steps](docs/login-setup.md)).
- **Lesson text:** plain files in [`content/`](content/README.md), editable without code.
- **Database setup:** [`supabase/migrations/`](supabase/migrations), including
  the security rules that keep each learner's answers private.

Access can be limited to an allowed-emails list managed on the in-app
**Members** page, and/or to paying members of the Circle community
([setup steps](docs/membership-setup.md)). Both plug into one swappable
"membership" check, so other sources (e.g. Stripe) can be added later.

Payments themselves happen on Circle.

## Setup

### 1. Create the database tables in Supabase

If your Supabase project is linked to this GitHub repo, the files in
`supabase/migrations/` are applied automatically when changes reach the main
branch. Otherwise, open your project in Supabase, go to **SQL Editor**, paste
the contents of `supabase/migrations/20261128000000_initial_schema.sql`, and
click **Run**.

### 2. Tell Supabase your site's address

In Supabase, go to **Authentication → URL Configuration**:

- **Site URL:** your Vercel address, e.g. `https://vts-web.vercel.app`
- **Redirect URLs:** add `https://vts-web.vercel.app/auth/callback` and
  `http://localhost:3000/auth/callback`

This makes the "confirm your email" link bring people back to your site.

### 3. Add the keys to Vercel

In Supabase, open **Project Settings → API** (or the **Connect** button) and
find the **Project URL** and the **anon / publishable key**. Both are safe to
use in a website; never use the `service_role` / secret key here.

In Vercel, open your project → **Settings → Environment Variables**, and add:

| Name | Value |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | the Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | the anon / publishable key |
| `NEXT_PUBLIC_SITE_URL` | your Vercel address, e.g. `https://vts-web.vercel.app` |

Optional: add `LOGIN_OPTIONS` to choose extra ways to log in (Google, Apple,
email login link). See [docs/login-setup.md](docs/login-setup.md).

Then go to **Deployments**, open the menu on the latest one and choose
**Redeploy**. Until the keys are added, the site shows an "Almost ready"
message instead of the login form.

## Running it on your own computer (optional)

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev                  # open http://localhost:3000
```

## Moving from Vercel to Netlify later

Nothing here is Vercel-only. On Netlify, import the repo, keep the default
Next.js settings, add the same environment variables (with the new site
address), and update the Supabase URL settings from step 2.
