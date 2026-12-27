import type { CSSProperties } from "react";
import styles from "./home.module.css";

// Match the pixels row by row, keeping both icons on the same 17×10 grid.
const heart = [
  ".###...###.",
  "#####.#####",
  "###########",
  "###########",
  "###########",
  ".#########.",
  "..#######..",
  "...#####...",
  "....###....",
  ".....#.....",
];
const code = [
  ".........##......",
  "...##....##.##...",
  "..##.....##..##..",
  ".##.....##....##.",
  "##......##.....##",
  "##.....##......##",
  ".##....##.....##.",
  "..##..##.....##..",
  "...##.##....##...",
  "......##.........",
];

function pixels(rows: string[]) {
  return rows.flatMap((row, y) => Array.from(row, (cell, x) =>
    cell === "#" ? [{ x: x + (17 - row.length) / 2, y }] : []
  ).flat());
}

const source = pixels(heart);
const target = pixels(code);
const words = "In class, I explain how the heart works. On this site, I turn it into code.".split(" ");

export function HeartToCode() {
  return (
    <section className={`${styles.content} ${styles.story}`} data-scene="story">
      <div className={styles.pin}>
        <div data-pixels="" aria-hidden="true">
          <svg viewBox="-1 -1 19 12" fill="currentColor">
            {source.map(({ x, y }, i) => {
              const next = target[Math.floor(i * target.length / source.length)];
              return (
                <rect key={i} x={x} y={y} width="1.015" height="1.015" style={{
                  "--dx": next.x - x,
                  "--dy": next.y - y,
                  "--delay": ((i * 17) % 31) / 100,
                  "--arc": (i % 7) - 3,
                } as CSSProperties} />
              );
            })}
          </svg>
        </div>
        <p>
          {words.map((word, i) => (
            <span key={i} style={{ "--index": i } as CSSProperties}>{word}{" "}</span>
          ))}
        </p>
      </div>
    </section>
  );
}
