import React from "react";
import { cn } from "@/lib/utils";

/**
 * Aceternity UI "Moving Border", restyled for rPDF's call-to-action.
 * The travelling warm light is a CSS offset-path animation on a single dot;
 * it rests as a static gradient when reduced motion is requested.
 */
export function MovingBorderButton({
  borderRadius = "9999px",
  children,
  as: Component = "button",
  containerClassName,
  borderClassName,
  duration = 4200,
  className,
  ...otherProps
}: {
  borderRadius?: string;
  children: React.ReactNode;
  as?: React.ElementType;
  containerClassName?: string;
  borderClassName?: string;
  duration?: number;
  className?: string;
  [key: string]: unknown;
}) {
  return (
    <Component
      className={cn(
        "relative inline-flex overflow-hidden bg-transparent p-[1.5px]",
        containerClassName,
      )}
      style={{ borderRadius }}
      {...otherProps}
    >
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{ borderRadius: `calc(${borderRadius} - 2px)` }}
      >
        <div
          className={cn(
            "rpdf-border-fallback h-full w-full bg-gradient-to-r from-accent via-highlight to-accent opacity-90",
            borderClassName,
          )}
        />
        <div className="rpdf-border-run absolute inset-0">
          <div
            className="rpdf-border-dot"
            style={
              {
                "--rpdf-border-radius": `calc(${borderRadius} - 2px)`,
                animationDuration: `${duration}ms`,
              } as React.CSSProperties
            }
          >
            <div
              className={cn(
                "absolute -top-12 -left-12 h-24 w-24 bg-[radial-gradient(#FFC857_20%,#FF7A1A_48%,transparent_70%)]",
                borderClassName,
              )}
            />
          </div>
        </div>
      </div>

      <div
        className={cn(
          "relative flex h-full w-full items-center justify-center",
          className,
        )}
        style={{ borderRadius: `calc(${borderRadius} - 2px)` }}
      >
        {children}
      </div>
    </Component>
  );
}
