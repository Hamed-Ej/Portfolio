"use client";

import { Dialog } from "@base-ui/react/dialog";
import { REPO_URL } from "../_lib/release";
import { CloseIcon, GitHubIcon, MenuIcon } from "./icons";

const links = [
  { href: "#features", label: "Features" },
  { href: "#deep-dives", label: "Inside rPDF" },
  { href: "#performance", label: "Performance" },
  { href: "#shortcuts", label: "Shortcuts" },
  { href: "#download", label: "Download" },
];

export function MobileNav() {
  return (
    <Dialog.Root>
      <Dialog.Trigger
        aria-label="Open menu"
        className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-control border border-hairline text-ink transition-colors duration-150 hover:bg-surface md:hidden"
      >
        <MenuIcon className="h-5 w-5" />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/60 transition-opacity duration-150 ease-out data-ending-style:opacity-0 data-starting-style:opacity-0 supports-[-webkit-touch-callout:none]:absolute" />
        <Dialog.Popup className="fixed inset-y-0 right-0 z-50 flex w-[min(20rem,86vw)] flex-col overflow-y-auto border-l border-hairline bg-sidebar p-6 text-ink transition-opacity duration-150 ease-out data-ending-style:opacity-0 data-starting-style:opacity-0">
          <div className="flex items-center justify-between gap-4">
            <Dialog.Title className="text-base font-medium">Menu</Dialog.Title>
            <Dialog.Close
              aria-label="Close menu"
              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-control border border-hairline text-ink transition-colors duration-150 hover:bg-surface"
            >
              <CloseIcon className="h-5 w-5" />
            </Dialog.Close>
          </div>

          <nav aria-label="Mobile" className="mt-6 flex flex-col">
            {links.map((link) => (
              <Dialog.Close
                key={link.href}
                render={<a href={link.href} />}
                className="flex min-h-12 cursor-pointer items-center border-b border-hairline text-base text-ink transition-colors duration-150 hover:text-accent-text"
              >
                {link.label}
              </Dialog.Close>
            ))}
            <Dialog.Close
              render={<a href={REPO_URL} target="_blank" rel="noopener noreferrer" />}
              className="flex min-h-12 cursor-pointer items-center gap-2 border-b border-hairline text-base text-muted transition-colors duration-150 hover:text-ink"
            >
              <GitHubIcon className="h-4 w-4" />
              GitHub
            </Dialog.Close>
          </nav>

          <Dialog.Close
            render={<a href="#download" />}
            className="rpdf-btn rpdf-btn-primary mt-6 w-full cursor-pointer"
          >
            Download for Windows
          </Dialog.Close>
          <p className="mt-4 text-xs text-muted">v0.0.1 · Windows 10/11 x64 · MIT</p>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
