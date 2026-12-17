"use client";

import type { ReactNode } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const ITEMS: { id: string; title: string; body: ReactNode }[] = [
  {
    id: "editing",
    title: "PDF editing",
    body: "rPDF is a reader, not a PDF editor. It does not support annotations, form filling, page editing, digital signatures, or redaction.",
  },
  {
    id: "ocr",
    title: "OCR",
    body: "Image-to-text recognition is not currently available.",
  },
  {
    id: "password",
    title: "Password-protected documents",
    body: "Opening password-protected PDFs is not currently supported.",
  },
  {
    id: "spread",
    title: "Two-page view",
    body: "A side-by-side, two-page spread layout is not currently available.",
  },
  {
    id: "sync",
    title: "Cloud synchronization",
    body: (
      <>
        rPDF does not include cloud synchronization, user accounts, or collaboration features.
        Reading positions are stored locally on the device in{" "}
        <code className="font-mono text-[13px] text-ink">%APPDATA%\rpdf\state.json</code>.
      </>
    ),
  },
  {
    id: "platforms",
    title: "Platform support",
    body: "Currently available for Windows 10 and 11 (64-bit). macOS, Linux, mobile, web, and browser extensions are not supported.",
  },
];

export function GoodToKnow() {
  return (
    <Accordion multiple className="flex flex-col gap-3">
      {ITEMS.map((item) => (
        <AccordionItem
          key={item.id}
          value={item.id}
          className="rounded-card border border-hairline bg-titlebar/70 px-5 transition-[border-color,background-color] duration-200 ease-out hover:border-hairline-strong data-[open]:border-accent/30 data-[open]:bg-titlebar sm:px-6"
        >
          <AccordionTrigger className="py-5 text-[15px] tracking-[-0.01em] sm:text-base">
            {item.title}
          </AccordionTrigger>
          <AccordionContent className="pb-5 text-[14.5px] leading-[1.7] text-muted sm:text-[15px]">
            {item.body}
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
