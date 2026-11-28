import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getCourse, getLesson, getLessonOrder } from "@/lib/course";
import { getLearner } from "@/lib/progress";
import { canOpenLesson } from "@/lib/access";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { SetupNotice } from "@/components/SetupNotice";
import { LessonPlayer } from "@/components/LessonPlayer";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  return { title: getLesson(slug)?.title ?? "Lesson" };
}

export default async function LessonPage({ params }: Params) {
  const { slug } = await params;
  const lesson = getLesson(slug);
  if (!lesson) notFound();

  if (!isSupabaseConfigured()) {
    return (
      <div className="mx-auto max-w-md px-4 py-12">
        <SetupNotice />
      </div>
    );
  }

  const learner = await getLearner();
  if (!learner) redirect(`/login?next=/lessons/${slug}`);

  if (!canOpenLesson(lesson, learner.profile)) {
    return (
      <div className="mx-auto max-w-md px-4 py-12">
        <div className="card">
          <h1 className="text-xl font-semibold">This lesson is part of the full course</h1>
          <p className="mt-3 text-muted">Unlock the full course to continue.</p>
          <Link href="/dashboard" className="btn-secondary mt-5">
            Back to my progress
          </Link>
        </div>
      </div>
    );
  }

  const { data: answerRows } = await learner.supabase
    .from("answers")
    .select("step_id, answer")
    .eq("user_id", learner.user.id)
    .eq("lesson_slug", slug)
    .returns<{ step_id: string; answer: { value?: string } }[]>();

  const answers: Record<string, string> = {};
  for (const row of answerRows ?? []) answers[row.step_id] = row.answer?.value ?? "";

  const progress = learner.progressBySlug.get(slug);
  const startStep = progress?.completed_at
    ? 0
    : Math.min(progress?.current_step ?? 0, lesson.steps.length - 1);

  const order = getLessonOrder(getCourse());
  const index = order.findIndex((l) => l.slug === slug);
  const nextLesson = order[index + 1];

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:py-14">
      <Link href="/dashboard" className="text-sm font-semibold text-muted hover:text-ink">
        ← My course
      </Link>
      <div className="mt-4">
        {lesson.placeholder && <span className="placeholder-badge">Placeholder lesson</span>}
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight">{lesson.title}</h1>
        {lesson.summary && <p className="mt-2 text-muted">{lesson.summary}</p>}
      </div>
      <LessonPlayer
        lesson={lesson}
        initialAnswers={answers}
        initialStep={startStep}
        alreadyCompleted={Boolean(progress?.completed_at)}
        nextLesson={nextLesson ? { slug: nextLesson.slug, title: nextLesson.title } : null}
      />
    </div>
  );
}
