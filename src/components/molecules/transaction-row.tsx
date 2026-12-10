import { Badge } from "@/components/atoms/badge"
import type { OrderData } from "@/components/molecules/order-card"
import {
  diningLabel,
  getTransactionStatus,
  paymentLabel,
  type TransactionStatus,
} from "@/components/molecules/order-helpers"
import { formatDateTime, formatRupiah } from "@/lib/format"
import { cn } from "@/lib/utils"

const STATUS_VARIANT = {
  Lunas: "positive",
  "Open Bill": "info",
  Ditahan: "warning",
  Dibatalkan: "danger",
} as const

export function TransactionStatusBadge({ status }: { status: TransactionStatus }) {
  return (
    <Badge variant={STATUS_VARIANT[status]} size="small" className="h-auto rounded-md px-1.5 py-0.5">
      {status}
    </Badge>
  )
}

export type TransactionRowProps = {
  order: OrderData
  onSelect: (order: OrderData) => void
  className?: string
}

export function TransactionRow({ order, onSelect, className }: TransactionRowProps) {
  const status = getTransactionStatus(order)
  const timestamp = order.createdAt ? formatDateTime(order.createdAt) : order.date

  return (
    <tr
      tabIndex={0}
      onClick={() => onSelect(order)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault()
          onSelect(order)
        }
      }}
      aria-label={`Lihat detail transaksi ${order.orderNumber}`}
      className={cn(
        "cursor-pointer border-t border-border-subtle text-body outline-none transition-colors hover:bg-surface focus-visible:bg-primary-subtle",
        className,
      )}
    >
      <td className="px-4 py-3 font-medium text-foreground">{order.orderNumber}</td>
      <td className="px-4 py-3 whitespace-nowrap text-subtle">{timestamp}</td>
      <td className="max-w-[180px] truncate px-4 py-3 text-foreground">{order.customerName}</td>
      <td className="px-4 py-3 whitespace-nowrap text-subtle">{diningLabel(order.diningOption)}</td>
      <td className="px-4 py-3 whitespace-nowrap text-subtle">
        {status === "Lunas" ? paymentLabel(order.paymentMethod) : "—"}
      </td>
      <td className="px-4 py-3">
        <TransactionStatusBadge status={status} />
      </td>
      <td className="px-4 py-3 text-right font-semibold whitespace-nowrap text-foreground">
        {formatRupiah(order.totalAmount, { spaced: true })}
      </td>
    </tr>
  )
}
