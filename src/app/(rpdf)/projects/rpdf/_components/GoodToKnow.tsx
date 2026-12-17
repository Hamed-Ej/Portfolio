"use client";

import type { ReactNode } from "react";
import { Accordion } from "@base-ui/react/accordion";
import { PLAN_URL } from "../_lib/release";
import { MinusIcon, PlusIcon } from "./icons";

const ITEMS: { id: string; title: string; body: ReactNode }[] = [
  {
    id: "editing",
    title: "Editing and annotations",
    body: "rPDF is not a PDF editor. There are no annotation tools, form filling, page editing, signing, or redaction features.",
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
        Password-protected PDFs are not supported yet.{" "}
        <code className="font-mono text-[13px] text-ink">Pdf::new_with_password</code> is
        listed as future work in{" "}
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
    body: "A two-page or spread view is not available yet. It is planned.",
  },
  {
    id: "sync",
    title: "Cloud sync and accounts",
    body: (
      <>
        There is no cloud sync, accounts, or collaboration, and reading positions do not sync
        across devices. Session state stays local in{" "}
        <code className="font-mono text-[13px] text-ink">%APPDATA%\rpdf\state.json</code>.
      </>
    ),
  },
  {
    id: "platforms",
    title: "Other platforms",
    body: "rPDF v0.0.1 is available for Windows 10 and Windows 11 (64-bit) only. There is no macOS, Linux, mobile, web, or browser-extension version yet.",
  },
];

export function GoodToKnow() {
  return (
    <Accordion.Root
      multiple
      className="rounded-panel border border-hairline bg-titlebar"
    >
      {ITEMS.map((item) => (
        <Accordion.Item key={item.id} className="border-b border-hairline last:border-b-0">
          <Accordion.Header>
            <Accordion.Trigger className="group flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left text-[15px] font-medium text-ink transition-colors duration-150 hover:bg-surface/60">
              {item.title}
              <span className="shrink-0 text-muted" aria-hidden="true">
                <PlusIcon className="h-4 w-4 group-data-panel-open:hidden" />
                <MinusIcon className="hidden h-4 w-4 group-data-panel-open:block" />
              </span>
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Panel className="px-5 pb-5 text-sm leading-relaxed text-muted">
            {item.body}
          </Accordion.Panel>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  );
}
