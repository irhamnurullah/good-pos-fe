import { Badge } from "@/components/atoms/badge"
import { Button } from "@/components/atoms/button"
import type { OrderData, OrderStatus } from "@/components/molecules/order-card"
import { cn } from "@/lib/utils"

export type OrderDetailPanelProps = {
  order: OrderData | null
  onUpdateStatus?: (orderId: string, newStatus: OrderStatus) => void
  onEditCustomer?: (order: OrderData) => void
  onPrintReceipt?: (order: OrderData) => void
  className?: string
}

export function OrderDetailPanel({
  order,
  onUpdateStatus,
  onEditCustomer,
  onPrintReceipt,
  className,
}: OrderDetailPanelProps) {
  if (!order) {
    return (
      <aside
        className={cn(
          "flex h-full w-[388px] shrink-0 flex-col items-center justify-center border-l border-border bg-surface p-6 text-center",
          className,
        )}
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
            <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
            <rect width="8" height="4" x="8" y="2" rx="1" />
          </svg>
        </div>
        <p className="mt-3 text-action font-semibold text-foreground">Tidak ada pesanan dipilih</p>
        <p className="mt-1 text-caption text-subtle">
          Pilih salah satu pesanan dari daftar di sebelah kiri untuk melihat rincian lengkap.
        </p>
      </aside>
    )
  }

  const totalQuantity = order.items.reduce((sum, item) => sum + item.quantity, 0)
  const subtotal = order.items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const totalDiscount = Math.max(0, subtotal - order.totalAmount)

  const formatIdr = (val: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(val)

  return (
    <aside
      className={cn(
        "flex h-full w-[388px] shrink-0 flex-col border-l border-border bg-surface",
        className,
      )}
    >
      {/* Title & Date */}
      <div className="flex flex-col border-b border-border-subtle bg-background p-4">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-title font-semibold text-foreground">{order.orderNumber}</h2>
            <p className="text-caption text-subtle">{order.date}</p>
          </div>
          <Badge
            variant={order.status === "Selesai" ? "positive" : order.status === "Diproses" ? "brand" : "neutral"}
            size="small"
          >
            {order.status}
          </Badge>
        </div>

        {/* Dining option & Customer */}
        <div className="mt-3 rounded-control border border-border-subtle bg-surface-alt p-3">
          <div className="flex items-center justify-between border-b border-border-subtle pb-2">
            <span className="text-caption font-medium text-subtle">Metode Bersantap</span>
            <span className="text-caption font-semibold text-foreground">{order.diningOption}</span>
          </div>
          <div className="mt-2 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex size-7 items-center justify-center rounded-full bg-surface text-subtle">
                <img src="/assets/kasir/mage-user-fill.svg" alt="" className="size-4" aria-hidden />
              </div>
              <div>
                <p className="text-body font-semibold text-foreground">{order.customerName}</p>
                {order.tableNumber && (
                  <p className="text-caption text-subtle">Meja {order.tableNumber}</p>
                )}
              </div>
            </div>
            {onEditCustomer && (
              <button
                type="button"
                onClick={() => onEditCustomer(order)}
                className="text-caption font-medium text-primary hover:underline"
              >
                Ubah Data
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Items list */}
      <div className="flex flex-1 flex-col overflow-hidden bg-background">
        <div className="flex items-center gap-2 border-b border-border-subtle p-4">
          <span className="text-action font-semibold text-foreground">Produk</span>
          <Badge variant="brand" size="small">
            {totalQuantity}
          </Badge>
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="flex flex-col divide-y divide-border-subtle">
            {order.items.map((item) => {
              const itemTotal = item.discountPercent
                ? item.price * (1 - item.discountPercent / 100) * item.quantity
                : item.price * item.quantity

              return (
                <div key={item.id} className="flex flex-col p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-body font-medium text-foreground">
                        {item.quantity}× {item.name}
                      </p>
                      <p className="text-caption text-subtle">{formatIdr(item.price)} per porsi</p>
                    </div>
                    <span className="text-body font-semibold text-foreground">
                      {formatIdr(itemTotal)}
                    </span>
                  </div>

                  {item.discountPercent && item.discountPercent > 0 ? (
                    <span className="mt-1 self-start rounded bg-positive-subtle px-1.5 py-0.5 text-caption font-semibold text-positive-foreground">
                      Diskon -{item.discountPercent}%
                    </span>
                  ) : null}

                  {item.note && (
                    <p className="mt-1 text-caption italic text-subtle">
                      &quot;{item.note}&quot;
                    </p>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* Totals & actions */}
        <div className="flex flex-col border-t border-border bg-background p-4 shadow-sm">
          <div className="flex flex-col gap-1 pb-3 text-caption text-subtle">
            <div className="flex items-center justify-between">
              <span>Subtotal</span>
              <span>{formatIdr(subtotal)}</span>
            </div>
            {totalDiscount > 0 && (
              <div className="flex items-center justify-between text-positive-foreground">
                <span>Diskon</span>
                <span>-{formatIdr(totalDiscount)}</span>
              </div>
            )}
            <div className="flex items-center justify-between text-body font-bold text-foreground pt-1 border-t border-border-subtle">
              <span>Total Pesanan</span>
              <span className="text-title font-bold text-primary">{formatIdr(order.totalAmount)}</span>
            </div>
            <div className="flex items-center justify-between pt-0.5">
              <span>Metode Pembayaran</span>
              <span className="font-semibold text-foreground">{order.paymentMethod}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 pt-2">
            <Button
              variant="secondary"
              size="default"
              className="flex-1"
              onClick={() => onPrintReceipt?.(order)}
            >
              Cetak Struk
            </Button>

            {order.status === "Diproses" && onUpdateStatus && (
              <Button
                variant="primary"
                size="default"
                className="flex-1"
                onClick={() => onUpdateStatus(order.id, "Selesai")}
              >
                Selesaikan
              </Button>
            )}

            {order.status === "Menunggu" && onUpdateStatus && (
              <Button
                variant="primary"
                size="default"
                className="flex-1"
                onClick={() => onUpdateStatus(order.id, "Diproses")}
              >
                Proses Pesanan
              </Button>
            )}

            {order.status === "Selesai" && (
              <Button
                variant="tertiary"
                size="default"
                disabled
                className="flex-1"
              >
                Pesanan Selesai
              </Button>
            )}
          </div>
        </div>
      </div>
    </aside>
  )
}
