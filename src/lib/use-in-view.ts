"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Tracks whether an element is near/in the viewport so expensive effects can
 * pause completely while offscreen. Starts optimistic (`true`) so server HTML
 * and the first client render stay identical.
 */
export function useInView<T extends Element>(rootMargin = "120px") {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [rootMargin]);

  return [ref, inView] as const;
}
