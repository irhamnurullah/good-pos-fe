import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import type { ButtonHTMLAttributes } from "react"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-control border border-transparent font-semibold whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary/30 disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-5",
  {
    variants: {
      variant: {
        primary: "bg-primary text-primary-foreground hover:brightness-95 active:brightness-90",
        secondary: "border-primary bg-background text-primary hover:bg-primary-subtle",
        tertiary: "border-border bg-background text-foreground hover:bg-surface",
        link: "rounded-none text-primary hover:underline",
        "link-neutral": "rounded-none text-foreground hover:underline",
      },
      size: {
        xsmall: "h-8 px-2 text-caption",
        small: "h-9 px-3 text-body",
        default: "h-11 px-4 text-action",
        large: "h-12 px-4 text-action",
      },
      iconOnly: {
        true: "px-0",
        false: "",
      },
    },
    compoundVariants: [
      { variant: "link", class: "h-auto px-0" },
      { variant: "link-neutral", class: "h-auto px-0" },
      { iconOnly: true, size: "xsmall", class: "w-8" },
      { iconOnly: true, size: "small", class: "w-9" },
      { iconOnly: true, size: "default", class: "w-11" },
      { iconOnly: true, size: "large", class: "w-12" },
    ],
    defaultVariants: {
      variant: "primary",
      size: "default",
      iconOnly: false,
    },
  },
)

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }

export function Button({
  className,
  variant,
  size,
  iconOnly,
  asChild = false,
  type = "button",
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      type={asChild ? undefined : type}
      className={cn(buttonVariants({ variant, size, iconOnly }), className)}
      {...props}
    />
  )
}
