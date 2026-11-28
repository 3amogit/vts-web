type Tone = "coral" | "lime" | "ink";

const FILL: Record<Tone, string> = {
  coral: "bg-coral",
  lime: "bg-lime",
  ink: "bg-ink",
};

export function ProgressBar({
  value,
  tone = "coral",
  className = "",
}: {
  value: number;
  tone?: Tone;
  className?: string;
}) {
  const pct = Math.max(0, Math.min(100, value));
  // Use a light grey track unless the caller picked its own background.
  const track = /(^|\s)bg-/.test(className) ? "" : "bg-background";
  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(pct)}
      aria-valuemin={0}
      aria-valuemax={100}
      className={`h-2 w-full overflow-hidden rounded-full ${track} ${className}`}
    >
      <div className={`h-full rounded-full transition-all ${FILL[tone]}`} style={{ width: `${pct}%` }} />
    </div>
  );
}
