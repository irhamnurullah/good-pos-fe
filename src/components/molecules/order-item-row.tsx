import { formatRupiah } from "@/lib/format"
import { cn } from "@/lib/utils"

export type OrderItem = {
  /** ID baris keranjang (unik per produk + varian). */
  id: string
  name: string
  /** Harga satuan (sudah termasuk tambahan harga varian). */
  price: number
  quantity: number
  note?: string
  discountPercent?: number
  /** ID produk dari API (fallback ke `id` bila kosong). */
  productId?: string
  variantId?: string
  variantName?: string
}

/** "Nama (Varian)" — nama tampilan item keranjang. */
export function orderItemDisplayName(item: Pick<OrderItem, "name" | "variantName">): string {
  return item.variantName ? `${item.name} (${item.variantName})` : item.name
}

/** Subtotal baris setelah diskon item. */
export function orderItemLineTotal(item: Pick<OrderItem, "price" | "quantity" | "discountPercent">) {
  const gross = item.price * item.quantity
  const discount = Math.round((gross * (item.discountPercent ?? 0)) / 100)
  return Math.max(0, gross - discount)
}

export type OrderItemRowProps = {
  item: OrderItem
  onIncrease: (id: string) => void
  onDecrease: (id: string) => void
  onEdit?: (item: OrderItem) => void
  /** Nonaktifkan tombol tambah (mis. stok habis). */
  disableIncrease?: boolean
  className?: string
}

function NoteIcon() {
  return (
    <svg
      className="size-5 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <rect x="5" y="3.5" width="14" height="17" rx="2" />
      <path d="M9 8.5h6M9 12h6M9 15.5h3" />
    </svg>
  )
}

/** Baris item keranjang (Figma: Order Summary › Items). */
export function OrderItemRow({
  item,
  onIncrease,
  onDecrease,
  onEdit,
  disableIncrease = false,
  className,
}: OrderItemRowProps) {
  const displayName = orderItemDisplayName(item)
  const hasDiscount = Boolean(item.discountPercent && item.discountPercent > 0)

  return (
    <div
      className={cn(
        "flex w-full flex-col gap-2 border-b border-border-subtle bg-background px-4 py-2",
        className,
      )}
    >
      <div className="flex items-start gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <p className="text-body font-medium text-foreground">{displayName}</p>
          <div className="flex items-center gap-2">
            <p className="text-body text-subtle">{formatRupiah(item.price)}</p>
            {hasDiscount ? (
              <span className="rounded-input bg-positive-subtle px-1.5 py-0.5 text-caption font-semibold text-positive-foreground">
                -{item.discountPercent}%
              </span>
            ) : null}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => onDecrease(item.id)}
            aria-label={`Kurangi ${displayName}`}
            className="flex size-7 items-center justify-center rounded-control bg-primary-subtle text-primary outline-none hover:brightness-95 focus-visible:ring-2 focus-visible:ring-primary/30"
          >
            <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden>
              <path d="M5 12h14" />
            </svg>
          </button>
          <span className="w-9 text-center text-action font-semibold text-foreground" aria-label="Jumlah">
            {item.quantity}
          </span>
          <button
            type="button"
            onClick={() => onIncrease(item.id)}
            aria-label={`Tambah ${displayName}`}
            disabled={disableIncrease}
            className="flex size-7 items-center justify-center rounded-control bg-primary text-primary-foreground outline-none hover:brightness-95 focus-visible:ring-2 focus-visible:ring-primary/30 disabled:opacity-40"
          >
            <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden>
              <path d="M12 5v14M5 12h14" />
            </svg>
          </button>
        </div>
      </div>

      <button
        type="button"
        onClick={() => onEdit?.(item)}
        disabled={!onEdit}
        aria-label={item.note ? `Ubah catatan ${displayName}` : `Tambahkan catatan ${displayName}`}
        className="flex h-9 w-full items-center gap-2 text-left text-subtle outline-none disabled:cursor-default focus-visible:ring-2 focus-visible:ring-primary/30 rounded-input"
      >
        <NoteIcon />
        <span className={cn("line-clamp-1 text-body", item.note ? "text-subtle" : "text-muted")}>
          {item.note || "Tambahkan catatan"}
        </span>
      </button>
    </div>
  )
}
