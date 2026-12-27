import type { ResolvingMetadata } from "next";
import { SocialLinks } from "@/components/SocialLinks";
import { ZahedanClock } from "@/components/ZahedanClock";
import { pageMetadata } from "../metadata";

export function generateMetadata(_: unknown, parent: ResolvingMetadata) {
  return pageMetadata(parent, {
    path: "/contact",
    title: "Contact",
    description: "Get in touch with Hamed Ejbari about software, teaching, or a project idea.",
  });
}

export default function Contact() {
  return (
    <div className="folio interior py-14 md:py-20">
      <div className="text-center mb-16 md:mb-28">
        <h1 className="site-title">Say hello. <span lang="fa" dir="rtl" className="font-lalezar font-normal text-[var(--signal)]">سلام</span></h1>
        <p className="mx-auto max-w-xl text-lg md:text-2xl text-foreground/75 text-balance">
          Have a question about my work or an internship in mind? Write to me in English or Persian.
        </p>
        <a href="mailto:hamed@ejbari.me" className="inline-block my-10 md:my-14 text-[min(8.4vw,4.6rem)] leading-tight tracking-[-.06em] font-semibold underline decoration-[var(--signal)] decoration-[.045em] underline-offset-8 hover:decoration-current">
          hamed@ejbari.me
        </a>
        <p>It’s <ZahedanClock /> here in Zahedan, Iran.</p>
      </div>
      <SocialLinks />
    </div>
  );
}
