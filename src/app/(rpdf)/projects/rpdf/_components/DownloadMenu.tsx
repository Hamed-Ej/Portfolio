"use client";

import { Menu } from "@base-ui/react/menu";
import {
  Download,
  ExternalLink,
  FileCode2,
  FileText,
  ShieldCheck,
} from "lucide-react";
import {
  CHECKSUMS_URL,
  INSTALLER,
  LATEST_RELEASE_URL,
  RELEASE_NOTES_URL,
  STANDALONE,
} from "../_lib/release";
import { ChevronDownIcon } from "./icons";
import { cn } from "@/lib/utils";

const itemClass =
  "flex cursor-default select-none items-start gap-3 rounded-xl px-3 py-2.5 text-sm outline-none transition-colors duration-200 ease-out data-highlighted:bg-white/[0.06]";
const metaClass = "mt-0.5 block text-xs leading-relaxed text-muted";

export function DownloadMenu({
  align = "start",
  className,
}: {
  align?: "start" | "end";
  className?: string;
}) {
  return (
    <Menu.Root>
      <div
        className={cn(
          "group relative inline-flex items-stretch rounded-full shadow-[0_12px_40px_-12px_rgba(255,122,26,0.7)]",
          className,
        )}
      >
        <a
          href={INSTALLER.url}
          target="_blank"
          rel="noopener noreferrer"
          className="relative inline-flex h-12 flex-1 items-center justify-center gap-2 overflow-hidden rounded-l-full bg-accent pr-4 pl-5 text-[15px] font-medium text-on-accent transition-colors duration-200 ease-out hover:bg-accent-hover active:bg-accent-active sm:flex-none sm:pl-6"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-1/3 animate-shine bg-white/25 blur-md"
          />
          <Download className="size-[17px]" />
          Download for Windows
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
        <Menu.Trigger
          aria-label="More download options"
          className="inline-flex h-12 w-11 cursor-pointer items-center justify-center rounded-r-full border-l border-on-accent/20 bg-accent text-on-accent transition-colors duration-200 ease-out hover:bg-accent-hover active:bg-accent-active"
        >
          <ChevronDownIcon className="h-4 w-4" />
        </Menu.Trigger>
      </div>
      <Menu.Portal>
        <Menu.Positioner className="z-50 outline-none" sideOffset={10} align={align}>
          <Menu.Popup className="w-[min(21rem,calc(100vw-2rem))] rounded-card border border-hairline-strong bg-toolbar/95 p-2 text-ink shadow-[0_28px_90px_-16px_rgba(0,0,0,0.85)] outline-none backdrop-blur-xl">
            <Menu.LinkItem
              href={INSTALLER.url}
              target="_blank"
              rel="noopener noreferrer"
              className={itemClass}
            >
              <span className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-accent/25 bg-accent-dim/60 text-accent-text">
                <Download className="size-4" />
              </span>
              <span>
                <span className="block font-medium text-ink">Windows installer</span>
                <span className={metaClass}>
                  {INSTALLER.name}, {INSTALLER.size}, no admin prompt
                </span>
              </span>
            </Menu.LinkItem>
            <Menu.LinkItem
              href={STANDALONE.url}
              target="_blank"
              rel="noopener noreferrer"
              className={itemClass}
            >
              <span className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-hairline bg-white/[0.04] text-muted">
                <FileCode2 className="size-4" />
              </span>
              <span>
                <span className="block font-medium text-ink">Standalone executable</span>
                <span className={metaClass}>
                  {STANDALONE.name}, {STANDALONE.size}
                </span>
              </span>
            </Menu.LinkItem>
            <Menu.Separator className="my-1.5 h-px bg-white/[0.07]" />
            <Menu.LinkItem
              href={CHECKSUMS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={itemClass}
            >
              <span className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-hairline bg-white/[0.04] text-muted">
                <ShieldCheck className="size-4" />
              </span>
              <span>
                <span className="block font-medium text-ink">SHA-256 checksums</span>
                <span className={metaClass}>SHA256SUMS.txt</span>
              </span>
            </Menu.LinkItem>
            <Menu.LinkItem
              href={RELEASE_NOTES_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={itemClass}
            >
              <span className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-hairline bg-white/[0.04] text-muted">
                <FileText className="size-4" />
              </span>
              <span>
                <span className="block font-medium text-ink">Release notes</span>
                <span className={metaClass}>rPDF v0.0.1</span>
              </span>
            </Menu.LinkItem>
            <Menu.LinkItem
              href={LATEST_RELEASE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={itemClass}
            >
              <span className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-hairline bg-white/[0.04] text-muted">
                <ExternalLink className="size-4" />
              </span>
              <span>
                <span className="block font-medium text-ink">Latest release</span>
                <span className={metaClass}>On GitHub</span>
              </span>
            </Menu.LinkItem>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
