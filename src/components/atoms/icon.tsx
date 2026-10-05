import type { SVGProps } from "react"
import { cn } from "@/lib/utils"

const icons = {
  dashboard: (
    <>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
    </>
  ),
  cashier: (
    <>
      <rect x="4" y="5" width="16" height="11" rx="2" />
      <path d="M8 19h8M12 16v3" />
    </>
  ),
  orders: (
    <>
      <path d="M8 6h11M8 12h11M8 18h11" />
      <path d="M4.5 6h.01M4.5 12h.01M4.5 18h.01" />
    </>
  ),
  inventory: (
    <>
      <path d="M4 8l8-4 8 4-8 4-8-4z" />
      <path d="M4 8v8l8 4 8-4V8" />
      <path d="M12 12v8" />
    </>
  ),
  receipt: (
    <>
      <path d="M7 3.5h10v17l-2-1.5-2 1.5-2-1.5-2 1.5-2-1.5V3.5z" />
      <path d="M9 8h6M9 12h6" />
    </>
  ),
  report: (
    <>
      <path d="M5 19V10M10 19V5M15 19v-6M20 19V8" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="6" />
      <path d="M16 16l4 4" />
    </>
  ),
  notifications: (
    <>
      <path d="M6 16V10a6 6 0 1 1 12 0v6l1.5 2h-15z" />
      <path d="M10 19a2 2 0 0 0 4 0" />
    </>
  ),
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
} as const

export type IconName = keyof typeof icons

type IconProps = SVGProps<SVGSVGElement> & {
  name: IconName
}

export function Icon({ name, className, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={cn("size-6", className)}
      {...props}
    >
      {icons[name]}
    </svg>
  )
}
