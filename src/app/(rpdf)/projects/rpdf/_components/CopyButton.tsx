"use client";

import { useEffect, useRef, useState } from "react";
import { useDirection } from "@base-ui/react/direction-provider";
import { Tooltip } from "@base-ui/react/tooltip";
import { Check, Copy } from "lucide-react";
import { Button } from "./ui/button";

type CopyButtonProps = {
  value: string;
  label: string;
  copyLabel: string;
  copiedLabel: string;
  failedLabel: string;
  copyTooltip: string;
  copiedTooltip: string;
  className?: string;
};

export function CopyButton({
  value,
  label,
  copyLabel,
  copiedLabel,
  failedLabel,
  copyTooltip,
  copiedTooltip,
  className,
}: CopyButtonProps) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const copied = status === "copied";
  const feedback = status === "failed" ? failedLabel : copied ? copiedTooltip : "";
  const dir = useDirection();
  const timer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    };
  }, []);

  async function handleCopy() {
    let success: boolean;
    try {
      await navigator.clipboard.writeText(value);
      success = true;
    } catch {
      const el = document.createElement("textarea");
      el.value = value;
      el.setAttribute("readonly", "");
      el.style.position = "fixed";
      el.style.opacity = "0";
      try {
        document.body.appendChild(el);
        el.select();
        success = document.execCommand("copy");
      } catch {
        success = false;
      } finally {
        el.remove();
      }
    }
    setStatus(success ? "copied" : "failed");
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStatus("idle"), 1800);
  }

  return (
    <Tooltip.Provider delay={150}>
      <Tooltip.Root>
        <Tooltip.Trigger
          render={
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleCopy}
              aria-label={label}
              className={className ? `rp-copy-btn ${className}` : "rp-copy-btn"}
            />
          }
        >
          {copied ? (
            <Check className="size-3.5 text-jade" aria-hidden="true" />
          ) : (
            <Copy className="size-3.5" aria-hidden="true" />
          )}
          <span>{status === "failed" ? failedLabel : copied ? copiedLabel : copyLabel}</span>
        </Tooltip.Trigger>
        <span role="status" className="sr-only">
          {feedback}
        </span>
        <Tooltip.Portal dir={dir}>
          <Tooltip.Positioner side="top" sideOffset={6} className="z-50">
            <Tooltip.Popup className="rounded-lg border border-border-strong bg-surface px-2.5 py-1.5 text-xs text-foreground shadow-[0_8px_30px_rgba(0,0,0,0.35)]">
              {feedback || copyTooltip}
            </Tooltip.Popup>
          </Tooltip.Positioner>
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>
  );
}
