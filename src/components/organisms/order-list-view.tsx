import { useState } from "react"
import { CategoryPill } from "@/components/molecules/category-pill"
import { OrderCard, type OrderData, type OrderStatus } from "@/components/molecules/order-card"
import { Button } from "@/components/atoms/button"
import { cn } from "@/lib/utils"

export type OrderListViewProps = {
  orders: OrderData[]
  selectedOrderId?: string
  onSelectOrder: (order: OrderData) => void
  className?: string
}

const STATUS_FILTERS: Array<"Semua" | OrderStatus> = ["Semua", "Menunggu", "Diproses", "Selesai"]

export function OrderListView({
  orders,
  selectedOrderId,
  onSelectOrder,
  className,
}: OrderListViewProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedStatus, setSelectedStatus] = useState<"Semua" | OrderStatus>("Semua")

  const filteredOrders = orders.filter((order) => {
    const matchesStatus =
      selectedStatus === "Semua" || order.status === selectedStatus

    const query = searchQuery.toLowerCase().trim()
    const matchesSearch =
      query === "" ||
      order.orderNumber.toLowerCase().includes(query) ||
      order.customerName.toLowerCase().includes(query) ||
      (order.tableNumber && order.tableNumber.toLowerCase().includes(query)) ||
      order.items.some((item) => item.name.toLowerCase().includes(query))

    return matchesStatus && matchesSearch
  })

  const handleResetFilters = () => {
    setSearchQuery("")
    setSelectedStatus("Semua")
  }

  return (
    <div className={cn("flex flex-1 flex-col overflow-hidden bg-surface", className)}>
      {/* Search & Filter Header */}
      <div className="flex flex-col gap-3 border-b border-border-subtle bg-background px-6 pt-6 pb-4">
        <div className="relative flex h-11 w-full items-center rounded-control border border-border bg-background px-3 transition-colors focus-within:border-primary">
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
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari pesanan, pelanggan, atau meja"
            className="h-full w-full bg-transparent px-2 text-body text-foreground placeholder:text-muted outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Hapus pencarian pesanan"
              className="p-1 text-muted hover:text-foreground"
            >
              <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          )}
        </div>

        {/* Status Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {STATUS_FILTERS.map((status) => (
            <CategoryPill
              key={status}
              label={status}
              active={selectedStatus === status}
              onClick={() => setSelectedStatus(status)}
            />
          ))}
        </div>
      </div>

      {/* Orders Grid / List */}
      <div className="flex-1 overflow-y-auto p-6">
        {filteredOrders.length === 0 ? (
          <div
            data-testid="empty-orders-state"
            className="flex h-80 flex-col items-center justify-center rounded-control border border-dashed border-border bg-background p-8 text-center"
          >
            <div className="flex size-14 items-center justify-center rounded-full bg-surface-alt text-subtle">
              <svg
                className="size-7"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
              >
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="9" y1="15" x2="15" y2="15" />
              </svg>
            </div>
            <p className="mt-4 text-action font-semibold text-foreground">Pesanan tidak ditemukan</p>
            <p className="mt-1 max-w-sm text-caption text-subtle">
              Tidak ada pesanan yang sesuai dengan filter atau kata kunci &quot;{searchQuery || selectedStatus}&quot;.
            </p>
            <Button
              variant="secondary"
              size="small"
              className="mt-4"
              onClick={handleResetFilters}
            >
              Reset Filter
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3.5 2xl:grid-cols-2">
            {filteredOrders.map((order) => (
              <OrderCard
                key={order.id}
                order={order}
                isSelected={order.id === selectedOrderId}
                onSelect={onSelectOrder}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
