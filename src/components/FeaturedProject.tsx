import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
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
      <div className={styles.stack}>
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
