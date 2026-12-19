"use client";

import { ChevronDown, Download, ExternalLink, FileCode2, FileText, ShieldCheck } from "lucide-react";
import { Button } from "./ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLinkItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import {
  CHECKSUMS_URL,
  INSTALLER,
  LATEST_RELEASE_URL,
  RELEASE_NOTES_URL,
  STANDALONE,
} from "../_lib/release";
import type { RpdfCopy } from "../_lib/content";
import { cn } from "@/lib/utils";

export function DownloadMenu({
  copy,
  className,
}: {
  copy: RpdfCopy;
  className?: string;
}) {
  return (
    <div className={cn("rp-split-btn", className)}>
      <Button asChild size="lg" className="rp-split-main">
        <a href={INSTALLER.url} target="_blank" rel="noopener noreferrer">
          <Download className="size-[18px]" aria-hidden="true" />
          {copy.hero.download}
          <span className="sr-only">{copy.meta.newTab}</span>
        </a>
      </Button>

      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              size="lg"
              aria-label={copy.hero.downloadMenuLabel}
              className="rp-split-trigger"
            />
          }
        >
          <ChevronDown className="size-4" aria-hidden="true" />
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="start"
          sideOffset={10}
          className="w-[min(21rem,calc(100vw-1.5rem))] p-2"
        >
          <DropdownMenuLinkItem
            href={INSTALLER.url}
            target="_blank"
            rel="noopener noreferrer"
            className="items-start py-2.5"
          >
            <span className="rp-menu-icon rp-menu-icon-accent">
              <Download className="size-4" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block font-medium">{copy.downloadMenu.installer}</span>
              <span
                className="rp-download-menu-meta mt-0.5 block text-xs leading-relaxed text-muted-foreground"
                dir="ltr"
              >
                {copy.downloadMenu.installerMeta}
              </span>
            </span>
          </DropdownMenuLinkItem>

          <DropdownMenuLinkItem
            href={STANDALONE.url}
            target="_blank"
            rel="noopener noreferrer"
            className="items-start py-2.5"
          >
            <span className="rp-menu-icon">
              <FileCode2 className="size-4" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block font-medium">{copy.downloadMenu.standalone}</span>
              <span
                className="rp-download-menu-meta mt-0.5 block text-xs leading-relaxed text-muted-foreground"
                dir="ltr"
              >
                {copy.downloadMenu.standaloneMeta}
              </span>
            </span>
          </DropdownMenuLinkItem>

          <DropdownMenuSeparator />

          <DropdownMenuLinkItem
            href={CHECKSUMS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="items-start py-2.5"
          >
            <span className="rp-menu-icon">
              <ShieldCheck className="size-4" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block font-medium">{copy.downloadMenu.checksums}</span>
              <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                {copy.downloadMenu.checksumsMeta}
              </span>
            </span>
          </DropdownMenuLinkItem>

          <DropdownMenuLinkItem
            href={RELEASE_NOTES_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="items-start py-2.5"
          >
            <span className="rp-menu-icon">
              <FileText className="size-4" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block font-medium">{copy.downloadMenu.notes}</span>
              <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                {copy.downloadMenu.notesMeta}
              </span>
            </span>
          </DropdownMenuLinkItem>

          <DropdownMenuLinkItem
            href={LATEST_RELEASE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="items-start py-2.5"
          >
            <span className="rp-menu-icon">
              <ExternalLink className="size-4" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block font-medium">{copy.downloadMenu.latest}</span>
              <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                {copy.downloadMenu.latestMeta}
              </span>
            </span>
          </DropdownMenuLinkItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
