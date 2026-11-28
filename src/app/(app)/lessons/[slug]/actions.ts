"use server";

import { revalidatePath } from "next/cache";
import { getLesson } from "@/lib/course";
import { createClient } from "@/lib/supabase/server";
import { hasAccess } from "@/lib/membership";

type Result = { ok: true } | { ok: false; error: string };

async function signedIn() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  // Lessons are for paying members only.
  if (user && !(await hasAccess(supabase, user))) {
    return { supabase, user: null };
  }
  return { supabase, user };
}

// Saves the learner's answer to one step (if the step asks a question) and
// remembers which step they should see next time.
export async function saveStep(
  lessonSlug: string,
  stepId: string,
  answer: string | null,
  nextStep: number,
): Promise<Result> {
  const lesson = getLesson(lessonSlug);
  const step = lesson?.steps.find((s) => s.id === stepId);
  if (!lesson || !step) return { ok: false, error: "That lesson step no longer exists." };

  const { supabase, user } = await signedIn();
  if (!user) return { ok: false, error: "Your login has expired. Please log in again." };

  if (step.type !== "read" && answer !== null) {
    const trimmed = answer.trim().slice(0, 10000);
    if (step.type === "choice" && trimmed && !step.options.includes(trimmed)) {
      return { ok: false, error: "Please pick one of the options." };
    }
    const { error } = await supabase.from("answers").upsert({
      user_id: user.id,
      lesson_slug: lessonSlug,
      step_id: stepId,
      answer: { value: trimmed },
    });
    if (error) return { ok: false, error: "We couldn't save your answer. Please try again." };
  }

  const current = Math.max(0, Math.min(nextStep, lesson.steps.length - 1));
  const { error } = await supabase
    .from("lesson_progress")
    .upsert({ user_id: user.id, lesson_slug: lessonSlug, current_step: current });
  if (error) return { ok: false, error: "We couldn't save your progress. Please try again." };

  return { ok: true };
}

export async function completeLesson(lessonSlug: string): Promise<Result> {
  const lesson = getLesson(lessonSlug);
  if (!lesson) return { ok: false, error: "That lesson no longer exists." };

  const { supabase, user } = await signedIn();
  if (!user) return { ok: false, error: "Your login has expired. Please log in again." };

  const { error } = await supabase.from("lesson_progress").upsert({
    user_id: user.id,
    lesson_slug: lessonSlug,
    current_step: 0,
    completed_at: new Date().toISOString(),
  });
  if (error) return { ok: false, error: "We couldn't save your progress. Please try again." };

  revalidatePath("/dashboard");
  return { ok: true };
}
