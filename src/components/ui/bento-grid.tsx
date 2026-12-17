import React from "react";
import { GlowingEffect } from "@/components/ui/glowing-effect";
import { cn } from "@/lib/utils";

export const BentoGrid = ({
  className,
  children,
}: {
  className?: string;
  children?: React.ReactNode;
}) => {
  return (
    <div
      className={cn(
        "mx-auto grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6",
        className,
      )}
    >
      {children}
    </div>
  );
};

export const BentoGridItem = ({
  className,
  bodyClassName,
  title,
  description,
  header,
  icon,
  glow = false,
}: {
  className?: string;
  bodyClassName?: string;
  title?: React.ReactNode;
  description?: React.ReactNode;
  header?: React.ReactNode;
  icon?: React.ReactNode;
  glow?: boolean;
}) => {
  return (
    <div
      className={cn(
        "group/bento relative row-span-1 flex h-full flex-col overflow-hidden rounded-card border border-hairline bg-titlebar/75 p-2 shadow-[0_1px_0_0_rgba(255,255,255,0.03)_inset] transition-[border-color,background-color] duration-200 ease-out hover:border-hairline-strong hover:bg-titlebar/90",
        className,
      )}
    >
      <GlowingEffect
        disabled={!glow}
        proximity={90}
        spread={45}
        inactiveZone={0.01}
        borderWidth={1}
        movementDuration={0.6}
        className="rounded-card"
      />
      {header ? (
        <div className="relative overflow-hidden rounded-[10px] border border-hairline bg-[radial-gradient(ellipse_90%_100%_at_50%_0%,rgba(255,122,26,0.09),rgba(13,11,9,0.6)_65%)]">
          <div
            aria-hidden="true"
            className="bg-dot-warm pointer-events-none absolute inset-0 opacity-40"
          />
          <div className="relative">{header}</div>
        </div>
      ) : null}
      <div className={cn("relative flex flex-col gap-2.5 p-4 sm:p-5", bodyClassName)}>
        {icon ? (
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-accent/20 bg-accent-dim/50 text-accent-text transition-colors duration-200 group-hover/bento:border-accent/40 group-hover:bento:bg-accent-dim">
            {icon}
          </span>
        ) : null}
        {title ? (
          <h3 className="mt-0.5 text-[17px] leading-snug font-medium tracking-[-0.015em] text-ink">
            {title}
          </h3>
        ) : null}
        {description ? (
          <p className="text-[14.5px] leading-[1.65] text-muted">{description}</p>
        ) : null}
      </div>
    </div>
  );
};
