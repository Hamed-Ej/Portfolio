import type { Metadata } from "next";
import Link from "next/link";
import { Mail } from "lucide-react";
import { HeartStudy } from "@/components/HeartStudy";
import { FeaturedProject } from "@/components/FeaturedProject";
import { SocialLinks } from "@/components/SocialLinks";
import ZahedanMap from "@/components/ZahedanMap";

export const metadata: Metadata = { title: { absolute: "Hamed Ejbari | Developer and Health Teacher" } };

export default function Home() {
  return (
    <div className="folio">
      <section aria-labelledby="name" className="intro">
        <div className="nameplate">
          <h1 id="name"><span>Hamed</span>{" "}<span>Ejbari</span></h1>
          <HeartStudy />
        </div>
        <div className="introduction">
          <div>
            <h2>Developer &amp; health teacher</h2>
            <p>I build open-source tools and teach how the human body works.</p>
          </div>
          <div className="intro-links">
            <Link href="/projects">Explore projects</Link>
            <Link href="/contact"><Mail size={17} /> Get in touch</Link>
          </div>
        </div>
      </section>
      <FeaturedProject />
      <ZahedanMap />
      <SocialLinks />
      <p className="mt-10 text-sm text-foreground/65">
        <a className="underline underline-offset-2" href="/heart-credits.txt">3D heart by neshallads</a> (CC BY 4.0)
      </p>
    </div>
  );
}
