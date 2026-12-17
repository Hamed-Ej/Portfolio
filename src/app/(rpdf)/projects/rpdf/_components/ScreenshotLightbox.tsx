"use client";

import Image from "next/image";
import { Dialog } from "@base-ui/react/dialog";
import { SCREENSHOT_ALT } from "../_lib/release";
import { CloseIcon, FullscreenIcon } from "./icons";

export function ScreenshotLightbox() {
  return (
    <Dialog.Root>
      <Dialog.Trigger className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-[7px] border border-hairline px-3 text-xs font-medium text-ink transition-colors duration-150 hover:bg-surface">
        <FullscreenIcon className="h-4 w-4 text-muted" />
        View full size
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/75 transition-opacity duration-150 ease-out data-ending-style:opacity-0 data-starting-style:opacity-0 supports-[-webkit-touch-callout:none]:absolute" />
        <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 flex w-[min(1400px,calc(100vw-24px))] -translate-x-1/2 -translate-y-1/2 flex-col gap-3 rounded-panel border border-hairline bg-titlebar p-3 text-ink transition-opacity duration-150 ease-out data-ending-style:opacity-0 data-starting-style:opacity-0 sm:p-4">
          <div className="flex items-center justify-between gap-4">
            <Dialog.Title className="text-sm font-medium">
              rPDF v0.0.1 screenshot
            </Dialog.Title>
            <Dialog.Close
              aria-label="Close screenshot"
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-[7px] border border-hairline text-ink transition-colors duration-150 hover:bg-surface"
            >
              <CloseIcon className="h-4 w-4" />
            </Dialog.Close>
          </div>
          <Dialog.Description className="sr-only">
            Full-size view of the rPDF v0.0.1 window reading the QOI specification.
          </Dialog.Description>
          <div className="max-h-[78vh] overflow-auto overscroll-contain rounded-page border border-hairline bg-canvas">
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
