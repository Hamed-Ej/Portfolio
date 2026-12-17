"use client";

import Image from "next/image";
import { Dialog } from "@base-ui/react/dialog";
import { Maximize2, X } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { SCREENSHOT_ALT } from "../_lib/release";

export function ScreenshotLightbox() {
  return (
    <Dialog.Root>
      <Dialog.Trigger
        className={cn(
          buttonVariants({ variant: "outline", size: "sm" }),
          "h-10 shrink-0 gap-2 px-4 text-[13px]",
        )}
      >
        <Maximize2 className="size-3.5 text-accent-text" />
        View full size
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm transition-opacity duration-200 ease-out data-ending-style:opacity-0 data-starting-style:opacity-0 supports-[-webkit-touch-callout:none]:absolute" />
        <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 flex w-[min(1400px,calc(100vw-24px))] -translate-x-1/2 -translate-y-1/2 flex-col gap-3 rounded-card border border-hairline-strong bg-[#0f0d0b]/95 p-3 text-ink shadow-[0_40px_120px_-20px_rgba(0,0,0,0.9)] backdrop-blur-xl transition-opacity duration-200 ease-out data-ending-style:opacity-0 data-starting-style:opacity-0 sm:p-4">
          <div className="flex items-center justify-between gap-4">
            <Dialog.Title className="flex items-center gap-2.5 text-sm font-medium">
              <span className="size-2 rounded-full bg-accent" aria-hidden="true" />
              rPDF v0.0.1 — application preview
            </Dialog.Title>
            <Dialog.Close
              aria-label="Close screenshot"
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-hairline-strong text-ink transition-colors duration-200 ease-out hover:bg-white/[0.06]"
            >
              <X className="size-4" />
            </Dialog.Close>
          </div>
          <Dialog.Description className="sr-only">
            Full-size view of rPDF v0.0.1 displaying the QOI specification.
          </Dialog.Description>
          <div className="max-h-[78vh] overflow-auto overscroll-contain rounded-xl border border-hairline bg-canvas">
            <Image
              src="/projects/rpdf/screenshot.png"
              alt={SCREENSHOT_ALT}
              width={1360}
              height={850}
              sizes="(max-width: 640px) 1080px, 92vw"
              className="block h-auto w-[1080px] max-w-none sm:w-full"
            />
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
