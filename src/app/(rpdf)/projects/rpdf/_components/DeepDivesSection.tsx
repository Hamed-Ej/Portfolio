"use client";

import Image from "next/image";
import { FileText, PanelLeft, ZoomIn, type LucideIcon } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { SectionHeader } from "./SectionHeader";
import type { DiveId, Locale, RpdfCopy } from "../_lib/content";

const DIVE_IDS: DiveId[] = ["paper", "sharp", "reach"];

const DIVE_META: Record<
  DiveId,
  { index: number; image: string; width: number; height: number; icon: LucideIcon }
> = {
  paper: {
    index: 1,
    image: "/projects/rpdf/deep-paper.png",
    width: 1088,
    height: 680,
    icon: FileText,
  },
  sharp: {
    index: 2,
    image: "/projects/rpdf/deep-sharp.png",
    width: 1048,
    height: 655,
    icon: ZoomIn,
  },
  reach: {
    index: 3,
    image: "/projects/rpdf/deep-reach.png",
    width: 640,
    height: 400,
    icon: PanelLeft,
  },
};

export function DeepDivesSection({ copy, locale }: { copy: RpdfCopy; locale: Locale }) {
  const { deepDives } = copy;
  const numberFormat = new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en-US", {
    minimumIntegerDigits: 2,
  });
  const formatIndex = (value: number) => numberFormat.format(value);

  return (
    <section id="deep-dives" aria-labelledby="deep-title" className="rp-section bg-background">
      <div className="mx-auto max-w-[1120px] px-5 sm:px-8">
        <SectionHeader
          id="deep-title"
          eyebrow={deepDives.eyebrow}
          titleTop={deepDives.titleTop}
          titleAccent={deepDives.titleAccent}
          body={deepDives.body}
        />

        <Tabs defaultValue="paper" className="gap-0">
          <div className="flex justify-center">
            <TabsList aria-label={deepDives.insideLabel} className="rp-tablist">
              {DIVE_IDS.map((id) => {
                const Icon = DIVE_META[id].icon;
                return (
                  <TabsTrigger key={id} value={id} className="rp-tab gap-2">
                    <Icon aria-hidden="true" />
                    {deepDives.tabs[id].tabLabel}
                  </TabsTrigger>
                );
              })}
            </TabsList>
          </div>

          {DIVE_IDS.map((id) => {
            const dive = deepDives.tabs[id];
            const meta = DIVE_META[id];
            return (
              <TabsContent key={id} value={id} className="pt-8 sm:pt-10">
                <div className="rp-dive-card">
                  <figure className="m-0">
                    <div className="rp-stage">
                      <div className="relative z-[1] w-full max-w-[35rem]">
                        <div className="mb-3 flex items-center justify-between gap-3 px-1">
                          <span className="flex items-center gap-1.5" aria-hidden="true">
                            <span className="size-2 rounded-full bg-[#ff5f57]" />
                            <span className="size-2 rounded-full bg-[#febc2e]" />
                            <span className="size-2 rounded-full bg-[#28c840]" />
                          </span>
                          <span
                            className="font-mono text-[10px] tracking-[0.16em] text-[#a1a1aa] uppercase"
                            dir={locale === "fa" ? "rtl" : "ltr"}
                          >
                            {deepDives.figureLabel} · {formatIndex(meta.index)}
                          </span>
                        </div>
                        <div className="rp-shot">
                          <Image
                            src={meta.image}
                            alt={dive.alt}
                            width={meta.width}
                            height={meta.height}
                            sizes="(max-width: 1024px) 88vw, 540px"
                            className="h-auto w-full"
                          />
                        </div>
                      </div>
                    </div>
                    <figcaption className="rp-prose mt-4 text-[12.5px] text-muted-foreground">
                      {deepDives.caption}
                    </figcaption>
                  </figure>

                  <div className="rp-dive-copy">
                    <p className="rp-dive-index" dir="ltr">
                      {formatIndex(meta.index)} / {formatIndex(3)}
                    </p>
                    <h3 className="rp-dive-title">{dive.title}</h3>
                    <p className="rp-dive-lead">{dive.lead}</p>
                    <p className="rp-dive-body">{dive.body}</p>
                    <ul className="rp-dive-points">
                      {dive.points.map((point) => (
                        <li key={point} className="rp-dive-point">
                          <span className="rp-point-dot" aria-hidden="true" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </TabsContent>
            );
          })}
        </Tabs>
      </div>
    </section>
  );
}
