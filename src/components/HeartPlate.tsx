"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { Plus, X } from "lucide-react";
import { HeartStudy } from "./HeartStudy";
import styles from "./HeartPlate.module.css";

const trace = "M3 69H55L64 62L73 69H98L106 80L118 18L130 105L142 69H160L172 55L185 69H557";

export function HeartPlate() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className={styles.plate}
        aria-haspopup="dialog"
        onPointerMove={event => {
          if (event.pointerType !== "mouse") return;
          const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
          event.currentTarget.style.setProperty("--x", String((event.clientX - left) / width - .5));
          event.currentTarget.style.setProperty("--y", String((event.clientY - top) / height - .5));
        }}
        onPointerLeave={event => {
          event.currentTarget.style.removeProperty("--x");
          event.currentTarget.style.removeProperty("--y");
        }}
        onClick={() => {
          setOpen(true);
          dialog.current?.showModal();
        }}
      >
        <Image src="/heart.png" alt="" width={1254} height={1254} preload
          sizes="(max-width: 720px) 62vw, (orientation: portrait) 56vw, (max-width: 1800px) 29vw, 520px" />
        <svg viewBox="0 0 560 120" fill="none" aria-hidden="true">
          <path d={trace} pathLength="100" />
          <path className={styles.beam} d={trace} pathLength="100" />
          <circle cx="3" cy="69" r="3" />
          <circle cx="557" cy="69" r="3" />
        </svg>
        <span><Plus size={17} aria-hidden /> Explore the heart</span>
      </button>
      <dialog ref={dialog} className={styles.dialog} aria-label="Interactive heart study"
        onClose={() => setOpen(false)}
        onClick={event => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}>
        <div>
          <button className={styles.close} aria-label="Close heart study" onClick={() => dialog.current?.close()}>
            <X size={22} />
          </button>
          {open && <HeartStudy />}
          <a href="/heart-credits.txt">3D heart by neshallads (CC BY 4.0)</a>
        </div>
      </dialog>
    </>
  );
}
