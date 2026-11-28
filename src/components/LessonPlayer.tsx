"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import type { Lesson, Step } from "@/lib/course";
import { completeLesson, saveStep } from "@/app/(app)/lessons/[slug]/actions";
import { ProgressBar } from "./ProgressBar";

type Props = {
  lesson: Lesson;
  initialAnswers: Record<string, string>;
  initialStep: number;
  alreadyCompleted: boolean;
  nextLesson: { slug: string; title: string } | null;
};

// Shows a lesson one step at a time. Each answer is saved when the learner
// presses "Continue", so they can stop at any point and pick up later.
export function LessonPlayer({
  lesson,
  initialAnswers,
  initialStep,
  alreadyCompleted,
  nextLesson,
}: Props) {
  const [index, setIndex] = useState(initialStep);
  const [answers, setAnswers] = useState(initialAnswers);
  const [finished, setFinished] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const step = lesson.steps[index];
  const total = lesson.steps.length;
  const isLast = index === total - 1;
  const value = answers[step.id] ?? "";
  const needsAnswer = step.type !== "read" && !step.optional && value.trim() === "";

  function goNext() {
    setError(null);
    startTransition(async () => {
      const answer = step.type === "read" ? null : value;
      const saved = await saveStep(lesson.slug, step.id, answer, index + 1);
      if (!saved.ok) return setError(saved.error);
      if (isLast) {
        const done = await completeLesson(lesson.slug);
        if (!done.ok) return setError(done.error);
        setFinished(true);
      } else {
        setIndex(index + 1);
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  if (finished) {
    return (
      <div className="card mt-8 text-center">
        <p className="hand -rotate-2 text-3xl text-coral">nice one!</p>
        <h2 className="mt-2 text-3xl font-extrabold tracking-tight">Lesson complete</h2>
        <p className="mt-2 text-muted">Your answers are saved. You can come back to them any time.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {nextLesson && (
            <Link href={`/lessons/${nextLesson.slug}`} className="btn-primary">
              Next lesson: {nextLesson.title}
            </Link>
          )}
          <Link href="/dashboard" className="btn-secondary">
            Back to my course
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-8">
      <div className="flex items-center justify-between text-sm text-muted">
        <span>
          Step {index + 1} of {total}
        </span>
        {alreadyCompleted && <span>You&apos;ve completed this lesson before</span>}
      </div>
      <ProgressBar value={((index + 1) / total) * 100} className="mt-2 bg-paper" />

      <div className="card mt-6">
        <StepView
          step={step}
          value={value}
          onChange={(v) => setAnswers((prev) => ({ ...prev, [step.id]: v }))}
        />
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded-xl bg-coral/15 px-4 py-3 text-sm text-[#8a2e18]">
          {error}
        </p>
      )}

      <div className="mt-6 flex items-center justify-between">
        <button
          type="button"
          className="btn-secondary"
          onClick={() => {
            setError(null);
            setIndex(index - 1);
          }}
          disabled={index === 0 || pending}
        >
          Back
        </button>
        <button
          type="button"
          className="btn-primary"
          onClick={goNext}
          disabled={pending || needsAnswer}
        >
          {pending ? "Saving…" : isLast ? "Finish lesson" : "Continue"}
        </button>
      </div>
    </div>
  );
}

function StepView({
  step,
  value,
  onChange,
}: {
  step: Step;
  value: string;
  onChange: (value: string) => void;
}) {
  if (step.type === "read") {
    return (
      <div>
        {step.title && <h2 className="text-2xl font-bold tracking-tight">{step.title}</h2>}
        <div className="mt-3 space-y-4 leading-relaxed">
          {step.body.split(/\n\s*\n/).map((para, i) => (
            <p key={i} className="whitespace-pre-line">
              {para}
            </p>
          ))}
        </div>
      </div>
    );
  }

  const label = (
    <>
      <h2 className="text-2xl font-bold tracking-tight">{step.prompt}</h2>
      {step.hint && <p className="hand mt-2 text-lg text-muted">{step.hint}</p>}
      {step.optional && <p className="mt-1 text-sm text-muted">(Optional)</p>}
    </>
  );

  if (step.type === "text") {
    return (
      <label className="block">
        {label}
        <textarea
          className="mt-4 min-h-40 w-full rounded-2xl border border-border bg-background px-4 py-3 text-base outline-none focus:border-ink focus:ring-4 focus:ring-lime/60"
          value={value}
          placeholder={step.placeholder ?? "Type your answer here…"}
          onChange={(e) => onChange(e.target.value)}
        />
      </label>
    );
  }

  return (
    <fieldset>
      <legend>{label}</legend>
      <div className="mt-4 space-y-2">
        {step.options.map((option) => (
          <label
            key={option}
            className={`flex cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3 transition ${
              value === option ? "border-ink bg-accent-soft" : "border-border hover:border-ink/40"
            }`}
          >
            <input
              type="radio"
              name={step.id}
              value={option}
              checked={value === option}
              onChange={() => onChange(option)}
              className="accent-[var(--ink)]"
            />
            <span>{option}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
