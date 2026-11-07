import { useState } from "react"
import { Button } from "@/components/atoms/button"
import { formatRupiah } from "@/lib/format"
import { cn } from "@/lib/utils"

export type OrderSummaryBreakdown = {
  subtotal: number
  discountTotal?: number
  serviceCharge: number
  tax: number
  taxPercent: number
  rounding: number
}

export type OrderSummaryFooterProps = {
  total: number
  onSave?: () => void
  /** Proses pesanan tanpa menunggu pembayaran (bayar di akhir). Tombol tampil bila diisi. */
  onProcess?: () => void
  onPay?: () => void
  disabled?: boolean
  /** Rincian Subtotal / Service Charge / PPN / Pembulatan (tampil saat dibuka). */
  breakdown?: OrderSummaryBreakdown
  /** Rincian langsung terbuka. */
  defaultExpanded?: boolean
  /** Sedang mengirim ke server — tombol dinonaktifkan. */
  isSubmitting?: boolean
  className?: string
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-body text-foreground">{label}</span>
      <span className="text-body font-medium text-foreground">{value}</span>
    </div>
  )
}

/** Ringkasan total + tombol Simpan, Proses (bayar di akhir) & Bayar (Figma: Order Total). */
export function OrderSummaryFooter({
  total,
  onSave,
  onProcess,
  onPay,
  disabled = false,
  breakdown,
  defaultExpanded = false,
  isSubmitting = false,
  className,
}: OrderSummaryFooterProps) {
  const [expanded, setExpanded] = useState(defaultExpanded)
  const isEmpty = total === 0
  const actionsDisabled = disabled || isEmpty || isSubmitting

  return (
    <div
      className={cn(
        "flex w-full flex-col gap-3 rounded-t-control border-t border-border-subtle bg-background px-4 pt-3 pb-4 shadow-[0px_-4px_8px_0px_var(--shadow)]",
        className,
      )}
    >
      {expanded && breakdown && (
        <div className="flex flex-col gap-3" data-testid="order-summary-breakdown">
          <SummaryRow label="Subtotal" value={formatRupiah(breakdown.subtotal)} />
          {breakdown.discountTotal ? (
            <SummaryRow label="Diskon" value={`-${formatRupiah(breakdown.discountTotal)}`} />
          ) : null}
          <SummaryRow label="Service Charge" value={formatRupiah(breakdown.serviceCharge)} />
          <SummaryRow label={`PPN (${breakdown.taxPercent}%)`} value={formatRupiah(breakdown.tax)} />
          <SummaryRow label="Pembulatan" value={formatRupiah(breakdown.rounding)} />
        </div>
      )}

      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          disabled={!breakdown}
          aria-expanded={expanded}
          aria-label={expanded ? "Sembunyikan rincian total" : "Tampilkan rincian total"}
          className="flex items-center gap-2 rounded-input outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
        >
          <span className="text-body font-medium text-foreground">Total</span>
          <svg
            className={cn("size-5 text-foreground transition-transform", expanded && "rotate-180")}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <path d="m6 15 6-6 6 6" />
          </svg>
        </button>
        <span className="text-action font-semibold text-foreground">{formatRupiah(total)}</span>
      </div>

      <div className="flex items-center gap-3">
        <Button
          variant="secondary"
          size="large"
          onClick={onSave}
          disabled={actionsDisabled}
          className="disabled:border-border-subtle disabled:bg-background disabled:text-muted disabled:opacity-100"
        >
          Simpan
        </Button>
        {onProcess && (
          <Button
            variant="secondary"
            size="large"
            onClick={onProcess}
            disabled={actionsDisabled}
            title="Kirim ke dapur sekarang, bayar di akhir"
            className="disabled:border-border-subtle disabled:bg-background disabled:text-muted disabled:opacity-100"
          >
            Proses
          </Button>
        )}
        <Button
          variant="primary"
          size="large"
          onClick={onPay}
          disabled={actionsDisabled}
          className="flex-1 disabled:bg-border-subtle disabled:text-muted disabled:opacity-100"
        >
          Bayar
        </Button>
      </div>
    </div>
  )
}
