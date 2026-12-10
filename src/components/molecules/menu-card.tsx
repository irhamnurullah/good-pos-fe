import type { HTMLAttributes } from "react"
import { cn } from "@/lib/utils"

export type MenuCardProps = HTMLAttributes<HTMLButtonElement> & {
  id?: string
  name: string
  price: string
  imageSrc?: string
  category?: string
  /** Stok habis: kartu redup, label "Habis", tidak bisa dipilih. */
  soldOut?: boolean
  /** Keterangan kecil di bawah harga (mis. "3 varian"). */
  caption?: string
  onSelect?: () => void
}

export function MenuCard({
  name,
  price,
  imageSrc = "/assets/kasir/matcha.png",
  soldOut = false,
  caption,
  className,
  onSelect,
  ...props
}: MenuCardProps) {
  return (
    <button
      type="button"
      onClick={soldOut ? undefined : onSelect}
      disabled={soldOut}
      aria-disabled={soldOut || undefined}
      className={cn(
        "group flex w-[174px] flex-col overflow-hidden rounded-control border border-border-subtle bg-background text-left shadow-[0px_4px_8px_0px_var(--shadow)] transition-all outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
        soldOut ? "cursor-not-allowed" : "hover:scale-[1.02] hover:shadow-md",
        className,
      )}
      {...props}
    >
      <div className="relative h-[108px] w-full shrink-0 overflow-hidden rounded-input bg-surface">
        <img
          src={imageSrc}
          alt={name}
          className={cn(
            "size-full object-cover transition-transform duration-200",
            soldOut ? "opacity-40 grayscale" : "group-hover:scale-105",
          )}
        />
        {soldOut && (
          <span className="absolute top-2 left-2 rounded-pill border border-danger bg-danger-subtle px-2 py-0.5 text-caption font-semibold text-danger-foreground">
            Habis
          </span>
        )}
      </div>
      <div className="flex h-[92px] w-full flex-col justify-between gap-2 p-3">
        <p
          className={cn("line-clamp-2 text-body font-medium", soldOut ? "text-muted" : "text-foreground")}
          title={name}
        >
          {name}
        </p>
        <div className="flex items-center justify-between gap-1">
          <p className={cn("text-body font-normal", soldOut ? "text-muted" : "text-foreground")}>{price}</p>
          {caption ? <span className="truncate text-caption text-subtle">{caption}</span> : null}
        </div>
      </div>
    </button>
  )
}
