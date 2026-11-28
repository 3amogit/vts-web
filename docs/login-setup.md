# Setting up the extra login options

The site can offer four ways to log in:

| Option | Works straight away? |
| --- | --- |
| Email + password | Yes |
| Email me a login link (no password) | Off for now. Needs your own email sender, then add `email_link` and `EMAILS_ENABLED=true` (see membership-setup.md) |
| Continue with Google | After the Google steps below (free, about 15 minutes) |
| Continue with Apple | After the Apple steps below (needs the paid Apple Developer Program, $99/year) |

Which buttons show is controlled by one setting in Vercel called
`LOGIN_OPTIONS`. Only add an option there **after** you've finished its setup,
or its button will show an error.

Throughout, "your Supabase callback address" means:

```
https://YOUR-PROJECT-ID.supabase.co/auth/v1/callback
```

You can copy it exactly from Supabase: **Authentication → Sign In / Providers
→ Google** (or Apple). It's shown as "Callback URL (for OAuth)".

---

## 1. Email login link

Nothing to set up. It's on by default. It uses Supabase's built-in email,
which only sends a few emails per hour. Before launch, connect your own email
service in Supabase under **Authentication → Emails → SMTP Settings** (for
example Resend or Postmark) so emails aren't held back.

---

## 2. Continue with Google

### In Google Cloud

1. Go to <https://console.cloud.google.com> and sign in with your Google account.
2. At the top, click the project picker, then **New project**. Name it
   (e.g. "VTS") and click **Create**. Make sure it's selected afterwards.
3. In the search bar, type **Google Auth Platform** and open it. Click
   **Get started**.
   - App name: your course name. Support email: your email.
   - Audience: **External**.
   - Contact email: your email. Agree and click **Create**.
4. In the left menu, click **Clients**, then **Create client**.
   - Application type: **Web application**. Name: "VTS website".
   - Under **Authorised redirect URIs**, click **Add URI** and paste your
     Supabase callback address.
   - Click **Create**.
5. A box shows a **Client ID** and **Client secret**. Keep this tab open.
6. In the left menu, click **Audience** and click **Publish app**, so anyone
   (not just test users) can log in.

### In Supabase

7. Go to **Authentication → Sign In / Providers → Google**.
8. Turn on **Enable Sign in with Google**, paste the **Client ID** and
   **Client secret** from step 5, and click **Save**.

### In Vercel

9. Go to **Settings → Environment Variables** and add (or edit):
   - Name: `LOGIN_OPTIONS`
   - Value: `google`
10. Go to **Deployments** and **Redeploy** the latest one. The Google button
    now shows on the login and sign-up pages.

---

## 3. Continue with Apple (later)

Apple charges $99/year for the Apple Developer Program. You'll need it anyway
for the iOS app, and Apple requires iOS apps that offer Google login to offer
Apple login too. Do these steps once you've joined.

### In Apple Developer (developer.apple.com → Account)

1. **Certificates, Identifiers & Profiles → Identifiers → +**
   - Choose **App IDs**, then **App**. Description: "VTS".
     Bundle ID: e.g. `com.yourname.vts`. Tick **Sign In with Apple**.
     Click **Continue**, then **Register**.
2. **Identifiers → +** again, this time choose **Services IDs**.
   - Description: "VTS website". Identifier: e.g. `com.yourname.vts.web`.
     Register it.
   - Click it again, tick **Sign In with Apple**, click **Configure**:
     - Primary App ID: the one from step 1.
     - Domains: `YOUR-PROJECT-ID.supabase.co`
     - Return URLs: your Supabase callback address.
   - Click **Save**, **Continue**, **Save**.
3. **Keys → +**. Name it "VTS Sign in with Apple", tick **Sign In with
   Apple**, click **Configure**, choose the App ID from step 1, then
   **Continue** and **Register**.
   - **Download** the key file (it ends in `.p8`). Apple only lets you
     download it once, so keep it somewhere safe. Never paste it in chat.
   - Note the **Key ID** shown on that page, and your **Team ID** (top right
     of the developer site).

### In Supabase

4. Go to **Authentication → Sign In / Providers → Apple** and turn it on.
5. **Client IDs:** the Services ID from step 2 (e.g. `com.yourname.vts.web`).
   When the iOS app exists, add its bundle ID here too, separated by a comma.
6. **Secret Key:** Supabase links to a tool on that page that turns your
   Team ID, Key ID, Services ID and `.p8` file into the secret. Paste the
   result in and click **Save**.
   - This secret expires every 6 months. Put a reminder in your calendar to
     repeat this step.

### In Vercel

7. Change `LOGIN_OPTIONS` to `google,apple` and redeploy.

---

## Turning options off

Edit `LOGIN_OPTIONS` in Vercel to leave out the one you don't want, and
redeploy. Leaving the value empty shows only email + password. People who
already signed up with that option can still log in with an email login link
using the same email address.
