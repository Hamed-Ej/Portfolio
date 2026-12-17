"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { cn } from "@/lib/utils";

/**
 * Aceternity UI "Text Generate Effect". Renders inside any heading or
 * paragraph, reveals word by word on scroll, and stays readable when
 * reduced motion is requested or JavaScript is unavailable.
 */
export const TextGenerateEffect = ({
  words,
  className,
  duration = 0.34,
  stagger = 0.022,
}: {
  words: string;
  className?: string;
  duration?: number;
  stagger?: number;
}) => {
  const ref = useRef<HTMLSpanElement>(null);
  const wordsArray = words.split(" ");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (
      typeof IntersectionObserver === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      el.dataset.visible = "true";
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            el.dataset.visible = "true";
            observer.disconnect();
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <span
      ref={ref}
      className={cn("rpdf-textgen inline", className)}
      style={
        {
          "--word-duration": `${duration}s`,
          "--word-stagger": `${Math.round(stagger * 1000)}ms`,
        } as CSSProperties
      }
    >
      <span className="sr-only">{words}</span>
      <span aria-hidden="true">
        {wordsArray.map((word, index) => (
          <span
            key={`${word}-${index}`}
            className="rpdf-textgen-word"
            style={{ "--word-index": index } as CSSProperties}
          >
            {word}
          </span>
        ))}
      </span>
    </span>
  );
};
