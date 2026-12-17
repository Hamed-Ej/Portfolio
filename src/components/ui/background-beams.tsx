"use client";

import React, { useId } from "react";
import { useInView } from "@/lib/use-in-view";
import { cn } from "@/lib/utils";

/**
 * Aceternity UI "Background Beams", recoloured to rPDF's warm palette.
 * The static base path carries the structure; a compact subset of paths sweeps
 * a dashed highlight along its length with pure CSS (paused offscreen).
 */
const ANIMATED = [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26];

export const BackgroundBeams = React.memo(
  ({ className }: { className?: string }) => {
    const id = useId().replace(/:/g, "");
    const [ref, inView] = useInView<HTMLDivElement>("120px");

    const paths = Array.from({ length: 28 }, (_, i) => {
      const dx = i * 8;
      const dy = i * 9;
      return `M${-380 + dx} ${-189 - dy}C${-380 + dx} ${-189 - dy} ${-312 + dx} ${216 - dy} ${152 + dx} ${343 - dy}C${616 + dx} ${470 - dy} ${684 + dx} ${875 - dy} ${684 + dx} ${875 - dy}`;
    });

    return (
      <div
        ref={ref}
        aria-hidden="true"
        data-paused={!inView}
        className={cn(
          "pointer-events-none absolute inset-0 flex h-full w-full items-center justify-center [mask-repeat:no-repeat] [mask-size:40px]",
          className,
        )}
      >
        <svg
          className="pointer-events-none absolute z-0 h-full w-full"
          width="100%"
          height="100%"
          viewBox="0 0 696 316"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d={paths.join("")}
            stroke={`url(#beam-base-${id})`}
            strokeOpacity="0.16"
            strokeWidth="0.7"
          />
          {ANIMATED.map((index, order) => {
            const wave = Math.sin(index * 12.9898 + 4.1414) * 43758.5453;
            const rand = wave - Math.floor(wave);
            return (
              <path
                key={index}
                d={paths[index]}
                pathLength={1}
                stroke={`url(#beam-grad-${id})`}
                strokeOpacity="0.55"
                strokeWidth="0.7"
                className="rpdf-beam-path"
                style={
                  {
                    "--beam-duration": `${8 + Math.floor(rand * 8)}s`,
                    "--beam-delay": `${-(order * 1.3 + rand * 4).toFixed(2)}s`,
                  } as React.CSSProperties
                }
              />
            );
          })}
          <defs>
            <linearGradient
              id={`beam-grad-${id}`}
              gradientUnits="userSpaceOnUse"
              x1="0"
              y1="0"
              x2="696"
              y2="316"
            >
              <stop stopColor="#FFC857" stopOpacity="0" />
              <stop offset="0.35" stopColor="#FF7A1A" />
              <stop offset="0.6" stopColor="#FFC857" />
              <stop offset="1" stopColor="#FF7A1A" stopOpacity="0" />
            </linearGradient>
            <radialGradient
              id={`beam-base-${id}`}
              cx="0"
              cy="0"
              r="1"
              gradientUnits="userSpaceOnUse"
              gradientTransform="translate(352 34) rotate(90) scale(555 1560.62)"
            >
              <stop offset="0.0666667" stopColor="#F3ECE4" />
              <stop offset="0.243243" stopColor="#FFB067" />
              <stop offset="0.43594" stopColor="#F3ECE4" stopOpacity="0" />
            </radialGradient>
          </defs>
        </svg>
      </div>
    );
  },
);

BackgroundBeams.displayName = "BackgroundBeams";
