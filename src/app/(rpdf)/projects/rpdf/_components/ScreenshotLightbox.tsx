"use client";

import Image from "next/image";
import { useDirection } from "@base-ui/react/direction-provider";
import { Dialog } from "@base-ui/react/dialog";
import { Maximize2, X } from "lucide-react";
import type { RpdfCopy } from "../_lib/content";

export function ScreenshotLightbox({ copy }: { copy: RpdfCopy }) {
  const { hero } = copy;

  const dir = useDirection();

  return (
    <Dialog.Root>
      <Dialog.Trigger className="rp-frame-action">
        <Maximize2 className="size-3.5" aria-hidden="true" />
        {hero.viewFullSize}
      </Dialog.Trigger>
      <Dialog.Portal dir={dir}>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm transition-opacity duration-200 ease-out data-ending-style:opacity-0 data-starting-style:opacity-0 supports-[-webkit-touch-callout:none]:absolute" />
        <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 flex w-[min(1400px,calc(100vw-24px))] -translate-x-1/2 -translate-y-1/2 flex-col gap-3 rounded-[22px] border border-border-strong bg-surface p-3 text-foreground shadow-[0_40px_120px_-20px_rgba(0,0,0,0.9)] transition-opacity duration-200 ease-out data-ending-style:opacity-0 data-starting-style:opacity-0 sm:p-4">
          <div className="flex items-center justify-between gap-4">
            <Dialog.Title className="flex items-center gap-2.5 text-sm font-medium">
              <span className="size-2 rounded-full bg-brand" aria-hidden="true" />
              {hero.lightboxTitle}
            </Dialog.Title>
            <Dialog.Close
              aria-label={hero.closeScreenshot}
              className="inline-flex size-10 cursor-pointer items-center justify-center rounded-full border border-border-strong text-foreground transition-colors duration-200 ease-out hover:bg-surface-2"
            >
              <X className="size-4" aria-hidden="true" />
            </Dialog.Close>
          </div>
          <Dialog.Description className="sr-only">{hero.lightboxDescription}</Dialog.Description>
          <div
            data-lenis-prevent
            className="max-h-[78vh] overflow-auto overscroll-contain rounded-[14px] border border-border bg-background-deep"
          >
            <Image
              src="/projects/rpdf/screenshot.png"
              alt={hero.figureAlt}
              width={1360}
              height={850}
              sizes="(max-width: 640px) 1080px, 92vw"
              className="block h-auto w-[1080px] max-w-none sm:w-full"
            />
            <Image
              src="/projects/rpdf/commands.png"
              alt={hero.galleryCommandsAlt}
              width={1280}
              height={800}
              sizes="(max-width: 640px) 1080px, 92vw"
              className="mt-3 block h-auto w-[1080px] max-w-none rounded-[10px] border border-border sm:w-full"
            />
            <Image
              src="/projects/rpdf/theme-preview.png"
              alt={hero.galleryThemeAlt}
              width={1280}
              height={800}
              sizes="(max-width: 640px) 1080px, 92vw"
              className="mt-3 block h-auto w-[1080px] max-w-none rounded-[10px] border border-border sm:w-full"
            />
            <Image
              src="/projects/rpdf/light.png"
              alt={hero.galleryLightAlt}
              width={1280}
              height={800}
              sizes="(max-width: 640px) 1080px, 92vw"
              className="mt-3 block h-auto w-[1080px] max-w-none rounded-[10px] border border-border sm:w-full"
            />
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
