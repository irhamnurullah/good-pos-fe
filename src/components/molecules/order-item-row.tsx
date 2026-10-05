import { cn } from "@/lib/utils"

export type OrderItem = {
  id: string
  name: string
  price: number
  quantity: number
  note?: string
  discountPercent?: number
}

export type OrderItemRowProps = {
  item: OrderItem
  onIncrease: (id: string) => void
  onDecrease: (id: string) => void
  onEdit?: (item: OrderItem) => void
  className?: string
}

export function OrderItemRow({
  item,
  onIncrease,
  onDecrease,
  onEdit,
  className,
}: OrderItemRowProps) {
  const discountMultiplier = item.discountPercent ? 1 - item.discountPercent / 100 : 1
  const finalPricePerItem = item.price * discountMultiplier
  const finalSubtotal = finalPricePerItem * item.quantity

  const formattedSubtotal = new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(finalSubtotal)

  return (
    <div
      className={cn(
        "flex w-full items-start justify-between border-b border-border-subtle p-4 last:border-none",
        className,
      )}
    >
      <div className="flex flex-1 flex-col pr-2">
        <p className="text-body font-medium text-foreground">{item.name}</p>
        <div className="flex items-center gap-2">
          <p className="text-caption text-subtle">
            {new Intl.NumberFormat("id-ID", {
              style: "currency",
              currency: "IDR",
              minimumFractionDigits: 0,
            }).format(item.price)}
          </p>
          {item.discountPercent && item.discountPercent > 0 ? (
            <span className="rounded bg-positive-subtle px-1.5 py-0.5 text-caption font-semibold text-positive-foreground">
              -{item.discountPercent}%
            </span>
          ) : null}
        </div>

        {item.note && (
          <p className="mt-1 text-caption italic text-subtle line-clamp-2">
            "{item.note}"
          </p>
        )}

        {onEdit && (
          <button
            type="button"
            onClick={() => onEdit(item)}
            className="mt-1 self-start text-caption font-medium text-primary hover:underline"
          >
            {item.note || item.discountPercent ? "Ubah Catatan/Diskon" : "+ Catatan & Diskon"}
          </button>
        )}
      </div>

      <div className="flex items-center gap-2 pt-0.5">
        <button
          type="button"
          onClick={() => onDecrease(item.id)}
          aria-label={`Kurangi ${item.name}`}
          className="flex size-7 items-center justify-center rounded-control border border-border text-foreground hover:bg-surface"
        >
          -
        </button>
        <span className="w-6 text-center text-body font-semibold text-foreground">
          {item.quantity}
        </span>
        <button
          type="button"
          onClick={() => onIncrease(item.id)}
          aria-label={`Tambah ${item.name}`}
          className="flex size-7 items-center justify-center rounded-control border border-border text-foreground hover:bg-surface"
        >
          +
        </button>
      </div>

      <p className="w-24 pt-0.5 text-right text-body font-semibold text-foreground">
        {formattedSubtotal}
      </p>
    </div>
  )
}
