import React from "react";
import { cn } from "@/lib/utils";

/**
 * Aceternity UI "Meteors", recoloured to warm amber and made
 * deterministic so server and client render the same positions.
 */
export const Meteors = ({
  number = 14,
  className,
}: {
  number?: number;
  className?: string;
}) => {
  const meteors = Array.from({ length: number }, (_, index) => {
    const rand = (offset: number) => {
      const value = Math.sin((index + offset) * 127.1 + 311.7) * 43758.5453;
      return value - Math.floor(value);
    };
    return {
      left: `${Math.round((index / number) * 100 + rand(1) * 6)}%`,
      delay: `${(rand(2) * 6).toFixed(2)}s`,
      duration: `${(7 + rand(3) * 7).toFixed(2)}s`,
    };
  });

  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
    >
      {meteors.map((meteor, index) => (
        <span
          key={index}
          className="animate-meteor-effect absolute top-[-40px] h-0.5 w-0.5 rotate-[215deg] rounded-full bg-accent shadow-[0_0_0_1px_rgba(255,164,92,0.16)] before:absolute before:top-1/2 before:right-0 before:h-px before:w-[72px] before:-translate-y-1/2 before:bg-gradient-to-l before:from-accent before:to-transparent before:content-[''] motion-reduce:hidden"
          style={{
            left: meteor.left,
            animationDelay: meteor.delay,
            animationDuration: meteor.duration,
          }}
        />
      ))}
    </div>
  );
};
