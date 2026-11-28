import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCourse, getLessonOrder, type Lesson } from "@/lib/course";
import { getLearner } from "@/lib/progress";
import { canOpenLesson } from "@/lib/access";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { SetupNotice } from "@/components/SetupNotice";
import { ProgressBar } from "@/components/ProgressBar";
import { ProgressRing } from "@/components/ProgressRing";

export const metadata: Metadata = { title: "My course" };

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
  const { supabase, user, profile, progressBySlug } = learner;

  const course = getCourse();
  const allLessons = getLessonOrder(course);
  const lessonBySlug = new Map(allLessons.map((l) => [l.slug, l]));

  const [{ data: recentAnswers }, { count: answerCount }] = await Promise.all([
    supabase
      .from("answers")
      .select("lesson_slug, step_id, answer, updated_at")
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false })
      .limit(3)
      .returns<{ lesson_slug: string; step_id: string; answer: { value?: string } }[]>(),
    supabase
      .from("answers")
      .select("step_id", { count: "exact", head: true })
      .eq("user_id", user.id),
  ]);

  const isDone = (l: Lesson) => Boolean(progressBySlug.get(l.slug)?.completed_at);
  const completed = allLessons.filter(isDone).length;
  const percent = allLessons.length ? Math.round((completed / allLessons.length) * 100) : 0;

  const current = allLessons.find((l) => !isDone(l)) ?? null;
  const currentRow = current ? progressBySlug.get(current.slug) : undefined;
  const currentStep = currentRow ? Math.min(currentRow.current_step, (current?.steps.length ?? 1) - 1) : 0;
  const currentModuleIndex = current
    ? course.modules.findIndex((m) => m.lessons.some((l) => l.slug === current.slug))
    : course.modules.length - 1;
  const currentModule = course.modules[currentModuleIndex];

  const name = profile?.display_name;
  const greeting =
    completed === 0 && !currentRow
      ? "let's begin!"
      : current
        ? "good to see you again"
        : "you did it!";

  const notes = (recentAnswers ?? [])
    .map((row) => {
      const lesson = lessonBySlug.get(row.lesson_slug);
      const step = lesson?.steps.find((s) => s.id === row.step_id);
      const value = row.answer?.value?.trim();
      if (!lesson || !step || step.type === "read" || !value) return null;
      return { lesson, prompt: step.prompt, value };
    })
    .filter((n) => n !== null);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      {/* Greeting */}
      <div>
        <p className="hand -rotate-1 text-2xl text-coral">{greeting}</p>
        <h1 className="mt-1 text-4xl font-extrabold tracking-tight sm:text-5xl">
          {name ? `Hi ${name}.` : "Hi there."}
        </h1>
      </div>

      <div className="mt-8 grid gap-5 lg:grid-cols-3">
        {/* Where you are now */}
        <section className="relative overflow-hidden rounded-3xl bg-ink p-7 text-paper sm:p-9 lg:col-span-2">
          <span
            aria-hidden
            className="pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full bg-lime/90"
          />
          {current ? (
            <div className="relative">
              <p className="text-sm font-semibold tracking-wide text-paper/60 uppercase">
                {currentRow ? "Continue where you left off" : completed === 0 ? "Your first lesson" : "Up next"}
              </p>
              <p className="mt-6 text-sm font-medium text-lime">
                Module {currentModuleIndex + 1} · {currentModule.title}
              </p>
              <h2 className="mt-1 max-w-md text-3xl font-extrabold tracking-tight sm:text-4xl">
                {current.title}
              </h2>
              {current.summary && <p className="mt-2 max-w-md text-paper/70">{current.summary}</p>}

              <div className="mt-8 max-w-md">
                <div className="flex justify-between text-sm text-paper/70">
                  <span>
                    Step {currentStep + 1} of {current.steps.length}
                  </span>
                  <span>{Math.round((currentStep / current.steps.length) * 100)}%</span>
                </div>
                <ProgressBar
                  value={(currentStep / current.steps.length) * 100}
                  tone="lime"
                  className="mt-2 bg-paper/15"
                />
              </div>

              <Link href={`/lessons/${current.slug}`} className="btn-coral mt-8">
                {currentRow ? "Continue lesson" : "Start lesson"} <span aria-hidden>→</span>
              </Link>
            </div>
          ) : (
            <div className="relative">
              <p className="text-sm font-semibold tracking-wide text-paper/60 uppercase">Course complete</p>
              <h2 className="mt-6 max-w-md text-3xl font-extrabold tracking-tight sm:text-4xl">
                You&apos;ve finished every lesson.
              </h2>
              <p className="hand mt-3 text-2xl text-lime">now go get that first customer!</p>
            </div>
          )}
        </section>

        {/* Overall progress */}
        <section className="card flex flex-col">
          <p className="text-sm font-semibold tracking-wide text-muted uppercase">Your progress</p>
          <div className="mt-4 flex items-center gap-5">
            <ProgressRing value={percent} />
            <div>
              <p className="text-3xl font-extrabold">
                {completed}
                <span className="text-lg font-semibold text-muted">/{allLessons.length}</span>
              </p>
              <p className="text-sm text-muted">lessons complete</p>
            </div>
          </div>
          <dl className="mt-auto grid grid-cols-2 gap-3 pt-6">
            <div className="rounded-2xl bg-background p-4">
              <dt className="text-xs font-medium text-muted">Modules</dt>
              <dd className="mt-1 text-xl font-bold">
                {course.modules.filter((m) => m.lessons.every(isDone)).length}/{course.modules.length}
              </dd>
            </div>
            <div className="rounded-2xl bg-background p-4">
              <dt className="text-xs font-medium text-muted">Answers written</dt>
              <dd className="mt-1 text-xl font-bold">{answerCount ?? 0}</dd>
            </div>
          </dl>
        </section>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        {/* Course map */}
        <section className="card lg:col-span-2">
          <div className="flex items-baseline justify-between">
            <h2 className="text-xl font-bold">The course</h2>
            {course.placeholder && <span className="placeholder-badge">Placeholder content</span>}
          </div>

          <ol className="mt-6 space-y-8">
            {course.modules.map((mod, i) => {
              const done = mod.lessons.filter(isDone).length;
              const modPct = Math.round((done / mod.lessons.length) * 100);
              const isCurrentModule = i === currentModuleIndex && current !== null;
              return (
                <li key={mod.id}>
                  <div className="flex items-center gap-4">
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-bold ${
                        done === mod.lessons.length
                          ? "bg-lime"
                          : isCurrentModule
                            ? "bg-ink text-paper"
                            : "bg-background text-muted"
                      }`}
                    >
                      {done === mod.lessons.length ? "✓" : i + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-3">
                        <h3 className="truncate font-bold">{mod.title}</h3>
                        <span className="shrink-0 text-sm text-muted">
                          {done}/{mod.lessons.length}
                        </span>
                      </div>
                      <ProgressBar value={modPct} className="mt-2" />
                    </div>
                  </div>

                  <ul className="mt-3 ml-5 space-y-1 border-l-2 border-dashed border-border pl-9">
                    {mod.lessons.map((lesson) => {
                      const row = progressBySlug.get(lesson.slug);
                      const open = canOpenLesson(lesson, profile);
                      const isCurrent = current?.slug === lesson.slug;
                      const status = !open
                        ? "Locked"
                        : row?.completed_at
                          ? "Done"
                          : row
                            ? `Step ${Math.min(row.current_step + 1, lesson.steps.length)} of ${lesson.steps.length}`
                            : `${lesson.steps.length} steps`;
                      return (
                        <li key={lesson.slug}>
                          <Link
                            href={open ? `/lessons/${lesson.slug}` : "#"}
                            aria-disabled={!open}
                            className={`flex items-center justify-between gap-4 rounded-2xl px-4 py-3 transition ${
                              isCurrent ? "bg-accent-soft" : "hover:bg-background"
                            }`}
                          >
                            <span className="min-w-0">
                              <span className="block font-medium">{lesson.title}</span>
                              {isCurrent && <span className="hand text-sm text-coral">you&apos;re here</span>}
                            </span>
                            <span
                              className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                                row?.completed_at ? "bg-lime text-ink" : "bg-background text-muted"
                              }`}
                            >
                              {status}
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </li>
              );
            })}
          </ol>
        </section>

        {/* Recent answers */}
        <section className="card self-start">
          <h2 className="text-xl font-bold">Your latest notes</h2>
          {notes.length === 0 ? (
            <p className="mt-4 text-muted">
              Your answers will show up here as you work through the lessons.{" "}
              <span className="hand text-ink">they add up fast!</span>
            </p>
          ) : (
            <ul className="mt-4 space-y-4">
              {notes.map((note, i) => (
                <li key={i} className="rounded-2xl bg-background p-4">
                  <p className="text-xs font-medium text-muted">{note.lesson.title}</p>
                  <p className="mt-1 text-sm font-semibold">{note.prompt}</p>
                  <p className="hand mt-2 line-clamp-3 text-lg leading-snug">{note.value}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
