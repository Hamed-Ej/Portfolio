import React from "react";
import { cn } from "@/lib/utils";

/**
 * Aceternity UI "Flip Words", reworked as a fixed-width inline slot so the
 * surrounding sentence never shifts. Pure CSS cycling; static under reduced motion.
 */
export const FlipWords = ({
  words,
  duration = 2600,
  className,
}: {
  words: string[];
  duration?: number;
  className?: string;
}) => {
  const step = `${duration}ms`;
  const cycle = `${duration * words.length}ms`;

  return (
    <span
      className={cn("rpdf-flip-words", className)}
      style={
        {
          "--flip-step": step,
          "--flip-cycle": cycle,
        } as React.CSSProperties
      }
    >
      {words.map((word) => (
        <span key={`sizer-${word}`} aria-hidden="true" className="rpdf-flip-sizer">
          {word}
        </span>
      ))}
      {words.map((word, index) => (
        <span
          key={word}
          aria-hidden="true"
          className="rpdf-flip-word"
          style={{ "--flip-index": index } as React.CSSProperties}
        >
          {word}
        </span>
      ))}
    </span>
  );
};
