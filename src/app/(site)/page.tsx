import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown, ArrowUp, ArrowUpRight, Plus } from "lucide-react";
import { HeartPlate } from "@/components/HeartPlate";
import { Nameplate } from "@/components/Nameplate";
import { FeaturedProject, PortfolioProject, RateProject } from "@/components/FeaturedProject";
import { SocialLinks } from "@/components/SocialLinks";
import ZahedanMap from "@/components/ZahedanMap";
import { MotionPage } from "./MotionPage";
import { HeartToCode } from "./HeartToCode";
import { Expertise } from "./Expertise";
import { ProjectReel } from "./ProjectReel";
import styles from "./home.module.css";

export const metadata: Metadata = { title: { absolute: "Hamed Ejbari | Developer and Health Teacher" } };

const questions = [
  ["What kind of role are you looking for?", "I’m looking for a backend or software engineering internship. I’d particularly like to work on Python APIs and the Linux systems that run them."],
  ["How did you get into health education?", "I studied School Health at Zahedan University of Medical Sciences. Now I teach students how their bodies work."],
  ["Can I see the source code?", <>Yes. You can browse my <Link href="/projects">projects</Link> or go straight to <a href="https://github.com/Hamed-Ej">GitHub</a>. I’ve published the code for this site there too.</>],
  ["Which languages do you speak?", "Persian is my native language. I also work in English, and you can write to me in either language."],
] as const;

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
      </div>
      <Expertise />
      <div className={styles.content}>
        <section id="work" className={styles.work} aria-labelledby="work-title">
          <div className={styles.heading} data-scene="reveal">
            <h2 id="work-title">Selected work</h2>
            <Link href="/projects">All projects <ArrowUpRight size={18} /></Link>
          </div>
          <ProjectReel>
            <FeaturedProject heading="h3" />
            <PortfolioProject />
            <RateProject />
          </ProjectReel>
        </section>
        <div className={styles.place} data-scene="map">
          <ZahedanMap>
            <p className={styles.bio}>
              This is where I studied school health and where I teach today.
              Outside the classroom, I build open-source software and write in English and Persian.
            </p>
          </ZahedanMap>
        </div>
      </div>
      <section className={styles.questions} aria-labelledby="faq" data-inverse="">
        <div className={styles.content}>
          <div>
            <h2 id="faq">Questions</h2>
            <Link href="/contact">Ask me directly <ArrowUpRight size={18} aria-hidden /></Link>
          </div>
          <div>
            {questions.map(([question, answer]) => (
              <details key={question} name="questions">
                <summary>{question}<Plus aria-hidden /></summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
      <section className={styles.contact} aria-label="Contact" data-scene="statement">
        <h2>
          {"I’m looking for a backend or software engineering internship.".split(" ").map((word, i) => (
            <span key={i} style={{ "--index": i } as CSSProperties}>{word}{" "}</span>
          ))}
        </h2>
        <Link href="/contact">Get in touch <ArrowUpRight size={20} aria-hidden /></Link>
      </section>
      <footer className={styles.footer} data-inverse="" data-scene="footer">
        <div className={styles.links}>
          <SocialLinks />
          <a href="#top" aria-label="Back to top"><ArrowUp aria-hidden /></a>
        </div>
        <div className={styles.signature}>
          <a href="mailto:hamed@ejbari.me">hamed@ejbari.me</a>
          <small>© {new Date().getFullYear()} Hamed Ejbari</small>
        </div>
        <Nameplate />
      </footer>
    </MotionPage>
  );
}
