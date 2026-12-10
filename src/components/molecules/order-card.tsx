import { Badge } from "@/components/atoms/badge"
import { formatRupiah } from "@/lib/format"
import { ORDER_STATUS_LABEL, diningLabel, formatItemName, lineTotal } from "@/components/molecules/order-helpers"
import { cn } from "@/lib/utils"

export type OrderStatus = "Diproses" | "Selesai" | "Menunggu" | "Dibatalkan"

export type OrderData = {
  id: string
  orderNumber: string
  date: string
  diningOption: "Dine In" | "Take Away" | "Delivery"
  customerName: string
  /** Nilai mentah dari API (pending | processing | completed | cancelled). */
  apiStatus?: string
  /** Sudah lunas (bayar di awal maupun di akhir). Terpisah dari status pesanan. */
  isPaid?: boolean
  paidAt?: string
  /** Tanggal ISO dari API, untuk filter/sort. */
  createdAt?: string
  customerPhone?: string
  pax?: number
  deliveryPlatform?: string
  notes?: string
  subtotal?: number
  discountTotal?: number
  serviceCharge?: number
  taxAmount?: number
  rounding?: number
  amountPaid?: number
  changeAmount?: number
  bankName?: string
  cashierName?: string
  tableNumber?: string
  status: OrderStatus
  totalAmount: number
  paymentMethod: string
  items: Array<{
    id: string
    name: string
    price: number
    quantity: number
    productId?: string
    variantId?: string
    variantName?: string
    note?: string
    discountPercent?: number
  }>
}

export type OrderLineItem = OrderData["items"][number]

const STATUS_BADGE_VARIANT = {
  Menunggu: "warning",
  Diproses: "info",
  Selesai: "positive",
  Dibatalkan: "danger",
} as const

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <Badge variant={STATUS_BADGE_VARIANT[status] ?? "neutral"} size="small">
      {ORDER_STATUS_LABEL[status] ?? status}
    </Badge>
  )
}

export type OrderCardProps = {
  order: OrderData
  isSelected?: boolean
  onSelect: (order: OrderData) => void
  /** Jumlah item yang ditampilkan sebelum "+N produk lagi". */
  maxVisibleItems?: number
  className?: string
}

const ICON_PROPS = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
}

export function OrderCard({
  order,
  isSelected = false,
  onSelect,
  maxVisibleItems = 2,
  className,
}: OrderCardProps) {
  const visibleItems = order.items.slice(0, maxVisibleItems)
  const hiddenCount = order.items.length - visibleItems.length

  return (
    <button
      type="button"
      onClick={() => onSelect(order)}
      aria-pressed={isSelected}
      data-testid="order-card"
      className={cn(
        "flex w-full flex-col gap-3 rounded-2xl border p-4 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
        isSelected
          ? "border-primary bg-primary-subtle"
          : "border-border bg-background hover:border-primary/50",
        className,
      )}
    >
      <div className="flex flex-col gap-1">
        <div className="flex items-start justify-between gap-2">
          <span className="min-w-0 truncate text-action font-semibold text-foreground">
            {order.orderNumber}
          </span>
          <div className="flex shrink-0 items-center gap-1">
            <OrderStatusBadge status={order.status} />
            {order.status === "Diproses" && !order.isPaid && (
              <Badge variant="warning" size="small">
                Belum bayar
              </Badge>
            )}
          </div>
        </div>
        <span className="flex items-center gap-2 text-body text-subtle">
          <svg className="size-5 shrink-0" {...ICON_PROPS}>
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" />
          </svg>
          {order.date}
        </span>
        <span className="flex min-w-0 items-center gap-2 text-body text-subtle">
          <svg className="size-5 shrink-0" {...ICON_PROPS}>
            <path d="M4 16a8 8 0 0 1 16 0z" />
            <path d="M3 19h18M12 6v2" />
          </svg>
          <span className="truncate">
            {diningLabel(order.diningOption)}
            {order.tableNumber ? ` • Meja ${order.tableNumber}` : ""} • {order.customerName}
          </span>
        </span>
      </div>

      <div className="flex flex-col gap-2 border-t border-border-subtle pt-3">
        {visibleItems.map((item) => (
          <div key={item.id} className="flex items-start justify-between gap-3">
            <span className="min-w-0 text-body text-foreground">
              {item.quantity}× {formatItemName(item)}
            </span>
            <span className="shrink-0 text-body text-subtle">{formatRupiah(lineTotal(item))}</span>
          </div>
        ))}
        {hiddenCount > 0 && (
          <span className="text-center text-body text-foreground">+{hiddenCount} produk lagi</span>
        )}
      </div>

      <div className="mt-auto flex items-center justify-between border-t border-border-subtle pt-3">
        <span className="text-body text-foreground">Total</span>
        <span className="text-title font-semibold text-foreground">
          {formatRupiah(order.totalAmount)}
        </span>
      </div>
    </button>
  )
}
