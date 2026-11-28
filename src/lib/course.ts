import "server-only";
import fs from "node:fs";
import path from "node:path";

// ---------------------------------------------------------------------------
// Types for the lesson files in content/. See content/README.md for how to
// write them.
// ---------------------------------------------------------------------------

export type ReadStep = {
  id: string;
  type: "read";
  title?: string;
  body: string;
};

export type TextStep = {
  id: string;
  type: "text";
  prompt: string;
  hint?: string;
  placeholder?: string;
  optional?: boolean;
};

export type ChoiceStep = {
  id: string;
  type: "choice";
  prompt: string;
  hint?: string;
  options: string[];
  optional?: boolean;
};

export type Step = ReadStep | TextStep | ChoiceStep;

export type Lesson = {
  slug: string;
  title: string;
  summary?: string;
  placeholder?: boolean;
  // Lessons marked free stay open to everyone once paid access is switched on.
  free?: boolean;
  steps: Step[];
};

export type Module = {
  id: string;
  title: string;
  description?: string;
  lessons: Lesson[];
};

export type Course = {
  title: string;
  description?: string;
  placeholder?: boolean;
  modules: Module[];
};

type CourseFile = {
  title: string;
  description?: string;
  placeholder?: boolean;
  modules: { id: string; title: string; description?: string; lessons: string[] }[];
};

const CONTENT_DIR = path.join(process.cwd(), "content");

function readJson<T>(file: string): T {
  const fullPath = path.join(CONTENT_DIR, file);
  let raw: string;
  try {
    raw = fs.readFileSync(fullPath, "utf8");
  } catch {
    throw new Error(`Could not find the lesson file content/${file}`);
  }
  try {
    return JSON.parse(raw) as T;
  } catch (error) {
    throw new Error(
      `content/${file} is not valid JSON (check for a missing comma or quote): ${(error as Error).message}`,
    );
  }
}

function checkLesson(slug: string, lesson: Omit<Lesson, "slug">): Lesson {
  const where = `content/lessons/${slug}.json`;
  if (!lesson.title) throw new Error(`${where} needs a "title"`);
  if (!Array.isArray(lesson.steps) || lesson.steps.length === 0) {
    throw new Error(`${where} needs at least one step in "steps"`);
  }
  const seen = new Set<string>();
  lesson.steps.forEach((step, i) => {
    const label = `${where}, step ${i + 1}`;
    if (!step.id) throw new Error(`${label} needs an "id"`);
    if (seen.has(step.id)) {
      throw new Error(`${label}: the id "${step.id}" is used twice in this lesson`);
    }
    seen.add(step.id);
    if (step.type === "read") {
      if (!step.body) throw new Error(`${label} needs a "body"`);
    } else if (step.type === "text") {
      if (!step.prompt) throw new Error(`${label} needs a "prompt"`);
    } else if (step.type === "choice") {
      if (!step.prompt) throw new Error(`${label} needs a "prompt"`);
      if (!Array.isArray(step.options) || step.options.length < 2) {
        throw new Error(`${label} needs at least two "options"`);
      }
    } else {
      throw new Error(
        `${label} has an unknown type. Use "read", "text" or "choice".`,
      );
    }
  });
  return { ...lesson, slug };
}

export function getLesson(slug: string): Lesson | null {
  if (!/^[a-z0-9-]+$/.test(slug)) return null;
  const file = path.join("lessons", `${slug}.json`);
  if (!fs.existsSync(path.join(CONTENT_DIR, file))) return null;
  return checkLesson(slug, readJson<Omit<Lesson, "slug">>(file));
}

export function getCourse(): Course {
  const data = readJson<CourseFile>("course.json");
  return {
    title: data.title,
    description: data.description,
    placeholder: data.placeholder,
    modules: data.modules.map((mod) => ({
      id: mod.id,
      title: mod.title,
      description: mod.description,
      lessons: mod.lessons.map((slug) => {
        const lesson = getLesson(slug);
        if (!lesson) {
          throw new Error(
            `content/course.json lists the lesson "${slug}", but content/lessons/${slug}.json does not exist`,
          );
        }
        return lesson;
      }),
    })),
  };
}

// All lessons in course order, handy for "next lesson" links.
export function getLessonOrder(course: Course = getCourse()): Lesson[] {
  return course.modules.flatMap((mod) => mod.lessons);
}
