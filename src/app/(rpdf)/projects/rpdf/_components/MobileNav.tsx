"use client";

import { useState } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { ArrowUpRight, Download } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { REPO_URL } from "../_lib/release";
import { CloseIcon, GitHubIcon, MenuIcon } from "./icons";
import { RpdfMark } from "./RpdfMark";

const links = [
  { href: "#features", label: "Features" },
  { href: "#deep-dives", label: "Inside rPDF" },
  { href: "#performance", label: "Performance" },
  { href: "#shortcuts", label: "Shortcuts" },
  { href: "#download", label: "Download", accent: true },
];

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger
        aria-label="Open menu"
        className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-control border border-hairline bg-titlebar text-ink transition-[background-color,border-color] duration-200 ease-out hover:border-hairline-strong hover:bg-surface md:hidden"
      >
        <MenuIcon className="h-[18px] w-[18px]" />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm transition-opacity duration-200 ease-out data-ending-style:opacity-0 data-starting-style:opacity-0 supports-[-webkit-touch-callout:none]:absolute" />
        <Dialog.Popup className="fixed inset-y-0 right-0 z-50 flex w-[min(22rem,88vw)] flex-col overflow-y-auto border-l border-hairline-strong bg-[#0f0d0b] p-6 text-ink shadow-[-30px_0_80px_-20px_rgba(0,0,0,0.8)] transition-opacity duration-200 ease-out data-ending-style:opacity-0 data-starting-style:opacity-0">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-16 size-64 rounded-full bg-accent/15 blur-[80px]"
          />
          <div className="relative flex items-center justify-between gap-4">
            <Dialog.Title className="flex items-center gap-2.5 text-base font-medium">
              <RpdfMark className="size-7" />
              rPDF
              <span className="rounded-full border border-hairline-strong bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] font-normal text-muted">
                v0.0.1
              </span>
            </Dialog.Title>
            <Dialog.Close
              aria-label="Close menu"
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-hairline-strong text-ink transition-colors duration-200 ease-out hover:bg-white/[0.06]"
            >
              <CloseIcon className="h-[18px] w-[18px]" />
            </Dialog.Close>
          </div>

          <nav aria-label="Mobile" className="relative mt-8 flex flex-col">
            {links.map((link, index) => (
              <a
                key={link.href}
                href={link.href}
                onClick={close}
                className="group flex min-h-14 cursor-pointer items-center justify-between gap-3 border-b border-hairline text-[19px] font-medium tracking-[-0.02em] text-ink transition-colors duration-200 ease-out hover:text-accent-text"
              >
                <span className="flex items-baseline gap-3">
                  <span className="font-mono text-[11px] font-normal text-muted/70">
                    0{index + 1}
                  </span>
                  {link.label}
                </span>
                <ArrowUpRight className="size-4 text-muted transition-colors duration-200 group-hover:text-accent-text" />
              </a>
            ))}
            <a
              href={REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={close}
              className="flex min-h-14 cursor-pointer items-center gap-2.5 border-b border-hairline text-[15px] text-muted transition-colors duration-200 ease-out hover:text-ink"
            >
              <GitHubIcon className="h-4 w-4" />
              GitHub
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </nav>

          <a
            href="#download"
            onClick={close}
            className={cn(buttonVariants({ size: "lg" }), "relative mt-8 w-full")}
          >
            <Download className="size-4" />
            Download for Windows
          </a>
          <p className="relative mt-4 text-center text-xs text-muted">
            v0.0.1 · Windows 10/11 x64 · MIT
          </p>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
