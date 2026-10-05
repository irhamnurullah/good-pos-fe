import type { HTMLAttributes, ReactNode } from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const avatarVariants = cva(
  "inline-flex shrink-0 items-center justify-center font-semibold text-primary-foreground select-none",
  {
    variants: {
      shape: {
        circle: "rounded-full",
        rounded: "rounded-control",
      },
      size: {
        small: "size-8 text-caption",
        medium: "size-9 text-body",
      },
      variant: {
        brand: "bg-primary text-primary-foreground",
        subtle: "bg-primary-subtle text-primary",
      },
    },
    defaultVariants: {
      shape: "circle",
      size: "small",
      variant: "brand",
    },
  },
)

export type AvatarProps = HTMLAttributes<HTMLDivElement> &
  VariantProps<typeof avatarVariants> & {
    children?: ReactNode
  }

export function Avatar({ className, shape, size, variant, children, ...props }: AvatarProps) {
  return (
    <div className={cn(avatarVariants({ shape, size, variant }), className)} {...props}>
      {children}
    </div>
  )
}
