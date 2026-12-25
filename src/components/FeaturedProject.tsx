import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Nameplate } from "./Nameplate";
import styles from "./FeaturedProject.module.css";

export function FeaturedProject({ heading: Heading = "h2" }: { heading?: "h2" | "h3" }) {
  return (
    <Link className={styles.feature} href="/projects/rpdf">
      <div className={styles.copy}>
        <Heading>
          <svg viewBox="0 0 21 16" aria-hidden="true" fill="currentColor">
            <path d="M2 0h6v1h2v1h1V1h2V0h6v2h2v12h-7v1h-2v1H9v-1H7v-1H0V2h2v10h6v1h1V3H7V2H2zm17 2h-5v1h-2v10h1v-1h6z" />
          </svg>
          rPDF
        </Heading>
        <p>
          I built a lightweight PDF reader for Windows in Rust.
          Each tab remembers your page, zoom, and search results.
        </p>
        <span>Explore rPDF <ArrowUpRight size={18} aria-hidden /></span>
      </div>
      <div className={styles.stack} data-preview="">
        <div className={styles.window}>
          <Image src="/projects/rpdf/light.png" width={1280} height={800}
            alt="rPDF showing a technical document with a thumbnail sidebar"
            sizes="(max-width: 720px) 86vw, (max-width: 1500px) 48vw, 720px" />
          <Image src="/projects/rpdf/screenshot.png" width={1440} height={900}
            alt="" sizes="(max-width: 720px) 86vw, (max-width: 1500px) 48vw, 720px" />
        </div>
      </div>
    </Link>
  );
}


export function PortfolioProject() {
  return (
    <a className={styles.feature} href="https://github.com/Hamed-Ej/Portfolio">
      <div className={styles.copy}>
        <h3>ejbari.me</h3>
        <p>My portfolio and bilingual blog. I built it with Next.js and Flask and host it on my own Ubuntu server.</p>
        <span>View on GitHub <ArrowUpRight size={18} aria-hidden /></span>
      </div>
      <div className={styles.stack} data-preview="" aria-hidden="true">
        <div className={`${styles.window} ${styles.print}`}>
          <div><strong>Software developer.</strong><br />Health teacher.</div>
          <Image src="/heart.png" alt="" width={420} height={420} sizes="22vw" />
          <Nameplate />
        </div>
      </div>
    </a>
  );
}

export function RateProject() {
  return (
    <a className={styles.feature} href="https://github.com/Hamed-Ej/telegram-rate-bot">
      <div className={styles.copy}>
        <h3>Telegram Rate Bot</h3>
        <p>A Python bot that posts the latest USD and USDT exchange rates in Iran to Telegram every hour.</p>
        <span>View on GitHub <ArrowUpRight size={18} aria-hidden /></span>
      </div>
      <div className={styles.stack} data-preview="" aria-hidden="true">
        <div className={`${styles.window} ${styles.flight}`}>
          <svg viewBox="0 0 640 400" fill="none">
            <g stroke="currentColor" opacity=".3">
              {[76, 120, 164, 208, 252, 296].map(r => <circle key={r} cx="352" cy="175" r={r} />)}
            </g>
            <path d="M-10 290C96 240 230 415 237 306C240 239 117 317 208 345Q248 360 311 235"
              stroke="currentColor" strokeWidth="3" strokeDasharray="9 6" />
            <g className={styles.plane}>
              <path fill="var(--signal)" d="M180 170 504 54 404 302 316 219 453 96 285 209Z" />
              <path fill="currentColor" d="m285 209 10 69 55-45-29-25 132-112Z" />
              <path fill="#af301b" d="m295 278 21-59 29 27Z" />
            </g>
          </svg>
        </div>
      </div>
    </a>
  );
}
