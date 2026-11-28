import type { Lesson } from "./course";

// Paid access is not switched on yet: every signed-in learner can open every
// lesson. When payments are added (one-time or monthly, still to be decided),
// Stripe will set profiles.has_paid_access = true and we flip this switch.
export const PAID_ACCESS_ENABLED = false;

export type AccessProfile = { has_paid_access: boolean } | null;

export function canOpenLesson(lesson: Lesson, profile: AccessProfile) {
  if (!PAID_ACCESS_ENABLED) return true;
  if (lesson.free) return true;
  return profile?.has_paid_access === true;
}
