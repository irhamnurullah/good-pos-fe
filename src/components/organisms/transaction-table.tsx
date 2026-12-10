import type { OrderData } from "@/components/molecules/order-card"
import { TransactionRow } from "@/components/molecules/transaction-row"
import { cn } from "@/lib/utils"

export type TransactionTableProps = {
  orders: OrderData[]
  isLoading?: boolean
  onSelect: (order: OrderData) => void
  className?: string
}

const COLUMNS: Array<{ label: string; align?: "right" }> = [
  { label: "ID" },
  { label: "Waktu" },
  { label: "Pelanggan" },
  { label: "Mode" },
  { label: "Bayar" },
  { label: "Status" },
  { label: "Total", align: "right" },
]

export function TransactionTable({ orders, isLoading = false, onSelect, className }: TransactionTableProps) {
  return (
    <div className={cn("overflow-x-auto rounded-2xl border border-border bg-background", className)}>
      <table className="w-full min-w-[760px] border-collapse">
        <thead>
          <tr>
            {COLUMNS.map((col) => (
              <th
                key={col.label}
                scope="col"
                className={cn(
                  "px-4 py-3 text-caption font-medium text-subtle",
                  col.align === "right" ? "text-right" : "text-left",
                )}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <TransactionRow key={order.orderNumber} order={order} onSelect={onSelect} />
          ))}
          {orders.length === 0 && (
            <tr className="border-t border-border-subtle">
              <td colSpan={COLUMNS.length} className="px-4 py-16 text-center" data-testid="transactions-empty">
                <p className="text-action font-semibold text-foreground">
                  {isLoading ? "Memuat transaksi..." : "Tidak ada transaksi"}
                </p>
                {!isLoading && (
                  <p className="mt-1 text-caption text-subtle">
                    Ubah kata kunci, filter status/metode, atau rentang tanggal.
                  </p>
                )}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
