"use client";

import { memo, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

interface GlowingEffectProps {
  blur?: number;
  inactiveZone?: number;
  proximity?: number;
  spread?: number;
  glow?: boolean;
  className?: string;
  disabled?: boolean;
  movementDuration?: number;
  borderWidth?: number;
}

/**
 * Aceternity UI "Glowing Effect", tuned to rPDF's amber/orange palette.
 * Listeners only run while the card is on screen, and the angle eases with a
 * single rAF lerp instead of allocating an animation per pointer move.
 */
const GlowingEffect = memo(
  ({
    blur = 0,
    inactiveZone = 0.7,
    proximity = 0,
    spread = 20,
    glow = false,
    className,
    movementDuration = 2,
    borderWidth = 1,
    disabled = true,
  }: GlowingEffectProps) => {
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
      const element = containerRef.current;
      if (disabled || !element) return;

      let rect = element.getBoundingClientRect();
      let pointer: { x: number; y: number } | null = null;
      let rafId = 0;
      let running = false;
      let lastTime = 0;
      const state = {
        active: false,
        current: 0,
        target: 0,
      };
      const durationMs = Math.max(120, movementDuration * 1000);
      const tau = durationMs / 4;

      const refreshRect = () => {
        rect = element.getBoundingClientRect();
      };

      const apply = () => {
        element.style.setProperty("--active", state.active ? "1" : "0");
        element.style.setProperty("--start", String(state.current));
      };

      const tick = (time: number) => {
        const delta = ((state.target - state.current + 540) % 360) - 180;
        if (Math.abs(delta) < 0.15) {
          state.current = state.target;
          apply();
          running = false;
          return;
        }
        const elapsed = Math.min(64, Math.max(1, time - lastTime));
        lastTime = time;
        state.current += delta * (1 - Math.exp(-elapsed / tau));
        apply();
        rafId = requestAnimationFrame(tick);
      };

      const ensureTick = () => {
        if (running) return;
        running = true;
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      };

      const update = () => {
        if (!pointer) return;
        const { left, top, width, height } = rect;
        const mouseX = pointer.x;
        const mouseY = pointer.y;
        const centerX = left + width * 0.5;
        const centerY = top + height * 0.5;
        const distanceFromCenter = Math.hypot(mouseX - centerX, mouseY - centerY);
        const inactiveRadius = 0.5 * Math.min(width, height) * inactiveZone;

        if (distanceFromCenter < inactiveRadius) {
          state.active = false;
          state.current = state.target;
          apply();
          return;
        }

        const isActive =
          mouseX > left - proximity &&
          mouseX < left + width + proximity &&
          mouseY > top - proximity &&
          mouseY < top + height + proximity;

        state.active = isActive;
        if (!isActive) {
          apply();
          return;
        }

        state.target =
          (180 * Math.atan2(mouseY - centerY, mouseX - centerX)) / Math.PI + 90;
        ensureTick();
      };

      let moveRaf = 0;
      const onPointerMove = (event: PointerEvent) => {
        pointer = { x: event.clientX, y: event.clientY };
        if (moveRaf) return;
        moveRaf = requestAnimationFrame(() => {
          moveRaf = 0;
          update();
        });
      };

      const onScroll = () => {
        refreshRect();
        if (pointer) {
          if (moveRaf) return;
          moveRaf = requestAnimationFrame(() => {
            moveRaf = 0;
            update();
          });
        }
      };

      let visible = true;
      const attach = () => {
        if (!visible) return;
        window.addEventListener("pointermove", onPointerMove, { passive: true });
        window.addEventListener("scroll", onScroll, { passive: true });
      };
      const detach = () => {
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("scroll", onScroll);
        if (moveRaf) cancelAnimationFrame(moveRaf);
        if (rafId) cancelAnimationFrame(rafId);
        running = false;
      };

      attach();

      const observer =
        typeof IntersectionObserver !== "undefined"
          ? new IntersectionObserver(([entry]) => {
              visible = entry.isIntersecting;
              if (visible) {
                refreshRect();
                attach();
              } else {
                detach();
              }
            })
          : null;
      observer?.observe(element);
      const resizeObserver =
        typeof ResizeObserver !== "undefined" ? new ResizeObserver(refreshRect) : null;
      resizeObserver?.observe(element);

      return () => {
        detach();
        observer?.disconnect();
        resizeObserver?.disconnect();
      };
    }, [disabled, inactiveZone, proximity, movementDuration]);

    if (disabled) return null;

    return (
      <div
        ref={containerRef}
        style={
          {
            "--blur": `${blur}px`,
            "--spread": spread,
            "--start": "0",
            "--active": "0",
            "--glowingeffect-border-width": `${borderWidth}px`,
            "--repeating-conic-gradient-times": "5",
            "--gradient":
              "radial-gradient(circle, #FF7A1A 10%, #FF7A1A00 20%), radial-gradient(circle at 40% 40%, #FFC857 5%, #FFC85700 15%), radial-gradient(circle at 60% 60%, #FFA45C 10%, #FFA45C00 20%), repeating-conic-gradient(from 236.84deg at 50% 50%, #FF7A1A 0%, #FFC857 calc(25% / var(--repeating-conic-gradient-times)), #FFA45C calc(50% / var(--repeating-conic-gradient-times)), #FF7A1A calc(100% / var(--repeating-conic-gradient-times)))",
          } as React.CSSProperties
        }
        className={cn(
          "pointer-events-none absolute inset-0 rounded-[inherit] opacity-100 transition-opacity",
          blur > 0 && "blur-[var(--blur)]",
          className,
        )}
      >
        <div
          className={cn(
            "glow",
            "rounded-[inherit]",
            'after:absolute after:inset-[calc(-1*var(--glowingeffect-border-width))] after:rounded-[inherit] after:content-[""]',
            "after:[border:var(--glowingeffect-border-width)_solid_transparent]",
            "after:[background:var(--gradient)] after:[background-attachment:fixed]",
            "after:opacity-[var(--active)] after:transition-opacity after:duration-300",
            "after:[mask-clip:padding-box,border-box]",
            "after:[mask-composite:intersect]",
            "after:[mask-image:linear-gradient(#0000,#0000),conic-gradient(from_calc((var(--start)-var(--spread))*1deg),#00000000_0deg,#fff,#00000000_calc(var(--spread)*2deg))]",
            glow && "opacity-100",
          )}
        />
      </div>
    );
  },
);

GlowingEffect.displayName = "GlowingEffect";

export { GlowingEffect };
