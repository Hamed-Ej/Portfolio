import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export function FeaturedProject() {
  return (
    <Link className="featured-reader" href="/projects/rpdf">
      <div>
        <h2><Image src="/projects/rpdf/icon.svg" width={52} height={52} alt="" /> rPDF</h2>
        <p>A lightweight PDF reader I built in Rust for Windows.</p>
        <span>Inside rPDF <ArrowUpRight size={19} /></span>
      </div>
      <Image src="/projects/rpdf/screenshot.png" width={1200} height={750}
        alt="rPDF displaying a technical document with a page sidebar and search controls"
        sizes="(max-width: 767px) 95vw, 750px" />
    </Link>
  );
}
