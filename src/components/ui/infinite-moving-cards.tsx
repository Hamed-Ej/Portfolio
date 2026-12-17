import React from "react";
import { cn } from "@/lib/utils";

/**
 * Aceternity UI "Infinite Moving Cards", simplified into a quiet marquee
 * strip for product keywords. Content is duplicated for a seamless loop
 * and stops for visitors who prefer reduced motion.
 */
export const InfiniteMovingCards = ({
  items,
  direction = "left",
  speed = "normal",
  pauseOnHover = true,
  className,
}: {
  items: React.ReactNode[];
  direction?: "left" | "right";
  speed?: "fast" | "normal" | "slow";
  pauseOnHover?: boolean;
  className?: string;
}) => {
  const duration = speed === "fast" ? "20s" : speed === "normal" ? "42s" : "70s";

  const style = {
    "--animation-duration": duration,
    "--animation-direction": direction === "left" ? "forwards" : "reverse",
  } as React.CSSProperties;

  return (
    <div
      className={cn(
        "group relative z-0 w-full overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]",
        className,
      )}
    >
      <div
        style={style}
        className={cn(
          "flex w-max animate-scroll motion-reduce:animate-none",
          pauseOnHover && "group-hover:[animation-play-state:paused]",
        )}
      >
        {[0, 1].map((copy) => (
          <ul
            key={copy}
            aria-hidden={copy === 1 ? "true" : undefined}
            className="flex shrink-0 items-center"
          >
            {items.map((item, index) => (
              <li key={index} className="flex shrink-0 items-center gap-6 pr-6 sm:gap-8 sm:pr-8">
                {item}
                <span
                  aria-hidden="true"
                  className="size-1.5 rotate-45 rounded-[1px] bg-accent/60"
                />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
};
