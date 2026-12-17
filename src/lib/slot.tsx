import * as React from "react";
import { cn } from "@/lib/utils";

type SlotProps = React.HTMLAttributes<HTMLElement> & {
  children?: React.ReactNode;
};

/**
 * Minimal `asChild` helper: merges the wrapper's props onto its single child
 * element, composing className and handing child props priority.
 */
export function Slot({ children, className, style, ...props }: SlotProps) {
  if (!React.isValidElement(children)) return null;

  const childProps = children.props as SlotProps;
  return React.cloneElement(children as React.ReactElement<Record<string, unknown>>, {
    ...props,
    ...childProps,
    className: cn(className, childProps.className),
    style: style || childProps.style ? { ...style, ...childProps.style } : undefined,
  });
}
