import { cn } from "@/lib/utils"

export type StatTileProps = {
  label: string
  value: string
  /** `highlight` = kartu "Total diterima" (latar info). */
  variant?: "default" | "highlight"
  className?: string
}

/** Kotak ringkasan angka (Subtotal produk, Pajak, Total diterima, …) sesuai Figma Laporan. */
export function StatTile({ label, value, variant = "default", className }: StatTileProps) {
  const highlight = variant === "highlight"
  return (
    <div
      data-variant={variant}
      className={cn(
        "flex min-w-0 flex-col gap-1 rounded-input px-4 py-3",
        highlight ? "bg-info-subtle" : "bg-surface-alt",
        className,
      )}
    >
      <span className={cn("text-caption", highlight ? "text-info-foreground" : "text-subtle")}>
        {label}
      </span>
      <span
        className={cn(
          "truncate text-action font-semibold",
          highlight ? "text-info-foreground" : "text-foreground",
        )}
      >
        {value}
      </span>
    </div>
  )
}
