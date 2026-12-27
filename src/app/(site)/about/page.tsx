import type { ResolvingMetadata } from "next";
import Link from "next/link";
import ZahedanMap from "@/components/ZahedanMap";
import { pageMetadata } from "../metadata";

export function generateMetadata(_: unknown, parent: ResolvingMetadata) {
  return pageMetadata(parent, {
    path: "/about",
    title: "About",
    description: "Meet Hamed Ejbari, a developer and health teacher in Zahedan, Iran.",
  });
}

const skills = [
  { name: "Linux", detail: "I run my own servers and host my projects on Linux." },
  { name: "Python", detail: "I write scripts to automate repetitive tasks and build APIs with Flask." },
  { name: "Rust", detail: "I built rPDF with GPUI for the interface and hayro for rendering PDF pages." },
];

export default function About() {
  return (
    <div className="folio interior py-14 md:py-20">
      <div>
        <h1 className="site-title">About</h1>
      </div>

      <div className="grid md:grid-cols-2 gap-16">
        <div>
          <p className="text-2xl md:text-3xl leading-snug tracking-tight">
            I&apos;m Hamed, a developer and health teacher in Zahedan, Iran. In class, I use everyday examples to explain how the body works. Outside the classroom, I build tools I want to use myself, like <a className="underline underline-offset-4" href="/projects/rpdf">rPDF</a>, a lightweight PDF reader for Windows.
          </p>
          <p className="mt-6 text-lg text-foreground/75">
            I studied school health at Zahedan University of Medical Sciences.
            I’m looking for a backend or software engineering internship.{" "}
            <Link href="/contact" className="underline underline-offset-4">Get in touch</Link>
          </p>
        </div>

        <div>
          <h2 className="text-2xl font-semibold mb-6">What I work with</h2>
          <ul className="space-y-6">
            {skills.map((skill) => (
              <li key={skill.name} className="group flex items-start gap-4">
                <div>
                  <span className="block font-bold text-foreground">{skill.name}</span>
                  <span className="text-foreground/75">{skill.detail}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <ZahedanMap />
    </div>
  );
}
