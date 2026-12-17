import * as React from "react"
import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-11 w-full min-w-0 rounded-xl border border-hairline bg-titlebar px-3 text-sm text-ink transition-[border-color,background-color] duration-200 ease-out outline-none placeholder:text-muted hover:border-hairline-strong focus-visible:border-accent/70 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
}

export { Input }
