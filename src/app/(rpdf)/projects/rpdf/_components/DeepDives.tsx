"use client";

import Image from "next/image";
import { Tabs } from "@base-ui/react/tabs";

const DIVES = [
  {
    id: "paper",
    title: "Paper at the center",
    image: "/projects/rpdf/deep-paper.png",
    width: 1088,
    height: 680,
    alt: "rPDF window crop showing the title bar, toolbar, page tabs, and thumbnail sidebar framing the page.",
    lead: "Switch between Normal, Dim, Dark, and Sepia page themes for comfortable reading day or night. The theme applies to pages and thumbnails, never to the interface.",
    body: "Focus mode (Ctrl+Shift+F) hides the toolbar, sidebar, and status bar while keeping your window frame. Presentation fullscreen (F11) leaves nothing but the page. Esc exits either mode.",
    points: [
      "Normal, Dim, Dark, and Sepia page themes",
      "Windowed focus mode and fullscreen presentation view",
      "Toolbar compacts below 1160 px and goes minimal below 880 px",
    ],
  },
  {
    id: "sharp",
    title: "Sharp at every scale",
    image: "/projects/rpdf/deep-sharp.png",
    width: 1048,
    height: 655,
    alt: "The QOI specification page rendered sharply at 170% zoom in rPDF, with crisp text and diagrams.",
    lead: "Pages render as tiles at the exact effective scale (layout.scale × DPR) and are drawn at native pixel size once zoom settles. No blurry stretch.",
    body: "Zoom eases between scales while keeping your place on the page. Ctrl+wheel zoom anchors right at the pointer, and the animation retargets mid-gesture.",
    points: [
      "Fit width, fit page, and presets from 50% to 400%",
      "15% steps on Ctrl+= and Ctrl+-, with custom zoom entry",
      "Eased zoom that respects reduced motion",
    ],
  },
  {
    id: "reach",
    title: "Everything within reach",
    image: "/projects/rpdf/deep-reach.png",
    width: 640,
    height: 400,
    alt: "rPDF sidebar crop showing the Pages, Outline, and Bookmarks tabs and a thumbnail of the current page.",
    lead: "Pages, Outline, Bookmarks, and Search share one resizable sidebar (196–340 px) that stays out of the way. Thumbnails frame the current page in orange and jump on click.",
    body: "Find text instantly with live results and amber highlights. Drag, double-click, or triple-click to select page text, then copy it as plain text with Ctrl+C.",
    points: [
      "Live search results with clear highlights",
      "Selection and plain-text copy",
      "Every reading control has a shortcut",
    ],
  },
];

export function DeepDives() {
  return (
    <Tabs.Root defaultValue="paper" className="w-full">
      <Tabs.List
        aria-label="Inside rPDF"
        className="flex gap-1 overflow-x-auto border-b border-hairline"
      >
        {DIVES.map((dive) => (
          <Tabs.Tab
            key={dive.id}
            value={dive.id}
            className="shrink-0 cursor-pointer border-b-2 border-transparent px-4 py-3 text-sm whitespace-nowrap text-muted transition-colors duration-150 hover:text-ink data-active:border-accent data-active:text-ink md:text-base"
          >
            {dive.title}
          </Tabs.Tab>
        ))}
      </Tabs.List>

      {DIVES.map((dive) => (
        <Tabs.Panel key={dive.id} value={dive.id} className="pt-8">
          <div className="grid items-start gap-8 md:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] md:gap-12">
            <div>
              <p className="text-base leading-relaxed text-ink">{dive.lead}</p>
              <p className="mt-4 text-[15px] leading-relaxed text-muted">{dive.body}</p>
              <ul className="mt-6 border-t border-hairline text-sm text-muted">
                {dive.points.map((point) => (
                  <li key={point} className="border-b border-hairline py-3">
                    {point}
                  </li>
                ))}
              </ul>
            </div>
            <figure className="order-first md:order-last">
              <div className="rounded-panel border border-hairline bg-titlebar p-1.5">
                <Image
                  src={dive.image}
                  alt={dive.alt}
                  width={dive.width}
                  height={dive.height}
                  sizes="(max-width: 768px) 100vw, 560px"
                  className="block h-auto w-full rounded-page border border-hairline"
                />
              </div>
              <figcaption className="mt-2 text-xs text-muted">
                Actual rPDF v0.0.1 interface, cropped from the full screenshot.
              </figcaption>
            </figure>
          </div>
        </Tabs.Panel>
      ))}
    </Tabs.Root>
  );
}
