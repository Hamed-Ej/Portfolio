"use client";

import { useEffect, useState } from "react";

/**
 * Returns true only after mount when the visitor prefers reduced motion.
 * Checking after mount keeps server HTML and the hydration pass identical,
 * so components can switch to a static, non-animated layout without a
 * hydration mismatch.
 */
export function useStillMotion() {
  const [still, setStill] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setStill(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return still;
}
