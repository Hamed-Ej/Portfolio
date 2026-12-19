import { cn } from "@/lib/utils";

export function SectionHeader({
  id,
  eyebrow,
  titleTop,
  titleAccent,
  body,
  align = "center",
  className,
}: {
  id: string;
  eyebrow: string;
  titleTop: string;
  titleAccent: string;
  body?: string;
  align?: "center" | "start";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rp-section-head",
        align === "start" && "rp-section-head-start",
        className,
      )}
    >
      <p className="rp-eyebrow">
        <span className="rp-eyebrow-dot" aria-hidden="true" />
        {eyebrow}
      </p>
      <h2 id={id} className="rp-section-title">
        {titleTop} <span className="rp-title-accent">{titleAccent}</span>
      </h2>
      {body ? <p className="rp-section-lead">{body}</p> : null}
    </div>
  );
}
