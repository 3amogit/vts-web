import Link from "next/link";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { SetupNotice } from "@/components/SetupNotice";
import { Logo } from "@/components/Logo";

// Split screen: the brand on the left, the login panel on the right.
// On phones the brand side shrinks to just the logo.
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <section className="relative flex flex-col overflow-hidden bg-paper px-6 py-6 sm:px-10 lg:px-16 lg:py-12">
        <Link href="/" aria-label="valuetostart home">
          <Logo className="text-2xl" />
        </Link>

        <div className="my-auto hidden max-w-lg py-16 lg:block">
          <p className="hand -rotate-2 text-2xl text-coral">psst… you&apos;ve got this</p>
          <h2 className="mt-3 text-5xl leading-[1.05] font-extrabold tracking-tight xl:text-6xl">
            Turn what you know into a business{" "}
            <span className="highlight italic">people pay for.</span>
          </h2>
          <p className="mt-6 max-w-md text-lg text-muted">
            One small step at a time. Answer a few questions in each lesson and
            watch your idea take shape.
          </p>

          <ol className="mt-12 space-y-3">
            <PathStep n={1} title="Find your idea" state="done" />
            <PathStep n={2} title="Know your customer" state="current" />
            <PathStep n={3} title="Make your first sale" state="next" />
          </ol>
        </div>

        <span
          aria-hidden
          className="pointer-events-none absolute -right-24 -bottom-24 hidden h-72 w-72 rounded-full bg-lime lg:block"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute right-24 bottom-40 hidden h-10 w-10 rounded-full bg-coral lg:block"
        />
      </section>

      <section className="flex items-start justify-center bg-background px-6 py-10 sm:px-10 lg:items-center lg:py-12">
        <div className="w-full max-w-sm">
          {isSupabaseConfigured() ? children : <SetupNotice />}
        </div>
      </section>
    </div>
  );
}

function PathStep({
  n,
  title,
  state,
}: {
  n: number;
  title: string;
  state: "done" | "current" | "next";
}) {
  return (
    <li
      className={`flex w-fit items-center gap-3 rounded-full py-2 pr-5 pl-2 font-semibold ${
        state === "current"
          ? "translate-x-6 bg-ink text-paper"
          : state === "done"
            ? "bg-background"
            : "border border-dashed border-ink/20 text-muted"
      }`}
    >
      <span
        className={`flex h-8 w-8 items-center justify-center rounded-full text-sm ${
          state === "done" ? "bg-lime text-ink" : state === "current" ? "bg-coral text-ink" : "bg-background"
        }`}
      >
        {state === "done" ? "✓" : n}
      </span>
      {title}
      {state === "current" && <span className="hand ml-1 font-normal text-lime">← you</span>}
    </li>
  );
}
