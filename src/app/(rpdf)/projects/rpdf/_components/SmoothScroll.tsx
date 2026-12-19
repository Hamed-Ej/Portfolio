"use client";

import { useEffect } from "react";
import Lenis from "lenis";

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function isDialogOpen() {
  return document.querySelector('[role="dialog"], [role="alertdialog"]') !== null;
}

/**
 * Gecko and WebKit keep fractional scroll offsets, so Lenis's per-frame writes
 * make text shimmer (and clipped gradient titles flicker) via sub-pixel
 * re-rasterization. Blink already rounds scroll offsets on its own.
 */
function needsPixelAlignedScroll() {
  const { userAgent, vendor } = navigator;
  return /Firefox\//.test(userAgent) || vendor === "Apple Computer, Inc.";
}

function snapToDevicePixel(value: number) {
  const dpr = window.devicePixelRatio || 1;
  return Math.round(value * dpr) / dpr;
}

/**
 * Lenis writes every animation frame through its private `setScroll` method.
 * Wrapping it keeps the internal animation untouched while landing the real
 * scroll offset on the physical pixel grid.
 */
function alignScrollWritesToDevicePixels(instance: Lenis) {
  type ScrollWriter = { setScroll?: (scroll: number) => void };
  const writer = instance as unknown as ScrollWriter;
  const writeScroll = writer.setScroll;
  if (typeof writeScroll !== "function") return;

  writer.setScroll = (scroll: number) => {
    writeScroll.call(instance, snapToDevicePixel(scroll));
  };
}

/**
 * Inertial page scrolling for the rPDF landing page.
 *
 * - Wheel, trackpad and keyboard scrolling glide with a subtle ease-out.
 * - Same-page anchor links (nav, footer, skip link) animate to their target
 *   with a distance-aware duration and respect `scroll-margin-top`.
 * - Native touch scrolling is left untouched so mobile momentum stays crisp.
 * - Scrolling pauses while a modal dialog is open and resumes afterwards,
 *   including links clicked inside the mobile navigation sheet.
 * - Disabled entirely when the visitor prefers reduced motion.
 */
export function SmoothScroll() {
  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let lenis: Lenis | null = null;
    let dialogObserver: MutationObserver | null = null;
    let pendingTarget: Element | null = null;

    const startScroll = (target: Element) => {
      if (!lenis || lenis.isStopped) return;
      const rect = target.getBoundingClientRect();
      const scrollMargin = Number.parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
      const targetY = rect.top + window.scrollY - scrollMargin;
      const distance = Math.abs(targetY - window.scrollY);
      const duration = Math.min(1.25, Math.max(0.6, 0.45 + distance / 5000));
      lenis.scrollTo(target, { duration, easing: easeInOutCubic });
    };

    const handleClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        !lenis
      ) {
        return;
      }

      const element = event.target instanceof Element ? event.target : null;
      const anchor = element?.closest<HTMLAnchorElement>("a[href]");
      if (!anchor || (anchor.target && anchor.target !== "_self") || anchor.hasAttribute("download")) {
        return;
      }

      let url: URL;
      try {
        url = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }
      if (
        url.origin !== window.location.origin ||
        url.pathname !== window.location.pathname ||
        url.search !== window.location.search ||
        !url.hash
      ) {
        return;
      }

      let id = url.hash.slice(1);
      try {
        id = decodeURIComponent(id);
      } catch {
        // Keep the raw fragment if it is not valid percent-encoding.
      }
      const target = id ? document.getElementById(id) : null;
      if (!target) return;

      event.preventDefault();
      if (window.location.hash !== url.hash) {
        window.history.pushState(null, "", url.hash);
      }

      // Keyboard users tabbing from the skip link should continue inside <main>.
      if (target.id === "main" && target instanceof HTMLElement) {
        if (!target.hasAttribute("tabindex")) {
          target.setAttribute("tabindex", "-1");
          target.addEventListener("blur", () => target.removeAttribute("tabindex"), { once: true });
        }
        target.focus({ preventScroll: true });
      }

      if (lenis.isStopped || isDialogOpen()) {
        pendingTarget = target;
        return;
      }
      startScroll(target);
    };

    const syncDialogState = () => {
      if (!lenis) return;
      if (isDialogOpen()) {
        if (!lenis.isStopped) lenis.stop();
        return;
      }
      if (lenis.isStopped) lenis.start();
      if (pendingTarget) {
        const target = pendingTarget;
        pendingTarget = null;
        window.requestAnimationFrame(() => {
          if (!isDialogOpen()) startScroll(target);
        });
      }
    };

    const setup = () => {
      if (lenis || reduceMotion.matches) return;
      lenis = new Lenis({
        lerp: 0.085,
        smoothWheel: true,
        smoothKeyboard: true,
        syncTouch: false,
        allowNestedScroll: true,
        autoRaf: true,
      });
      if (needsPixelAlignedScroll()) {
        document.documentElement.setAttribute("data-rpdf-pixel-scroll", "true");
        alignScrollWritesToDevicePixels(lenis);
      }
      if (isDialogOpen()) lenis.stop();

      document.addEventListener("click", handleClick);
      dialogObserver = new MutationObserver(syncDialogState);
      dialogObserver.observe(document.body, { childList: true, subtree: true });
    };

    const teardown = () => {
      pendingTarget = null;
      dialogObserver?.disconnect();
      dialogObserver = null;
      document.documentElement.removeAttribute("data-rpdf-pixel-scroll");
      document.removeEventListener("click", handleClick);
      lenis?.destroy();
      lenis = null;
    };

    const handleMotionChange = () => {
      teardown();
      if (!reduceMotion.matches) setup();
    };

    setup();
    reduceMotion.addEventListener("change", handleMotionChange);

    return () => {
      reduceMotion.removeEventListener("change", handleMotionChange);
      teardown();
    };
  }, []);

  return null;
}
