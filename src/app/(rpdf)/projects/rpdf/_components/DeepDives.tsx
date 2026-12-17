"use client";

import Image from "next/image";
import { FileText, PanelLeft, ZoomIn } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const DIVES = [
  {
    id: "paper",
    index: "01",
    title: "Paper at the center",
    icon: FileText,
    image: "/projects/rpdf/deep-paper.png",
    width: 1088,
    height: 680,
    alt: "rPDF window crop showing the title bar, toolbar, page tabs, and thumbnail sidebar framing the page.",
    lead: "Normal, Dim, Dark, and Sepia themes keep pages comfortable day or night. The theme applies to pages and thumbnails, never the interface.",
    body: "Focus mode (Ctrl+Shift+F) hides the toolbar, sidebar, and status bar but keeps your window frame. Presentation fullscreen (F11) leaves only the page. Esc exits either.",
    points: [
      "Normal, Dim, Dark, and Sepia page themes",
      "Windowed focus mode and fullscreen presentation view",
      "Toolbar compacts below 1160 px and goes minimal below 880 px",
    ],
  },
  {
    id: "sharp",
    index: "02",
    title: "Sharp at every scale",
    icon: ZoomIn,
    image: "/projects/rpdf/deep-sharp.png",
    width: 1048,
    height: 655,
    alt: "The QOI specification page rendered sharply at 170% zoom in rPDF, with crisp text and diagrams.",
    lead: "Pages render as tiles at the exact effective scale (layout.scale × DPR), then draw at native pixel size once zoom settles. No blurry stretch.",
    body: "Zoom eases between scales and keeps your place. Ctrl+wheel zoom anchors at the pointer and retargets mid-gesture.",
    points: [
      "Fit width, fit page, and presets from 50% to 400%",
      "15% steps on Ctrl+= and Ctrl+- with custom zoom entry",
      "Eased zoom that respects reduced motion",
    ],
  },
  {
    id: "reach",
    index: "03",
    title: "Everything within reach",
    icon: PanelLeft,
    image: "/projects/rpdf/deep-reach.png",
    width: 640,
    height: 400,
    alt: "rPDF sidebar crop showing the Pages, Outline, and Bookmarks tabs and a thumbnail of the current page.",
    lead: "Pages, Outline, Bookmarks, and Search share one resizable sidebar (196–340 px). Thumbnails frame the current page in orange and jump on click.",
    body: "Search shows live results with amber highlights. Drag, double- or triple-click to select text, then copy it as plain text with Ctrl+C.",
    points: [
      "Live search results with clear highlights",
      "Selection and plain-text copy",
      "Every reading control has a shortcut",
    ],
  },
];

export function DeepDives() {
  return (
    <Tabs defaultValue="paper" className="w-full gap-0">
      <TabsList
        aria-label="Inside rPDF"
        className="w-full justify-start gap-1.5 rounded-2xl border-hairline bg-titlebar/70 p-1.5 backdrop-blur sm:w-fit sm:rounded-full"
      >
        {DIVES.map((dive) => {
          const Icon = dive.icon;
          return (
            <TabsTrigger
              key={dive.id}
              value={dive.id}
              className="flex-1 gap-2 rounded-xl px-3.5 py-2.5 text-[13px] sm:flex-none sm:rounded-full sm:px-4 sm:text-sm"
            >
              <Icon aria-hidden="true" />
              {dive.title}
            </TabsTrigger>
          );
        })}
      </TabsList>

      {DIVES.map((dive) => (
        <TabsContent key={dive.id} value={dive.id} className="pt-8 sm:pt-10">
          <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:gap-14">
            <figure className="relative">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-6 -z-10 rounded-[40px] bg-accent/[0.09] blur-3xl"
              />
              <div className="rounded-card border border-hairline bg-titlebar p-2 shadow-[0_30px_80px_-40px_rgba(0,0,0,0.9)] transition-colors duration-200 ease-out sm:p-2.5">
                <div className="flex items-center justify-between gap-3 px-2.5 pt-1 pb-2.5">
                  <span className="flex items-center gap-1.5" aria-hidden="true">
                    <span className="size-2 rounded-full bg-accent/80" />
                    <span className="size-2 rounded-full bg-highlight/50" />
                    <span className="size-2 rounded-full bg-muted/30" />
                  </span>
                  <span className="font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
                    Actual rPDF · crop {dive.index}
                  </span>
                </div>
                <Image
                  src={dive.image}
                  alt={dive.alt}
                  width={dive.width}
                  height={dive.height}
                  sizes="(max-width: 1024px) 100vw, 560px"
                  className="block h-auto w-full rounded-lg border border-hairline"
                />
              </div>
              <figcaption className="mt-3 px-1 text-[13px] leading-relaxed text-muted">
                Cropped from the real rPDF v0.0.1 window.
              </figcaption>
            </figure>

            <div>
              <p className="font-mono text-xs tracking-[0.2em] text-accent-text uppercase">
                {dive.index} / 03
              </p>
              <h3 className="mt-3 text-[24px] leading-[1.15] font-semibold tracking-[-0.03em] text-balance text-ink sm:text-[28px]">
                {dive.title}
              </h3>
              <p className="mt-4 text-[16px] leading-[1.7] text-ink">{dive.lead}</p>
              <p className="mt-3.5 text-[15px] leading-[1.7] text-muted">{dive.body}</p>
              <ul className="mt-6 border-t border-hairline text-[14.5px] leading-relaxed text-muted">
                {dive.points.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-3 border-b border-hairline py-3.5"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-[7px] size-1.5 shrink-0 rotate-45 rounded-[1px] bg-accent/80"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </TabsContent>
      ))}
    </Tabs>
  );
}
