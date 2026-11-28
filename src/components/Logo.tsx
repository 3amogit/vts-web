// The valuetostart wordmark: "valueto" plus "start" in italic inside a pill.
// tone="lime" for white backgrounds, tone="dark" for lime backgrounds,
// tone="light" for black backgrounds.
type Tone = "lime" | "dark" | "light";

const PILL: Record<Tone, string> = {
  lime: "bg-lime text-ink",
  dark: "bg-ink text-paper",
  light: "bg-paper text-ink",
};

export function Logo({ tone = "lime", className = "" }: { tone?: Tone; className?: string }) {
  return (
    <span
      className={`inline-flex items-baseline font-extrabold tracking-[-0.04em] whitespace-nowrap ${
        tone === "light" ? "text-paper" : "text-ink"
      } ${className}`}
      aria-label="valuetostart"
    >
      <span aria-hidden>valueto</span>
      <span aria-hidden className={`-ml-[0.05em] rounded-[0.28em] pr-[0.16em] pl-[0.1em] italic ${PILL[tone]}`}>
        start
      </span>
    </span>
  );
}
