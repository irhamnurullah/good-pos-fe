import { Badge } from "@/components/atoms/badge"
import { cn } from "@/lib/utils"

export type OrderStatus = "Diproses" | "Selesai" | "Menunggu"

export type OrderData = {
  id: string
  orderNumber: string
  date: string
  diningOption: "Dine In" | "Take Away"
  customerName: string
  tableNumber?: string
  status: OrderStatus
  totalAmount: number
  paymentMethod: string
  items: Array<{
    id: string
    name: string
    price: number
    quantity: number
    note?: string
    discountPercent?: number
  }>
}

export type OrderCardProps = {
  order: OrderData
  isSelected?: boolean
  onSelect: (order: OrderData) => void
  className?: string
}

export function OrderCard({
  order,
  isSelected = false,
  onSelect,
  className,
}: OrderCardProps) {
  const totalItemCount = order.items.reduce((sum, item) => sum + item.quantity, 0)
  const itemsSummary = order.items
    .map((item) => `${item.quantity}× ${item.name}`)
    .join(", ")

  const formattedTotal = new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(order.totalAmount)

  const getStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case "Selesai":
        return <Badge variant="positive" size="small">Selesai</Badge>
      case "Diproses":
        return <Badge variant="brand" size="small">Diproses</Badge>
      case "Menunggu":
      default:
        return <Badge variant="neutral" size="small">Menunggu</Badge>
    }
  }

  return (
    <button
      type="button"
      onClick={() => onSelect(order)}
      aria-pressed={isSelected}
      className={cn(
        "flex w-full flex-col rounded-control border p-4 text-left transition-all outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
        isSelected
          ? "border-primary bg-primary-subtle/30 shadow-xs"
          : "border-border bg-background hover:border-primary/50 hover:bg-surface",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-2 border-b border-border-subtle pb-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-body font-bold text-foreground">
              {order.orderNumber}
            </span>
            <span className="rounded bg-surface px-1.5 py-0.5 text-caption font-medium text-subtle whitespace-nowrap">
              {order.diningOption}
            </span>
          </div>
          <p className="mt-0.5 text-caption text-subtle">{order.date}</p>
        </div>
        <div className="shrink-0">{getStatusBadge(order.status)}</div>
      </div>

      <div className="flex flex-col gap-1 py-3">
        <div className="flex items-center justify-between text-caption">
          <span className="truncate font-semibold text-foreground">
            {order.customerName}
            {order.tableNumber ? ` • Meja ${order.tableNumber}` : ""}
          </span>
          <span className="shrink-0 text-subtle">{totalItemCount} produk</span>
        </div>
        <p className="line-clamp-2 text-caption text-subtle">
          {itemsSummary}
        </p>
      </div>

      <div className="flex items-center justify-between border-t border-border-subtle pt-3">
        <span className="text-caption text-subtle">Total Pesanan</span>
        <span className="text-body font-bold text-primary">{formattedTotal}</span>
      </div>
    </button>
  )
}
