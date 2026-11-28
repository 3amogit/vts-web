import "server-only";
import { createClient } from "./supabase/server";

export type LessonProgressRow = {
  lesson_slug: string;
  current_step: number;
  completed_at: string | null;
};

export type ProfileRow = {
  id: string;
  display_name: string | null;
  has_paid_access: boolean;
};

// The signed-in learner, their profile and all their lesson progress.
export async function getLearner() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const [{ data: profile }, { data: progress }] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, display_name, has_paid_access")
      .eq("id", user.id)
      .maybeSingle<ProfileRow>(),
    supabase
      .from("lesson_progress")
      .select("lesson_slug, current_step, completed_at")
      .eq("user_id", user.id)
      .returns<LessonProgressRow[]>(),
  ]);

  const progressBySlug = new Map<string, LessonProgressRow>();
  for (const row of progress ?? []) progressBySlug.set(row.lesson_slug, row);

  return { supabase, user, profile: profile ?? null, progressBySlug };
}
