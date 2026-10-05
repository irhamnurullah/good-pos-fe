import type { HTMLAttributes } from "react"
import { cn } from "@/lib/utils"

export type MenuCardProps = HTMLAttributes<HTMLButtonElement> & {
  id?: string
  name: string
  price: string
  imageSrc?: string
  category?: string
  onSelect?: () => void
}

export function MenuCard({
  name,
  price,
  imageSrc = "/assets/kasir/matcha.png",
  className,
  onSelect,
  ...props
}: MenuCardProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        "group flex w-[174px] flex-col overflow-hidden rounded-control border border-border-subtle bg-background text-left shadow-[0px_4px_8px_0px_var(--shadow)] transition-all hover:scale-[1.02] hover:shadow-md focus-visible:ring-2 focus-visible:ring-primary/40 outline-none",
        className,
      )}
      {...props}
    >
      <div className="relative h-[108px] w-full shrink-0 overflow-hidden bg-surface">
        <img
          src={imageSrc}
          alt={name}
          className="size-full object-cover transition-transform duration-200 group-hover:scale-105"
        />
      </div>
      <div className="flex h-[92px] w-full flex-col justify-between p-3">
        <p className="line-clamp-2 text-body font-medium text-foreground" title={name}>
          {name}
        </p>
        <p className="text-body font-normal text-foreground">{price}</p>
      </div>
    </button>
  )
}
