import React from "react";
import { cn } from "@/lib/utils";

/**
 * Aceternity UI "Tracing Beam" reduced to a clean vertical track that fills
 * with warm light as the performance pipeline scrolls past.
 * Driven by a CSS view-timeline (no JS, no resize observers).
 */
export const TracingBeam = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => {
  return (
    <div className={cn("rpdf-tracing relative w-full", className)}>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 bottom-0 left-[5px] w-[2px]"
      >
        <div className="absolute inset-0 rounded-full bg-hairline" />
        <div className="rpdf-tracing-fill absolute inset-0 rounded-full bg-gradient-to-b from-accent/70 via-highlight/60 to-accent/20" />
        <div className="absolute -top-0.5 -left-[4px] size-2.5 rounded-full border-2 border-accent bg-canvas" />
      </div>
      <div>{children}</div>
    </div>
  );
};
