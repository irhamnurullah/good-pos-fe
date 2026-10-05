import { Button } from "@/components/atoms/button"
import type { PaymentResult } from "@/components/molecules/payment-modal"
import { cn } from "@/lib/utils"

export type ReceiptModalProps = {
  isOpen: boolean
  data: PaymentResult | null
  onPrint?: () => void
  onNewTransaction: () => void
  onClose: () => void
  className?: string
}

export function ReceiptModal({
  isOpen,
  data,
  onPrint,
  onNewTransaction,
  onClose,
  className,
}: ReceiptModalProps) {
  if (!isOpen || !data) return null

  const formatIdr = (val: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(val)

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipt-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/50 p-4 backdrop-blur-[2px] overflow-y-auto"
    >
      <div
        className={cn(
          "relative my-8 flex w-full max-w-md flex-col rounded-control border border-border bg-background p-6 shadow-2xl transition-all",
          className,
        )}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup modal struk"
          className="absolute right-4 top-4 rounded-control p-1 text-subtle hover:bg-surface hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
        >
          <svg
            className="size-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        {/* Success header */}
        <div className="flex flex-col items-center text-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-positive-subtle text-positive-foreground">
            <svg
              className="size-7"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <path d="M20 6 9 17l-5-5" />
            </svg>
          </div>
          <h3 id="receipt-modal-title" className="mt-3 text-title font-bold text-foreground">
            Pembayaran Berhasil!
          </h3>
          <p className="text-caption text-subtle">{data.transactionId}</p>
        </div>

        {/* Paper Receipt Card */}
        <div className="mt-4 rounded-input border border-border bg-surface p-4 text-foreground shadow-inner">
          {/* Merchant header */}
          <div className="border-b border-dashed border-border pb-3 text-center">
            <p className="text-body font-bold text-foreground">KOPI REMBULAN</p>
            <p className="text-caption text-subtle">Jl. Sunset Road No. 88, Kuta, Bali</p>
            <div className="mt-2 flex items-center justify-between text-caption text-subtle">
              <span>{data.date}</span>
              <span>{data.diningOption}</span>
            </div>
            {data.customerName && (
              <p className="mt-0.5 text-left text-caption text-subtle">
                Pelanggan: <span className="font-semibold text-foreground">{data.customerName}</span>
              </p>
            )}
          </div>

          {/* Items breakdown */}
          <div className="border-b border-dashed border-border py-3">
            <div className="flex flex-col gap-2">
              {data.items.map((item) => {
                const itemTotal = item.discountPercent
                  ? item.price * (1 - item.discountPercent / 100) * item.quantity
                  : item.price * item.quantity

                return (
                  <div key={item.id} className="flex flex-col text-caption">
                    <div className="flex items-start justify-between">
                      <span className="font-medium text-foreground">
                        {item.name} x {item.quantity}
                      </span>
                      <span className="font-semibold text-foreground">{formatIdr(itemTotal)}</span>
                    </div>
                    {item.discountPercent ? (
                      <span className="text-positive-foreground">Diskon: -{item.discountPercent}%</span>
                    ) : null}
                    {item.note && <span className="italic text-subtle">&quot;{item.note}&quot;</span>}
                  </div>
                )
              })}
            </div>
          </div>

          {/* Totals & Payment breakdown */}
          <div className="pt-3">
            <div className="flex items-center justify-between text-caption text-subtle">
              <span>Subtotal</span>
              <span>{formatIdr(data.subtotal)}</span>
            </div>
            {data.totalDiscount > 0 && (
              <div className="mt-1 flex items-center justify-between text-caption text-positive-foreground">
                <span>Diskon</span>
                <span>-{formatIdr(data.totalDiscount)}</span>
              </div>
            )}
            <div className="mt-2 flex items-center justify-between border-t border-border pt-2 text-body font-bold text-foreground">
              <span>TOTAL</span>
              <span>{formatIdr(data.totalAmount)}</span>
            </div>
            <div className="mt-2 flex items-center justify-between text-caption text-subtle">
              <span>Metode</span>
              <span className="font-medium text-foreground">
                {data.paymentMethod} {data.bankName ? `(${data.bankName})` : ""}
              </span>
            </div>
            <div className="mt-1 flex items-center justify-between text-caption text-subtle">
              <span>Diterima</span>
              <span>{formatIdr(data.amountPaid)}</span>
            </div>
            {data.paymentMethod === "Tunai" && (
              <div className="mt-1 flex items-center justify-between text-caption font-semibold text-positive-foreground">
                <span>Kembalian</span>
                <span>{formatIdr(data.change)}</span>
              </div>
            )}
          </div>

          <div className="mt-4 border-t border-dashed border-border pt-3 text-center text-caption text-muted">
            <p>Terima kasih atas kunjungan Anda!</p>
            <p className="mt-0.5">Simpan struk ini sebagai bukti pembayaran yang sah.</p>
          </div>
        </div>

        {/* Action buttons */}
        <div className="mt-6 flex flex-col gap-2">
          <Button
            variant="secondary"
            size="default"
            className="w-full justify-center gap-2"
            onClick={onPrint || (() => window.print())}
          >
            <svg
              className="size-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <polyline points="6 9 6 2 18 2 18 9" />
              <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
              <rect width="12" height="8" x="6" y="14" />
            </svg>
            Cetak Struk
          </Button>
          <Button
            variant="primary"
            size="default"
            className="w-full justify-center"
            onClick={onNewTransaction}
          >
            Transaksi Baru
          </Button>
        </div>
      </div>
    </div>
  )
}
