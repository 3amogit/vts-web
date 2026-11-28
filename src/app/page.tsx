import Link from "next/link";
import { getCourse } from "@/lib/course";

export default function HomePage() {
  const course = getCourse();
  const lessonCount = course.modules.reduce((n, m) => n + m.lessons.length, 0);

  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      {course.placeholder && <span className="placeholder-badge">Placeholder content</span>}
      <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">{course.title}</h1>
      {course.description && (
        <p className="mt-4 text-lg text-muted">{course.description}</p>
      )}
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/signup" className="btn-primary">
          Start the course
        </Link>
        <Link href="/dashboard" className="btn-secondary">
          I already have an account
        </Link>
      </div>

      <section className="mt-14">
        <h2 className="text-sm font-semibold tracking-wide text-muted uppercase">
          {course.modules.length} modules · {lessonCount} lessons
        </h2>
        <ol className="mt-4 space-y-3">
          {course.modules.map((mod, i) => (
            <li key={mod.id} className="card">
              <p className="text-sm text-muted">Module {i + 1}</p>
              <h3 className="text-lg font-semibold">{mod.title}</h3>
              {mod.description && <p className="mt-1 text-muted">{mod.description}</p>}
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
