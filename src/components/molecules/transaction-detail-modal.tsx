import { Button } from "@/components/atoms/button"
import type { OrderData } from "@/components/molecules/order-card"
import {
  diningLabel,
  formatItemName,
  getTransactionStatus,
  lineTotal,
  paymentLabel,
} from "@/components/molecules/order-helpers"
import { TransactionStatusBadge } from "@/components/molecules/transaction-row"
import { formatDateTime, formatRupiah } from "@/lib/format"
import { cn } from "@/lib/utils"

export type TransactionDetailModalProps = {
  isOpen: boolean
  order: OrderData | null
  isLoading?: boolean
  error?: string | null
  onPrint?: (order: OrderData) => void
  onClose: () => void
  className?: string
}

function Row({ label, value, strong, tone }: { label: string; value: string; strong?: boolean; tone?: "positive" }) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-4",
        strong ? "text-action font-semibold text-foreground" : "text-body text-subtle",
        tone === "positive" && "text-positive-foreground",
      )}
    >
      <dt>{label}</dt>
      <dd className={cn(!strong && !tone && "text-foreground")}>{value}</dd>
    </div>
  )
}

export function TransactionDetailModal({
  isOpen,
  order,
  isLoading = false,
  error,
  onPrint,
  onClose,
  className,
}: TransactionDetailModalProps) {
  if (!isOpen) return null

  const status = order ? getTransactionStatus(order) : null
  const discount = order?.discountTotal ?? 0
  const subtotal = order
    ? order.subtotal != null
      ? order.subtotal + discount
      : order.items.reduce((s, i) => s + i.price * i.quantity, 0)
    : 0
  const isPaid = status === "Lunas"

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="transaction-detail-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/50 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        className={cn(
          "flex max-h-[90vh] w-full max-w-lg flex-col rounded-2xl border border-border bg-background shadow-2xl",
          className,
        )}
      >
        <div className="flex items-start justify-between gap-3 border-b border-border-subtle p-5">
          <div className="flex min-w-0 flex-col gap-1">
            <h3 id="transaction-detail-title" className="truncate text-title font-semibold text-foreground">
              {order?.orderNumber ?? "Detail Transaksi"}
            </h3>
            {order && (
              <p className="text-body text-subtle">
                {order.createdAt ? formatDateTime(order.createdAt) : order.date}
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            {status && <TransactionStatusBadge status={status} />}
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup detail transaksi"
              className="rounded-control p-1 text-subtle hover:bg-surface hover:text-foreground"
            >
              <svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {error ? (
            <p role="alert" className="text-body text-danger-foreground">{error}</p>
          ) : !order || (isLoading && order.items.length === 0) ? (
            <p className="text-body text-subtle">Memuat detail transaksi...</p>
          ) : (
            <div className="flex flex-col gap-4">
              <dl className="grid grid-cols-2 gap-x-4 gap-y-2 rounded-control bg-surface p-3 text-body">
                <div>
                  <dt className="text-caption text-subtle">Pelanggan</dt>
                  <dd className="text-foreground">{order.customerName}</dd>
                </div>
                <div>
                  <dt className="text-caption text-subtle">Mode</dt>
                  <dd className="text-foreground">
                    {diningLabel(order.diningOption)}
                    {order.tableNumber ? ` • Meja ${order.tableNumber}` : ""}
                    {order.deliveryPlatform ? ` • ${order.deliveryPlatform}` : ""}
                  </dd>
                </div>
                {order.cashierName && (
                  <div>
                    <dt className="text-caption text-subtle">Kasir</dt>
                    <dd className="text-foreground">{order.cashierName}</dd>
                  </div>
                )}
                {order.pax ? (
                  <div>
                    <dt className="text-caption text-subtle">Jumlah tamu</dt>
                    <dd className="text-foreground">{order.pax} pax</dd>
                  </div>
                ) : null}
              </dl>

              <div>
                <p className="mb-2 text-action font-semibold text-foreground">Rincian Item</p>
                <ul className="flex flex-col divide-y divide-border-subtle">
                  {order.items.map((item) => (
                    <li key={item.id} className="flex items-start justify-between gap-3 py-2">
                      <div className="min-w-0">
                        <p className="text-body text-foreground">
                          {item.quantity}× {formatItemName(item)}
                        </p>
                        <p className="text-caption text-subtle">
                          {formatRupiah(item.price)} / item
                          {item.discountPercent ? ` • Diskon ${item.discountPercent}%` : ""}
                        </p>
                        {item.note && <p className="text-caption italic text-subtle">&quot;{item.note}&quot;</p>}
                      </div>
                      <span className="shrink-0 text-body text-foreground">{formatRupiah(lineTotal(item))}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <dl className="flex flex-col gap-1 border-t border-border-subtle pt-3">
                <Row label="Subtotal" value={formatRupiah(subtotal)} />
                {discount > 0 && <Row label="Diskon" value={`-${formatRupiah(discount)}`} tone="positive" />}
                <Row label="Service charge" value={formatRupiah(order.serviceCharge ?? 0)} />
                <Row label="Pajak" value={formatRupiah(order.taxAmount ?? 0)} />
                {order.rounding ? <Row label="Pembulatan" value={formatRupiah(order.rounding)} /> : null}
                <Row label="Total" value={formatRupiah(order.totalAmount)} strong />
              </dl>

              {isPaid && (
                <dl className="flex flex-col gap-1 border-t border-border-subtle pt-3">
                  <Row
                    label="Metode bayar"
                    value={`${paymentLabel(order.paymentMethod)}${order.bankName ? ` (${order.bankName})` : ""}`}
                  />
                  <Row label="Dibayar" value={formatRupiah(order.amountPaid ?? order.totalAmount)} />
                  <Row label="Kembalian" value={formatRupiah(order.changeAmount ?? 0)} />
                </dl>
              )}
            </div>
          )}
        </div>

        <div className="flex gap-3 border-t border-border-subtle p-5">
          <Button variant="tertiary" className="flex-1" onClick={onClose}>
            Tutup
          </Button>
          {onPrint && (
            <Button
              variant="primary"
              className="flex-1"
              disabled={!order || isLoading || status === "Dibatalkan"}
              onClick={() => order && onPrint(order)}
            >
              Cetak Struk
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
