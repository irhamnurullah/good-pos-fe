import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

export type OrderEmptyStateProps = {
  title?: string
  description?: string
  /** Aksi opsional di bawah teks (mis. tombol "Tambah Produk"). */
  action?: ReactNode
  className?: string
}

/** Ilustrasi mangkuk kosong + judul + deskripsi (Figma: No Data / Not Found / keranjang kosong). */
export function OrderEmptyState({
  title = "Keranjang masih kosong",
  description = "Tambah produk untuk membuat pesanan.",
  action,
  className,
}: OrderEmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-1 flex-col items-center justify-center gap-2 p-6 text-center select-none",
        className,
      )}
    >
      <div className="relative mb-2 h-20 w-[110px]">
        <img src="/assets/kasir/empty-cart.svg" alt="" aria-hidden className="size-full object-contain" />
      </div>
      <p className="text-action font-semibold text-foreground">{title}</p>
      <p className="text-body text-subtle">{description}</p>
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  )
}
