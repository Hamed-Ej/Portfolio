"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { Children, useRef, useState, type ReactNode } from "react";
import styles from "./ProjectReel.module.css";

export function ProjectReel({ children }: { children: ReactNode }) {
  const slides = Children.toArray(children);
  const [index, setIndex] = useState(0);
  const origin = useRef<number | null>(null);
  const dragged = useRef(false);
  const viewport = useRef<HTMLDivElement>(null);

  function step(direction: number) {
    setIndex(current => (current + direction + slides.length) % slides.length);
  }

  function release() {
    origin.current = null;
    viewport.current?.removeAttribute("data-dragging");
    viewport.current?.style.removeProperty("--drag");
  }

  return (
    <div role="group" aria-roledescription="carousel" aria-label="Featured projects"
      data-scene="expand"
      onKeyDown={event => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        if (event.target instanceof HTMLAnchorElement) viewport.current?.focus({ preventScroll: true });
        step(event.key === "ArrowLeft" ? -1 : 1);
      }}>
      <div ref={viewport} className={styles.viewport} tabIndex={-1}
        onDragStart={event => event.preventDefault()}
        onPointerDown={event => {
          if (event.button !== 0 || !event.isPrimary) return;
          origin.current = event.clientX;
          dragged.current = false;
        }}
        onPointerMove={event => {
          if (!event.isPrimary) return;
          const node = event.currentTarget;
          const box = node.getBoundingClientRect();
          node.style.setProperty("--left", event.clientX - box.left + "px");
          node.style.setProperty("--top", event.clientY - box.top + "px");
          if (origin.current === null) return;
          const distance = event.clientX - origin.current;
          if (!dragged.current && Math.abs(distance) < 6) return;
          dragged.current = true;
          node.setPointerCapture(event.pointerId);
          node.setAttribute("data-dragging", "");
          node.style.setProperty("--drag", distance * .65 + "px");
        }}
        onPointerUp={event => {
          if (!event.isPrimary || origin.current === null) return;
          const distance = event.clientX - origin.current;
          if (Math.abs(distance) > 42) step(distance < 0 ? 1 : -1);
          release();
        }}
        onPointerCancel={release}
        onLostPointerCapture={event => {
          if (event.target === event.currentTarget) release();
        }}
        onPointerLeave={event => {
          if (!event.currentTarget.hasPointerCapture(event.pointerId)) release();
        }}
        onClickCapture={event => {
          if (dragged.current && event.detail > 0) event.preventDefault();
        }}>
        <div className={styles.track} style={{ transform: `translateX(calc(${-100 * index}% + var(--drag, 0px)))` }}>
          {slides.map((slide, i) => (
            <div className={styles.slide} key={i} inert={i !== index}
              role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${slides.length}`}>
              {slide}
            </div>
          ))}
        </div>
        <span className={styles.cursor} aria-hidden="true">
          <ArrowLeft size={14} /> Drag <ArrowRight size={14} />
        </span>
      </div>
      <div className={styles.controls}>
        <button type="button" onClick={() => step(-1)} aria-label="Previous project"><ArrowLeft /></button>
        <button type="button" onClick={() => step(1)} aria-label="Next project"><ArrowRight /></button>
        <div className={styles.progress} aria-hidden="true">
          <div style={{ width: 100 / slides.length + "%", transform: `translateX(${index * 100}%)` }} />
        </div>
        <span aria-live="polite" aria-atomic="true">
          <span className="sr-only">Project </span>0{index + 1} / 0{slides.length}
        </span>
      </div>
    </div>
  );
}
