import { ZahedanClock } from "./ZahedanClock";
import Image from "next/image";
import { ArrowUpRight, Clock3 } from "lucide-react";

export default function ZahedanMap({ children }: { children?: React.ReactNode }) {
  return (
    <section id="location" aria-labelledby="city-name" className="city-print">
      <div>
        <p className="flex items-center gap-2 font-mono text-sm">
          <Clock3 size={17} /> <ZahedanClock /> local time
        </p>
        <h2 id="city-name">Zahedan, Iran</h2>
        <p dir="rtl" lang="fa" className="font-lalezar w-fit text-4xl text-foreground/70">زاهدان، ایران</p>
        {children}
        <a href="https://www.openstreetmap.org/#map=15/29.4934/60.8445"
          target="_blank" rel="noopener noreferrer"
          className="mt-7 inline-flex items-center gap-2 font-semibold underline underline-offset-4">
          Explore the city <ArrowUpRight size={17} />
        </a>
      </div>
      <figure>
        <Image src="/zahedan.webp" width={1440} height={1440} unoptimized
          alt="Illustrated street map of central Zahedan in coral, gold and green" />
        <figcaption className="mt-4 text-center font-mono text-[11px] text-foreground/70">
          © <a className="underline underline-offset-2" href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>
        </figcaption>
      </figure>
    </section>
  );
}
