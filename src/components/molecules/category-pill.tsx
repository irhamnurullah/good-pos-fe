import type { ButtonHTMLAttributes } from "react"
import { cn } from "@/lib/utils"

export type CategoryPillProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  label: string
  active?: boolean
}

export function CategoryPill({ label, active = false, className, ...props }: CategoryPillProps) {
  return (
    <button
      type="button"
      className={cn(
        "flex h-12 shrink-0 items-center justify-center rounded-control border px-3 py-2 text-body transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary/30",
        active
          ? "border-primary bg-primary-subtle font-semibold text-primary"
          : "border-border bg-background font-normal text-foreground hover:bg-surface",
        className,
      )}
      {...props}
    >
      {label}
    </button>
  )
}
