import { Button } from "@/components/atoms/button"
import { orderItemDisplayName, orderItemLineTotal } from "@/components/molecules/order-item-row"
import type { PaymentResult } from "@/components/molecules/payment-modal"
import { useTenant } from "@/contexts/tenant-context"
import { formatDateTime, formatRupiah } from "@/lib/format"
import { cn } from "@/lib/utils"

export type ReceiptModalProps = {
  isOpen: boolean
  data: PaymentResult | null
  onPrint?: () => void
  onNewTransaction: () => void
  onClose: () => void
  /** Judul di atas struk. Default "Pembayaran Berhasil!". */
  title?: string
  /** Label tombol aksi utama. Default "Transaksi Baru". */
  newTransactionLabel?: string
  className?: string
}

const PAYMENT_LABEL: Record<string, string> = {
  Tunai: "Tunai",
  QRIS: "QRIS",
  "Transfer/Bank": "Transfer Bank",
}

function Row({
  label,
  value,
  className,
}: {
  label: string
  value: string
  className?: string
}) {
  return (
    <div className={cn("mt-1 flex items-center justify-between text-caption text-subtle", className)}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  )
}

/** Struk pembayaran. Data usaha dari profil tenant (`useTenant().tenant`). */
export function ReceiptModal({
  isOpen,
  data,
  onPrint,
  onNewTransaction,
  onClose,
  title = "Pembayaran Berhasil!",
  newTransactionLabel = "Transaksi Baru",
  className,
}: ReceiptModalProps) {
  const { tenant, pricing } = useTenant()
  if (!isOpen || !data) return null

  const businessName = (tenant?.name || "Kopi Rembulan").toUpperCase()
  const dateLabel = data.createdAt ? formatDateTime(data.createdAt) : data.date
  const taxPercent = data.taxPercent ?? pricing.taxPercent
  const hasBreakdown =
    data.serviceCharge !== undefined || data.tax !== undefined || data.rounding !== undefined

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipt-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-foreground/50 p-4"
    >
      <div
        className={cn(
          "relative my-8 flex w-full max-w-md flex-col rounded-control border border-border bg-background p-6 shadow-2xl",
          className,
        )}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup modal struk"
          className="absolute top-4 right-4 rounded-control p-1 text-subtle hover:bg-surface hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-primary/40 print:hidden"
        >
          <svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>

        <div className="flex flex-col items-center text-center print:hidden">
          <div className="flex size-12 items-center justify-center rounded-full bg-positive-subtle text-positive-foreground">
            <svg className="size-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M20 6 9 17l-5-5" />
            </svg>
          </div>
          <h3 id="receipt-modal-title" className="mt-3 text-title font-bold text-foreground">
            {title}
          </h3>
          <p className="text-caption text-subtle">{data.transactionId}</p>
        </div>

        {/* Kertas struk */}
        <div data-testid="receipt-paper" className="mt-4 rounded-input border border-border bg-surface p-4 text-foreground">
          <div className="border-b border-dashed border-border pb-3 text-center">
            <p className="text-body font-bold text-foreground">{businessName}</p>
            {tenant?.address ? <p className="text-caption text-subtle">{tenant.address}</p> : null}
            {tenant?.phone_number ? (
              <p className="text-caption text-subtle">Telp. {tenant.phone_number}</p>
            ) : null}
            <p className="mt-2 text-caption font-medium text-foreground">{data.transactionId}</p>
            <div className="mt-1 flex items-center justify-between text-caption text-subtle">
              <span>{dateLabel}</span>
              <span>
                {data.diningOption === "Take Away" ? "Takeaway" : data.diningOption}
                {data.tableNumber ? ` · Meja ${data.tableNumber}` : ""}
              </span>
            </div>
            {data.customerName && (
              <p className="mt-0.5 text-left text-caption text-subtle">
                Pelanggan: <span className="font-semibold text-foreground">{data.customerName}</span>
              </p>
            )}
          </div>

          <div className="border-b border-dashed border-border py-3">
            <div className="flex flex-col gap-2">
              {data.items.map((item) => (
                <div key={item.id} className="flex flex-col text-caption">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-medium text-foreground">
                      {orderItemDisplayName(item)} x {item.quantity}
                    </span>
                    <span className="shrink-0 font-semibold text-foreground">
                      {formatRupiah(orderItemLineTotal(item))}
                    </span>
                  </div>
                  {item.discountPercent ? (
                    <span className="text-positive-foreground">Diskon: -{item.discountPercent}%</span>
                  ) : null}
                  {item.note && <span className="text-subtle italic">&quot;{item.note}&quot;</span>}
                </div>
              ))}
            </div>
          </div>

          <div className="pt-3">
            <Row label="Subtotal" value={formatRupiah(data.subtotal)} className="mt-0" />
            {data.totalDiscount > 0 && (
              <Row
                label="Diskon"
                value={`-${formatRupiah(data.totalDiscount)}`}
                className="text-positive-foreground"
              />
            )}
            {hasBreakdown && (
              <>
                <Row label="Service Charge" value={formatRupiah(data.serviceCharge ?? 0)} />
                <Row label={`PPN (${taxPercent}%)`} value={formatRupiah(data.tax ?? 0)} />
                <Row label="Pembulatan" value={formatRupiah(data.rounding ?? 0)} />
              </>
            )}
            <div className="mt-2 flex items-center justify-between border-t border-border pt-2 text-body font-bold text-foreground">
              <span>TOTAL</span>
              <span>{formatRupiah(data.totalAmount)}</span>
            </div>
            <div className="mt-2 flex items-center justify-between text-caption text-subtle">
              <span>Metode</span>
              <span className="font-medium text-foreground">
                {PAYMENT_LABEL[data.paymentMethod] ?? data.paymentMethod}
                {data.bankName ? ` (${data.bankName})` : ""}
              </span>
            </div>
            <Row label="Diterima" value={formatRupiah(data.amountPaid)} />
            {data.paymentMethod === "Tunai" && (
              <Row
                label="Kembalian"
                value={formatRupiah(data.change)}
                className="font-semibold text-positive-foreground"
              />
            )}
          </div>

          <div className="mt-4 border-t border-dashed border-border pt-3 text-center text-caption text-muted">
            <p>{tenant?.receipt_footer || "Terima kasih atas kunjungan Anda!"}</p>
          </div>
        </div>

        <div className="mt-6 flex gap-3 print:hidden">
          <Button
            variant="secondary"
            size="default"
            className="gap-2"
            onClick={onPrint || (() => window.print())}
          >
            Cetak Struk
          </Button>
          <Button variant="primary" size="default" className="flex-1" onClick={onNewTransaction}>
            {newTransactionLabel}
          </Button>
        </div>
      </div>
    </div>
  )
}
