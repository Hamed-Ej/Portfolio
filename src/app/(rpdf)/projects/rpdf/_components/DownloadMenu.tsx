"use client";

import {
  ChevronDown,
  Download,
  ExternalLink,
  FileCode2,
  FileText,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import { Fragment } from "react";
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

type DownloadLink = {
  href: string;
  icon: LucideIcon;
  title: string;
  meta: string;
  highlighted?: boolean;
  metaLtr?: boolean;
  separated?: boolean;
};

export function DownloadMenu({ copy }: { copy: RpdfCopy }) {
  const { downloadMenu } = copy;
  const links: DownloadLink[] = [
    {
      href: INSTALLER.url,
      icon: Download,
      title: downloadMenu.installer,
      meta: downloadMenu.installerMeta,
      highlighted: true,
      metaLtr: true,
    },
    {
      href: STANDALONE.url,
      icon: FileCode2,
      title: downloadMenu.standalone,
      meta: downloadMenu.standaloneMeta,
      metaLtr: true,
    },
    {
      href: CHECKSUMS_URL,
      icon: ShieldCheck,
      title: downloadMenu.checksums,
      meta: downloadMenu.checksumsMeta,
      separated: true,
    },
    {
      href: RELEASE_NOTES_URL,
      icon: FileText,
      title: downloadMenu.notes,
      meta: downloadMenu.notesMeta,
    },
    {
      href: LATEST_RELEASE_URL,
      icon: ExternalLink,
      title: downloadMenu.latest,
      meta: downloadMenu.latestMeta,
    },
  ];

  return (
    <div className="rp-split-btn w-full sm:w-auto">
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
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <Fragment key={link.href}>
                {link.separated ? <DropdownMenuSeparator /> : null}
                <DropdownMenuLinkItem
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="items-start py-2.5"
                >
                  <span className={link.highlighted ? "rp-menu-icon rp-menu-icon-accent" : "rp-menu-icon"}>
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-medium">{link.title}</span>
                    <span
                      className={
                        link.metaLtr
                          ? "rp-download-menu-meta mt-0.5 block text-xs leading-relaxed text-muted-foreground"
                          : "mt-0.5 block text-xs leading-relaxed text-muted-foreground"
                      }
                      dir={link.metaLtr ? "ltr" : undefined}
                    >
                      {link.meta}
                    </span>
                  </span>
                </DropdownMenuLinkItem>
              </Fragment>
            );
          })}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
