import Link from "next/link";
import { redirect } from "next/navigation";
import { getCourse } from "@/lib/course";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export default async function HomePage() {
  // Logged-in learners go straight to their course dashboard.
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) redirect("/dashboard");
  }

  // The course is members-only, so visitors go straight to the login page.
  // To bring this landing page back, set SHOW_LANDING_PAGE=true in Vercel.
  if (process.env.SHOW_LANDING_PAGE !== "true") redirect("/login");

  const course = getCourse();
  // Where new people can join (e.g. the Circle page). Optional.
  const joinUrl = process.env.MEMBERSHIP_JOIN_URL;
  const lessonCount = course.modules.reduce((n, m) => n + m.lessons.length, 0);

  return (
    <div className="bg-paper">
      <section className="relative overflow-hidden">
        <div className="mx-auto max-w-6xl px-4 pt-16 pb-20 sm:px-6 sm:pt-24 sm:pb-28">
          {course.placeholder && <span className="placeholder-badge">Placeholder content</span>}
          <p className="hand mt-6 -rotate-1 text-2xl text-coral">start before you feel ready</p>
          <h1 className="mt-2 max-w-3xl text-5xl leading-[1.05] font-extrabold tracking-tight sm:text-7xl">
            Turn what you know into a business{" "}
            <span className="highlight italic">people pay for.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-muted">{course.description}</p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/login" className="btn-coral">
              Log in <span aria-hidden>→</span>
            </Link>
            {joinUrl && (
              <a href={joinUrl} className="btn-secondary">
                Join the course
              </a>
            )}
          </div>
        </div>
        <span
          aria-hidden
          className="pointer-events-none absolute -right-32 -bottom-40 hidden h-[28rem] w-[28rem] rounded-full bg-lime md:block"
        />
      </section>

      <section className="bg-ink text-paper">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <p className="text-sm font-semibold tracking-wide text-paper/60 uppercase">
            {course.modules.length} modules · {lessonCount} lessons
          </p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">What you&apos;ll work through</h2>
          <ol className="mt-10 grid gap-4 md:grid-cols-3">
            {course.modules.map((mod, i) => (
              <li key={mod.id} className="rounded-3xl bg-paper/5 p-6 ring-1 ring-paper/10">
                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-full font-bold text-ink ${
                    i % 2 === 0 ? "bg-lime" : "bg-coral"
                  }`}
                >
                  {i + 1}
                </span>
                <h3 className="mt-5 text-xl font-bold">{mod.title}</h3>
                {mod.description && <p className="mt-2 text-paper/70">{mod.description}</p>}
                <p className="hand mt-4 text-lg text-lime">
                  {mod.lessons.length} {mod.lessons.length === 1 ? "lesson" : "lessons"}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
}
