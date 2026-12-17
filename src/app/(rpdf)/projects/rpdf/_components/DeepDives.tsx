"use client";

import Image from "next/image";
import { FileText, PanelLeft, ZoomIn } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const DIVES = [
  {
    id: "paper",
    index: "01",
    title: "Page themes and focus",
    icon: FileText,
    image: "/projects/rpdf/deep-paper.png",
    width: 1088,
    height: 680,
    alt: "rPDF window crop showing the title bar, toolbar, page tabs, and thumbnail sidebar framing the page.",
    lead: "Choose Normal, Dim, Dark, or Sepia for document pages and thumbnails. These settings affect document content, not the application interface.",
    body: "Focus Mode (Ctrl+Shift+F) hides the toolbar, sidebar, and status bar while keeping the window frame. Presentation Fullscreen (F11) displays only the page.",
    points: [
      "Four page themes",
      "Focus Mode and Presentation Fullscreen",
      "Responsive toolbar that adapts to window width",
    ],
  },
  {
    id: "sharp",
    index: "02",
    title: "Rendering and zoom",
    icon: ZoomIn,
    image: "/projects/rpdf/deep-sharp.png",
    width: 1048,
    height: 655,
    alt: "The QOI specification page rendered sharply at 170% zoom in rPDF, with crisp text and diagrams.",
    lead: "rPDF renders document pages as tiles at the effective display scale (layout scale × DPR). Tiles are drawn at their native pixel size once rendering settles, avoiding unnecessary image stretching.",
    body: "Zoom transitions are eased and maintain the current reading position. Ctrl+Wheel zooms around the pointer and updates as you scroll.",
    points: [
      "Fit Width and Fit Page",
      "Zoom presets from 50% to 400%",
      "Custom zoom values",
      "15% steps using Ctrl+= and Ctrl+-",
      "Reduced-motion support",
    ],
  },
  {
    id: "reach",
    index: "03",
    title: "Document navigation",
    icon: PanelLeft,
    image: "/projects/rpdf/deep-reach.png",
    width: 640,
    height: 400,
    alt: "rPDF sidebar crop showing the Pages, Outline, and Bookmarks tabs and a thumbnail of the current page.",
    lead: "Pages, Outline, Bookmarks, and Search are available from one resizable sidebar (196–340 px). Thumbnails indicate the current page and allow direct navigation.",
    body: "Search provides live results with highlighted matches. Select text using the mouse and copy it with Ctrl+C.",
    points: [
      "Live search results",
      "Text selection and copying",
      "Keyboard shortcuts for reading controls",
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
                    Actual application · {dive.index}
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
                Screenshots captured from rPDF v0.0.1.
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
