import type { Metadata } from "next";
import { SocialLinks } from "@/components/SocialLinks";
import { ZahedanClock } from "@/components/ZahedanClock";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with Hamed Ejbari about software, teaching, or a project idea.",
};

export default function Contact() {
  return (
    <div className="folio interior py-14 md:py-20">
      <h1 className="site-title">Contact</h1>
      <p className="max-w-xl text-lg md:text-2xl text-foreground/75">
        Have a question about something I built or taught? Send me an email.
      </p>
      <a href="mailto:hamed@ejbari.me" className="inline-block my-10 md:my-16 text-[min(8.4vw,5.8rem)] leading-tight tracking-[-.06em] font-semibold underline decoration-[#ff602b] decoration-[.045em] underline-offset-8 hover:decoration-current">
        hamed@ejbari.me
      </a>
      <p className="mb-14">It’s <ZahedanClock /> here in Zahedan, Iran.</p>
      <SocialLinks />
    </div>
  );
}
