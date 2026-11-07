import { useState } from "react"
import { Button } from "@/components/atoms/button"
import { CategoryPill } from "@/components/molecules/category-pill"
import { OrderCard, type OrderData, type OrderStatus } from "@/components/molecules/order-card"
import { ORDER_STATUS_LABEL } from "@/components/molecules/order-helpers"
import { cn } from "@/lib/utils"

export type OrderListViewProps = {
  orders: OrderData[]
  /** Nomor invoice pesanan aktif (ID terenkripsi berubah antar-respons). */
  selectedOrderNumber?: string
  onSelectOrder: (order: OrderData) => void
  isLoading?: boolean
  className?: string
}

type StatusFilter = "Semua" | "Belum bayar" | OrderStatus

const STATUS_FILTERS: StatusFilter[] = [
  "Semua",
  "Belum bayar",
  "Menunggu",
  "Diproses",
  "Selesai",
  "Dibatalkan",
]

function matchesFilter(order: OrderData, filter: StatusFilter) {
  if (filter === "Semua") return true
  // Pesanan aktif yang belum lunas (ditahan + diproses/open bill)
  if (filter === "Belum bayar")
    return !order.isPaid && (order.status === "Menunggu" || order.status === "Diproses")
  return order.status === filter
}

export function OrderListView({
  orders,
  selectedOrderNumber,
  onSelectOrder,
  isLoading = false,
  className,
}: OrderListViewProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedStatus, setSelectedStatus] = useState<StatusFilter>("Semua")

  const query = searchQuery.toLowerCase().trim()
  const filteredOrders = orders.filter((order) => {
    const matchesStatus = matchesFilter(order, selectedStatus)
    const matchesSearch =
      query === "" ||
      order.orderNumber.toLowerCase().includes(query) ||
      order.customerName.toLowerCase().includes(query) ||
      Boolean(order.tableNumber?.toLowerCase().includes(query))
    return matchesStatus && matchesSearch
  })

  const handleResetFilters = () => {
    setSearchQuery("")
    setSelectedStatus("Semua")
  }

  return (
    <div className={cn("flex min-h-0 flex-1 flex-col overflow-hidden bg-background", className)}>
      {/* Pencarian & filter status */}
      <div className="flex flex-col gap-3 px-6 pt-6 pb-4">
        <div className="flex h-11 w-full items-center gap-2 rounded-control border border-border bg-background px-3 transition-colors focus-within:border-primary">
          <svg
            className="size-5 shrink-0 text-muted"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nomor transaksi atau nama pelanggan"
            aria-label="Cari pesanan"
            className="h-full w-full bg-transparent text-body text-foreground outline-none placeholder:text-muted"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Hapus pencarian pesanan"
              className="p-1 text-muted hover:text-foreground"
            >
              <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1" role="group" aria-label="Filter status">
          {STATUS_FILTERS.map((status) => (
            <CategoryPill
              key={status}
              label={
                status === "Semua" || status === "Belum bayar" ? status : ORDER_STATUS_LABEL[status]
              }
              active={selectedStatus === status}
              onClick={() => setSelectedStatus(status)}
            />
          ))}
        </div>
      </div>

      {/* Grid kartu pesanan */}
      <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-6">
        {isLoading && orders.length === 0 ? (
          <p className="py-16 text-center text-body text-subtle">Memuat pesanan...</p>
        ) : filteredOrders.length === 0 ? (
          <div
            data-testid="empty-orders-state"
            className="flex h-80 flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-background p-8 text-center"
          >
            <p className="text-action font-semibold text-foreground">Pesanan tidak ditemukan</p>
            <p className="mt-1 max-w-sm text-caption text-subtle">
              {orders.length === 0
                ? "Belum ada pesanan. Pesanan yang disimpan dari Kasir akan muncul di sini."
                : "Tidak ada pesanan yang sesuai dengan filter atau kata kunci."}
            </p>
            {orders.length > 0 && (
              <Button variant="secondary" size="small" className="mt-4" onClick={handleResetFilters}>
                Reset Filter
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(244px,1fr))] items-stretch gap-4">
            {filteredOrders.map((order) => (
              <OrderCard
                key={order.orderNumber}
                order={order}
                isSelected={order.orderNumber === selectedOrderNumber}
                onSelect={onSelectOrder}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
