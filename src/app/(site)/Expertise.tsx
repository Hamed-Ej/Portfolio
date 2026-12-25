"use client";

import { useState, type CSSProperties } from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import styles from "./Expertise.module.css";

const areas = [
  {
    title: "Desktop apps",
    description: "I use Rust and GPUI to build rPDF, a native Windows reader with tabs, highlights, and full-text search.",
    art: <Image src="/projects/rpdf/commands.png" alt="" fill sizes="(max-width: 720px) 92vw, 35vw" />,
  },
  {
    title: "Web & APIs",
    description: "I write Flask APIs and build the pages that use them. This site serves posts in English and Persian from SQLite.",
    art: <pre><b>@app.get</b>{'("/api/projects")\n'}<b>def</b>{" projects():\n    "}<b>return</b>{" jsonify(repos)"}</pre>,
  },
  {
    title: "Automation",
    description: "On my Ubuntu server, systemd timers handle recurring jobs like fetching exchange rates and posting them to Telegram.",
    art: (
      <svg viewBox="-100 -100 200 200" stroke="currentColor">
        {Array.from({ length: 60 }, (_, i) => (
          <path key={i} d={i % 5 ? "M0 -90v5" : "M0 -90v12"} transform={`rotate(${6 * i})`} strokeWidth={i % 5 ? 1 : 3} />
        ))}
        <path d="M-40 -25 0 0 36 -60" fill="none" strokeWidth="5" />
        <path className={styles.hand} stroke="var(--signal)" d="M0 16V-81" strokeWidth="2" />
        <circle r="4" fill="var(--signal)" stroke="none" />
      </svg>
    ),
  },
  {
    title: "Teaching",
    description: "I teach school health in Zahedan. In the classroom I explain how the body works, from a single heartbeat to circulation.",
    art: <Image className={styles.heart} src="/heart.png" alt="" fill sizes="(max-width: 720px) 72vw, 25vw" />,
  },
];

export function Expertise() {
  const [index, setIndex] = useState(0);
  return (
    <section className={styles.section} aria-labelledby="expertise-title" data-inverse="">
      <div className={styles.inner} data-scene="expand">
        <h2 id="expertise-title">What I do</h2>
        <div className={styles.grid} style={{ "--row": index } as CSSProperties}>
          <div className={styles.list}>
            {areas.map(({ title }, i) => (
              <button key={title} type="button" aria-pressed={index === i} aria-controls="expertise-preview"
                onPointerEnter={event => { if (event.pointerType === "mouse") setIndex(i); }}
                onFocus={() => setIndex(i)} onClick={() => setIndex(i)}>
                {title}<ArrowUpRight aria-hidden />
              </button>
            ))}
          </div>
          <div className={styles.preview} id="expertise-preview" aria-live="polite">
            <div key={index}>
              <div className={styles.art} aria-hidden="true">{areas[index].art}</div>
              <p>{areas[index].description}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
