import React from "react";
import { cn } from "@/lib/utils";

/**
 * Aceternity UI "Container Scroll Animation", adapted for rPDF:
 * the real app window stands up from a tilt as you scroll.
 * Driven by a CSS view-timeline (no JS); static when unsupported or reduced motion.
 */
export const ContainerScroll = ({
  titleComponent,
  children,
  className,
}: {
  titleComponent: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) => {
  return (
    <div className={cn("rpdf-scroll-wrap relative w-full", className)}>
      <div className="relative w-full" style={{ perspective: "1200px" }}>
        <div className="rpdf-scroll-title relative z-10 mx-auto flex max-w-3xl flex-col items-center gap-3 px-5 text-center">
          {titleComponent}
        </div>

        <div className="rpdf-scroll-window relative mx-auto mt-6 w-full max-w-[78rem] sm:mt-8 sm:px-3">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-10 -bottom-4 -z-10 h-32 rounded-[100%] bg-accent/20 blur-[80px] sm:h-44"
          />
          <div className="rounded-card border border-white/[0.12] bg-[linear-gradient(180deg,#1d1712_0%,#100e0c_100%)] p-1.5 shadow-[0_2px_0_0_rgba(255,255,255,0.06)_inset,0_30px_90px_-24px_rgba(255,122,26,0.36),0_60px_110px_-50px_rgba(0,0,0,0.95)] sm:p-2.5">
            <div className="overflow-hidden rounded-[10px] border border-hairline bg-canvas">
              {children}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
