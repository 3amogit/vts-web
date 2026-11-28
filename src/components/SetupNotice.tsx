// Shown while the Supabase keys have not been added yet.
export function SetupNotice() {
  return (
    <div className="card">
      <p className="hand text-xl text-coral">nearly there…</p>
      <h1 className="mt-1 text-xl font-bold">Almost ready</h1>
      <p className="mt-3 text-muted">
        The site isn&apos;t connected to its database yet, so sign up and login are
        switched off. Add the Supabase keys described in the README (under
        &ldquo;Setup&rdquo;) and redeploy, and this will turn into the login form.
      </p>
    </div>
  );
}
