"use client";

import Lenis from "lenis";
import { useEffect, useRef, type ReactNode } from "react";

// Each scene owns its progress so scrolling never rerenders the page in React.
function progress(scene: string, top: number, height: number, viewport: number) {
  switch (scene) {
    case "cover": return window.scrollY / viewport;
    case "story": return (viewport * .32 - top) / Math.max(1, height - viewport * .62);
    case "expand": return (viewport - top) / (viewport * .5);
    case "statement": return (viewport - top) / (viewport * .62);
    case "footer": return (viewport - top) / Math.min(height, viewport);
    case "map": return (viewport - top) / (height > viewport * 1.3 && window.innerWidth >= 900 ? viewport * 1.13 : viewport * .72);
    default: return (viewport - top) / Math.min(viewport * .16, 145);
  }
}

export function MotionPage({ children }: { children: ReactNode }) {
  const page = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = page.current!;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const scenes = Array.from(root.querySelectorAll<HTMLElement>("[data-scene]"));
    const inverse = Array.from(root.querySelectorAll<HTMLElement>("[data-inverse]"));
    const header = document.querySelector("nav");
    const emblem = root.querySelector<SVGGElement>("#name svg > g")!;
    const destination = root.querySelector<HTMLElement>("[data-pixels]")!;
    const pixels = destination.querySelector("svg")!;
    let lenis: Lenis | undefined;
    let frame = 0;

    // Match the two printed hearts before lifting the pixels out of the wordmark.
    function moveHeart() {
      const fraction = (window.scrollY / window.innerHeight - .1) / .76;
      if (fraction <= 0 || fraction >= 1) {
        if (pixels.style.transform) {
          pixels.style.removeProperty("transform");
          emblem.style.removeProperty("visibility");
        }
        return;
      }
      const from = emblem.getBoundingClientRect();
      const to = destination.getBoundingClientRect();
      const x = from.x + from.width / 2 - to.x - to.width / 2;
      const y = from.y + from.height / 2 - to.y - to.height / 2;
      const scale = from.width / (to.width * 11 / 19);
      const remaining = 1 - fraction * fraction * (3 - 2 * fraction);
      const arc = Math.sin(fraction * Math.PI);
      emblem.style.visibility = "hidden";
      pixels.style.transform = `translate(${x * remaining}px, ${y * remaining + arc * 32}px)
        rotate(${-12 * arc}deg) scale(${1 - (1 - scale) * remaining})`;
    }

    function draw() {
      frame = 0;
      if (window.scrollY > 4) root.removeAttribute("data-enter");
      const edge = (header?.offsetHeight ?? 0) + .5;
      const contrast = inverse.some(element => {
        const { top, bottom } = element.getBoundingClientRect();
        return top <= edge && bottom > edge;
      });
      root.toggleAttribute("data-contrast", contrast);
      if (preference.matches) return;
      const values = scenes.map(element => {
        const { top, height } = element.getBoundingClientRect();
        const value = progress(element.dataset.scene!, top, height, window.innerHeight);
        return Math.min(1, Math.max(0, value)).toFixed(4);
      });
      moveHeart();
      scenes.forEach((element, index) => {
        if (element.style.getPropertyValue("--progress") !== values[index]) {
          element.style.setProperty("--progress", values[index]);
        }
      });
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(draw);
    }

    const resize = new ResizeObserver(schedule);
    function stop() {
      lenis?.destroy();
      window.removeEventListener("scroll", schedule);
      resize.disconnect();
      cancelAnimationFrame(frame);
      frame = 0;
      pixels.style.removeProperty("transform");
      emblem.style.removeProperty("visibility");
      for (const scene of scenes) scene.style.removeProperty("--progress");
    }

    function start() {
      stop();
      window.addEventListener("scroll", schedule, { passive: true });
      resize.observe(root);
      draw();
      if (preference.matches) {
        root.removeAttribute("data-enter");
        return;
      }
      lenis = new Lenis({
        autoRaf: true,
        lerp: .105,
        anchors: true,
        stopInertiaOnNavigate: true,
        prevent: node => node instanceof HTMLDialogElement,
      });
    }

    start();
    preference.addEventListener("change", start);
    return () => {
      stop();
      preference.removeEventListener("change", start);
    };
  }, []);

  return (
    <div className="folio portfolio-home" ref={page} data-enter=""
      onFocusCapture={event => event.currentTarget.removeAttribute("data-enter")}>
      {children}
    </div>
  );
}
