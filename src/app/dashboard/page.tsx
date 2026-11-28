import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCourse, getLessonOrder } from "@/lib/course";
import { getLearner } from "@/lib/progress";
import { canOpenLesson } from "@/lib/access";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { SetupNotice } from "@/components/SetupNotice";
import { ProgressBar } from "@/components/ProgressBar";

export const metadata: Metadata = { title: "My progress" };

export default async function DashboardPage() {
  if (!isSupabaseConfigured()) {
    return (
      <div className="mx-auto max-w-md px-4 py-12">
        <SetupNotice />
      </div>
    );
  }

  const learner = await getLearner();
  if (!learner) redirect("/login?next=/dashboard");
  const { profile, progressBySlug } = learner;

  const course = getCourse();
  const allLessons = getLessonOrder(course);
  const completed = allLessons.filter((l) => progressBySlug.get(l.slug)?.completed_at).length;
  const percent = allLessons.length ? Math.round((completed / allLessons.length) * 100) : 0;
  const nextLesson =
    allLessons.find((l) => !progressBySlug.get(l.slug)?.completed_at) ?? null;
  const nextStarted = nextLesson ? progressBySlug.has(nextLesson.slug) : false;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold tracking-tight">
        {profile?.display_name ? `Hi ${profile.display_name}` : "Your progress"}
      </h1>

      <div className="card mt-6">
        <div className="flex items-baseline justify-between">
          <p className="font-medium">
            {completed} of {allLessons.length} lessons complete
          </p>
          <p className="text-sm text-muted">{percent}%</p>
        </div>
        <ProgressBar value={percent} className="mt-3" />
        <div className="mt-5">
          {nextLesson ? (
            <Link href={`/lessons/${nextLesson.slug}`} className="btn-primary">
              {nextStarted ? "Continue" : completed === 0 ? "Start" : "Next"}: {nextLesson.title}
            </Link>
          ) : (
            <p className="font-medium text-accent">
              You&apos;ve finished the whole course. Well done!
            </p>
          )}
        </div>
      </div>

      <div className="mt-10 space-y-8">
        {course.modules.map((mod, i) => {
          const done = mod.lessons.filter((l) => progressBySlug.get(l.slug)?.completed_at).length;
          return (
            <section key={mod.id}>
              <div className="flex items-baseline justify-between">
                <h2 className="text-lg font-semibold">
                  Module {i + 1}: {mod.title}
                </h2>
                <span className="text-sm text-muted">
                  {done}/{mod.lessons.length}
                </span>
              </div>
              <ul className="mt-3 space-y-2">
                {mod.lessons.map((lesson) => {
                  const row = progressBySlug.get(lesson.slug);
                  const status = row?.completed_at
                    ? "Done"
                    : row
                      ? `Step ${Math.min(row.current_step + 1, lesson.steps.length)} of ${lesson.steps.length}`
                      : "Not started";
                  const open = canOpenLesson(lesson, profile);
                  return (
                    <li key={lesson.slug}>
                      <Link
                        href={open ? `/lessons/${lesson.slug}` : "#"}
                        aria-disabled={!open}
                        className="card flex items-center justify-between gap-4 p-4 transition hover:border-accent"
                      >
                        <span>
                          <span className="font-medium">{lesson.title}</span>
                          {lesson.summary && (
                            <span className="block text-sm text-muted">{lesson.summary}</span>
                          )}
                        </span>
                        <span
                          className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${
                            row?.completed_at
                              ? "bg-accent-soft text-accent"
                              : "bg-background text-muted"
                          }`}
                        >
                          {open ? status : "Locked"}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
