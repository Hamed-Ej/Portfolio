import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { HeartPlate } from "@/components/HeartPlate";
import { Nameplate } from "@/components/Nameplate";
import { FeaturedProject } from "@/components/FeaturedProject";
import { SocialLinks } from "@/components/SocialLinks";
import ZahedanMap from "@/components/ZahedanMap";
import { MotionPage } from "./MotionPage";
import { HeartToCode } from "./HeartToCode";
import styles from "./home.module.css";

export const metadata: Metadata = { title: { absolute: "Hamed Ejbari | Developer and Health Teacher" } };

export default function Home() {
  return (
    <MotionPage>
      <section className={styles.cover} aria-labelledby="name" data-scene="cover">
        <h1 id="name" className={styles.name}>
          <span className="sr-only">Hamed Ejbari</span>
          <Nameplate />
        </h1>
        <div className={styles.intro}>
          <h2><strong>Software developer.</strong> <span>Health teacher.</span></h2>
          <p>
            I’m Hamed Ejbari, based in Zahedan, Iran. I build APIs in Python,
            write desktop software in Rust, and run my own Linux servers.
          </p>
        </div>
        <HeartPlate />
        <a href="#work" className={styles.scroll}>
          <ArrowDown size={19} aria-hidden /> Selected work
        </a>
      </section>
      <div className={styles.content}>
        <HeartToCode />
        <section id="work" className={styles.work} aria-labelledby="work-title">
          <div className={styles.heading} data-scene="reveal">
            <h2 id="work-title">Selected work</h2>
            <Link href="/projects">All projects <ArrowUpRight size={18} /></Link>
          </div>
          <div data-scene="expand">
            <FeaturedProject heading="h3" />
          </div>
          <a href="https://github.com/Hamed-Ej/Portfolio" className={styles.project} data-scene="reveal">
            <h3>ejbari.me</h3>
            <p>My portfolio and bilingual blog. I built it with Next.js and Flask and host it on my own Ubuntu server.</p>
            <ArrowUpRight aria-hidden />
          </a>
          <a href="https://github.com/Hamed-Ej/telegram-rate-bot" className={styles.project} data-scene="reveal">
            <h3>Telegram Rate Bot</h3>
            <p>A Python bot that posts the latest USD and USDT exchange rates in Iran to Telegram every hour.</p>
            <ArrowUpRight aria-hidden />
          </a>
        </section>
        <ZahedanMap />
        <section className={styles.contact} aria-label="Contact" data-scene="reveal">
          <Link href="/contact"><span>Get in touch</span> <ArrowUpRight aria-hidden /></Link>
          <SocialLinks />
        </section>
      </div>
    </MotionPage>
  );
}
