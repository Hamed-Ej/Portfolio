"use client";

import * as React from "react";
import { useDirection } from "@base-ui/react/direction-provider";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { cn } from "@/lib/utils";

const Sheet = DialogPrimitive.Root;
const SheetTrigger = DialogPrimitive.Trigger;
const SheetClose = DialogPrimitive.Close;
const SheetTitle = DialogPrimitive.Title;
const SheetDescription = DialogPrimitive.Description;

function SheetContent({
  className,
  children,
  side = "right",
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Popup> & {
  side?: "left" | "right";
}) {
  const dir = useDirection();

  return (
    <DialogPrimitive.Portal dir={dir}>
      <DialogPrimitive.Backdrop
        data-slot="sheet-backdrop"
        className="fixed inset-0 z-[90] bg-black/55 transition-opacity duration-300 ease-out data-ending-style:opacity-0 data-starting-style:opacity-0"
      />
      <DialogPrimitive.Popup
        data-slot="sheet-content"
        className={cn(
          "fixed inset-y-0 z-[100] flex h-full w-[min(23rem,90vw)] flex-col border-border bg-background p-6 text-foreground shadow-[0_0_70px_-10px_rgba(0,0,0,0.65)] outline-none transition-transform duration-300 ease-out",
          side === "right"
            ? "right-0 border-l data-ending-style:translate-x-full data-starting-style:translate-x-full"
            : "left-0 border-r data-ending-style:-translate-x-full data-starting-style:-translate-x-full",
          className,
        )}
        {...props}
      >
        {children}
      </DialogPrimitive.Popup>
    </DialogPrimitive.Portal>
  );
}

export {
  Sheet,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetTitle,
  SheetDescription,
};
