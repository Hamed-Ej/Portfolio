"use client";

import React, { useEffect, useRef, useState } from "react";
import { useInView } from "@/lib/use-in-view";
import { useStillMotion } from "@/lib/use-still-motion";
import { cn } from "@/lib/utils";

/**
 * Aceternity UI "Background Beams With Collision", restyled for rPDF.
 * Beams fall with compositor-driven CSS animations; one shared, visibility-gated
 * timer checks for floor collisions and spawns CSS spark bursts.
 */
const BEAMS = [
  { initialX: 8, duration: 7, repeatDelay: 3, delay: 2, height: 64 },
  { initialX: 22, duration: 5, repeatDelay: 5, delay: 0, height: 96 },
  { initialX: 38, duration: 9, repeatDelay: 4, delay: 3, height: 48 },
  { initialX: 52, duration: 6, repeatDelay: 6, delay: 1, height: 80 },
  { initialX: 68, duration: 8, repeatDelay: 2, delay: 4, height: 56 },
  { initialX: 82, duration: 4, repeatDelay: 7, delay: 2, height: 40 },
  { initialX: 93, duration: 7, repeatDelay: 5, delay: 5, height: 96 },
];

const SPARKS = Array.from({ length: 12 }, (_, index) => {
  const seed = Math.sin(index * 91.7 + 13.1) * 43758.5453;
  const r1 = seed - Math.floor(seed);
  const seed2 = Math.sin(index * 57.3 + 71.9) * 43758.5453;
  const r2 = seed2 - Math.floor(seed2);
  return {
    id: index,
    x: Math.round(r1 * 100 - 50),
    y: Math.round(r2 * -60 - 10),
    duration: 0.5 + r2 * 1.05,
  };
});

type Explosion = { id: number; x: number; y: number };

export const BackgroundBeamsWithCollision = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => {
  const [stageRef, inView] = useInView<HTMLDivElement>("100px");
  const floorRef = useRef<HTMLDivElement>(null);
  const beamRefs = useRef<(HTMLDivElement | null)[]>([]);
  const nextIdRef = useRef(0);
  const [explosions, setExplosions] = useState<Explosion[]>([]);
  const still = useStillMotion();

  useEffect(() => {
    if (!inView || still) {
      setExplosions((current) => (current.length ? [] : current));
      return;
    }
    const floor = floorRef.current;
    if (!floor) return;
    const timers: number[] = [];

    const check = () => {
      const floorRect = floor.getBoundingClientRect();
      const floorTop = floorRect.top;
      if (floorRect.bottom < 0 || floorTop > window.innerHeight) return;
      for (let index = 0; index < BEAMS.length; index += 1) {
        const beam = beamRefs.current[index];
        if (!beam) continue;
        const rect = beam.getBoundingClientRect();
        if (rect.bottom >= floorTop && rect.top < floorTop && beam.dataset.collided !== "1") {
          beam.dataset.collided = "1";
          const x = Math.round(rect.left + rect.width / 2);
          const y = Math.round(floorTop);
          const id = (nextIdRef.current += 1);
          setExplosions((current) => [...current.slice(-6), { id, x, y }]);
          timers.push(
            window.setTimeout(() => {
              setExplosions((current) => current.filter((item) => item.id !== id));
            }, 1500),
          );
        } else if (rect.top >= floorTop && beam.dataset.collided === "1") {
          delete beam.dataset.collided;
        }
      }
    };

    const interval = window.setInterval(check, 80);
    return () => {
      window.clearInterval(interval);
      timers.forEach((timer) => window.clearTimeout(timer));
      setExplosions((current) => (current.length ? [] : current));
    };
  }, [inView, still]);

  return (
    <div
      ref={stageRef}
      data-paused={!inView}
      className={cn(
        "relative flex w-full items-center justify-center overflow-hidden",
        className,
      )}
    >
      {!still &&
        BEAMS.map((beam, index) => (
          <div
            key={beam.initialX}
            ref={(node) => {
              beamRefs.current[index] = node;
            }}
            aria-hidden="true"
            className="rpdf-collision-beam"
            style={{
              left: `${beam.initialX}%`,
              height: `${beam.height}px`,
              animationDuration: `${beam.duration}s`,
              animationDelay: `-${(BEAMS.length - index) * 2.1 + beam.delay}s`,
            }}
          />
        ))}

      {explosions.map((explosion) => (
        <div
          key={explosion.id}
          aria-hidden="true"
          className="rpdf-explosion"
          style={{ left: `${explosion.x}px`, top: `${explosion.y}px` }}
        >
          <div className="rpdf-explosion-flash" />
          {SPARKS.map((spark) => (
            <span
              key={spark.id}
              className="rpdf-spark"
              style={
                {
                  "--spark-x": `${spark.x}px`,
                  "--spark-y": `${spark.y}px`,
                  "--spark-duration": `${spark.duration.toFixed(2)}s`,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      ))}

      <div className="relative z-10 w-full">{children}</div>

      <div ref={floorRef} className="pointer-events-none absolute inset-x-0 bottom-0">
        <div className="h-px w-full bg-gradient-to-r from-transparent via-accent/40 to-transparent" />
        <div className="mx-auto h-16 w-2/3 bg-accent/10 blur-2xl" />
      </div>
    </div>
  );
};
