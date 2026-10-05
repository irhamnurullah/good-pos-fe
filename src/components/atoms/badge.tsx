import type { HTMLAttributes, ReactNode } from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center gap-2 rounded-control font-medium whitespace-nowrap transition-colors",
  {
    variants: {
      variant: {
        positive: "border border-positive bg-positive-subtle text-caption text-positive-foreground",
        brand: "bg-primary text-caption font-semibold text-primary-foreground",
        neutral: "border border-border bg-surface text-caption text-foreground",
      },
      size: {
        small: "h-6 px-2 py-0.5 rounded-[900px]",
        default: "h-9 px-3 py-2 rounded-control",
      },
    },
    defaultVariants: {
      variant: "neutral",
      size: "default",
    },
  },
)

export type BadgeProps = HTMLAttributes<HTMLDivElement> &
  VariantProps<typeof badgeVariants> & {
    children: ReactNode
  }

export function Badge({ className, variant, size, children, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant, size }), className)} {...props}>
      {children}
    </div>
  )
}
