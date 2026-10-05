import { cn } from "@/lib/utils"

export type OrderEmptyStateProps = {
  className?: string
}

export function OrderEmptyState({ className }: OrderEmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-1 flex-col items-center justify-center gap-2 p-6 text-center select-none",
        className,
      )}
    >
      <div className="relative mb-2 h-20 w-[110px]">
        <img
          src="/assets/kasir/empty-cart.svg"
          alt="Keranjang kosong"
          className="size-full object-contain"
        />
      </div>
      <p className="text-action font-semibold text-foreground">Keranjang masih kosong</p>
      <p className="text-body text-subtle">Tambah produk untuk membuat pesanan.</p>
    </div>
  )
}
