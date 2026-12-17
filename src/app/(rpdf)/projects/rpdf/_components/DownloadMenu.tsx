"use client";

import { Menu } from "@base-ui/react/menu";
import {
  CHECKSUMS_URL,
  INSTALLER,
  LATEST_RELEASE_URL,
  RELEASE_NOTES_URL,
  STANDALONE,
} from "../_lib/release";
import { ChevronDownIcon } from "./icons";

const itemClass =
  "flex cursor-default select-none flex-col gap-0.5 rounded-[6px] px-3 py-2 text-sm outline-none transition-colors duration-150 data-highlighted:bg-surface";
const metaClass = "text-xs text-muted";

export function DownloadMenu({ align = "start" }: { align?: "start" | "end" }) {
  return (
    <Menu.Root>
      <div className="inline-flex items-stretch rounded-control">
        <a
          href={INSTALLER.url}
          className="rpdf-btn rpdf-btn-primary rounded-r-none pr-4 pl-5"
        >
          Download for Windows
        </a>
        <Menu.Trigger
          aria-label="More download options"
          className="inline-flex min-h-11 w-11 cursor-pointer items-center justify-center rounded-control rounded-l-none border-l border-on-accent/25 bg-accent text-on-accent transition-colors duration-150 hover:bg-accent-hover active:bg-accent-active"
        >
          <ChevronDownIcon className="h-4 w-4" />
        </Menu.Trigger>
      </div>
      <Menu.Portal>
        <Menu.Positioner className="z-50 outline-none" sideOffset={8} align={align}>
          <Menu.Popup className="w-[min(20rem,calc(100vw-2rem))] rounded-panel border border-hairline bg-titlebar p-1.5 text-ink outline-none">
            <Menu.LinkItem
              href={INSTALLER.url}
              target="_blank"
              rel="noopener noreferrer"
              className={itemClass}
            >
              <span className="text-ink">Windows installer</span>
              <span className={metaClass}>
                {INSTALLER.name}, {INSTALLER.size}, no admin prompt
              </span>
            </Menu.LinkItem>
            <Menu.LinkItem
              href={STANDALONE.url}
              target="_blank"
              rel="noopener noreferrer"
              className={itemClass}
            >
              <span className="text-ink">Standalone executable</span>
              <span className={metaClass}>
                {STANDALONE.name}, {STANDALONE.size}
              </span>
            </Menu.LinkItem>
            <Menu.Separator className="my-1 h-px bg-hairline" />
            <Menu.LinkItem
              href={CHECKSUMS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={itemClass}
            >
              <span className="text-ink">SHA-256 checksums</span>
              <span className={metaClass}>SHA256SUMS.txt</span>
            </Menu.LinkItem>
            <Menu.LinkItem
              href={RELEASE_NOTES_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={itemClass}
            >
              <span className="text-ink">Release notes</span>
              <span className={metaClass}>rPDF v0.0.1</span>
            </Menu.LinkItem>
            <Menu.LinkItem
              href={LATEST_RELEASE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={itemClass}
            >
              <span className="text-ink">Latest release</span>
              <span className={metaClass}>On GitHub</span>
            </Menu.LinkItem>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
