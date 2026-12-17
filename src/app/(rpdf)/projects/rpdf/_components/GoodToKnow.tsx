"use client";

import type { ReactNode } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { PLAN_URL } from "../_lib/release";

const ITEMS: { id: string; title: string; body: ReactNode }[] = [
  {
    id: "editing",
    title: "Editing and annotations",
    body: "rPDF is not a PDF editor: no annotations, form filling, page editing, signing, or redaction.",
  },
  {
    id: "ocr",
    title: "OCR",
    body: "There is no image-to-text recognition.",
  },
  {
    id: "password",
    title: "Password-protected PDFs",
    body: (
      <>
        Not supported yet.{" "}
        <code className="font-mono text-[13px] text-ink">Pdf::new_with_password</code> is listed
        as future work in{" "}
        <a
          href={PLAN_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="text-accent-text underline underline-offset-2 hover:text-ink"
        >
          PLAN.md
        </a>
        .
      </>
    ),
  },
  {
    id: "spread",
    title: "Two-page spread view",
    body: "Not available yet; planned.",
  },
  {
    id: "sync",
    title: "Cloud sync and accounts",
    body: (
      <>
        No cloud sync, accounts, or collaboration, and reading positions stay on one device.
        Session state lives locally in{" "}
        <code className="font-mono text-[13px] text-ink">%APPDATA%\rpdf\state.json</code>.
      </>
    ),
  },
  {
    id: "platforms",
    title: "Other platforms",
    body: "Windows 10 and 11 (64-bit) only. No macOS, Linux, mobile, web, or browser extension yet.",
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
