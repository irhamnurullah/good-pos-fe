import { useEffect, useMemo, useState, type ReactNode } from "react"
import { Button } from "@/components/atoms/button"
import {
  orderItemDisplayName,
  orderItemLineTotal,
  type OrderItem,
} from "@/components/molecules/order-item-row"
import { useTenant } from "@/contexts/tenant-context"
import { mapUiDiningOptionToApi } from "@/lib/api/mappers"
import { formatRupiah } from "@/lib/format"
import { calcOrderTotals, type PricingSettings } from "@/lib/order-calc"
import { cn } from "@/lib/utils"

export type PaymentMethod = "Tunai" | "QRIS" | "Transfer/Bank"

export type PaymentResult = {
  transactionId: string
  date: string
  items: OrderItem[]
  diningOption: string
  customerName?: string
  subtotal: number
  totalDiscount: number
  totalAmount: number
  paymentMethod: PaymentMethod
  amountPaid: number
  change: number
  bankName?: string
  /** Rincian tambahan (opsional) — diisi dari server bila tersedia. */
  serviceCharge?: number
  tax?: number
  taxPercent?: number
  rounding?: number
  customerPhone?: string
  tableNumber?: string
  /** Nomor rekening pengirim (Transfer Bank). */
  accountNumber?: string
  /** Tanggal ISO (untuk format "18 Agustus 2026, 10:00"). */
  createdAt?: string
}

export type PaymentTotalsInput = {
  subtotal?: number
  discountTotal?: number
  serviceCharge?: number
  tax?: number
  rounding?: number
  total: number
}

export type PaymentModalProps = {
  isOpen: boolean
  items: OrderItem[]
  diningOption: string
  customerName?: string
  onSuccess: (result: PaymentResult) => void
  onClose: () => void
  className?: string
  /** Total eksplisit (mis. dari server). Bila kosong dihitung dari items + pajak tenant. */
  totals?: PaymentTotalsInput
  /** Override setting pajak (default `useTenant().pricing`). */
  pricing?: PricingSettings
  tableNumber?: string
  /**
   * "modal" (default): overlay layar penuh.
   * "page": dirender inline mengisi kontainer (alur Kasir sesuai Figma).
   */
  variant?: "modal" | "page"
  /** Sedang mengirim ke server — tombol bayar dinonaktifkan. */
  isSubmitting?: boolean
  /** Pesan galat dari server (mis. "Nominal kurang dari total tagihan"). */
  errorMessage?: string | null
}

const METHODS: { value: PaymentMethod; label: string; icon: ReactNode }[] = [
  {
    value: "Tunai",
    label: "Tunai",
    icon: (
      <>
        <rect x="3" y="6" width="18" height="12" rx="2" />
        <circle cx="12" cy="12" r="2.5" />
        <path d="M6.5 9.5h.01M17.5 14.5h.01" />
      </>
    ),
  },
  {
    value: "QRIS",
    label: "QRIS",
    icon: (
      <>
        <rect x="4" y="4" width="6" height="6" rx="1" />
        <rect x="14" y="4" width="6" height="6" rx="1" />
        <rect x="4" y="14" width="6" height="6" rx="1" />
        <path d="M14 14h2v2h-2zM18 18h2v2h-2zM14 18h.01M18 14h2" />
      </>
    ),
  },
  {
    value: "Transfer/Bank",
    label: "Transfer Bank",
    icon: (
      <>
        <path d="M3 9.5 12 4l9 5.5" />
        <path d="M5 10v7M9.5 10v7M14.5 10v7M19 10v7" />
        <path d="M3 20h18" />
      </>
    ),
  },
]

const QRIS_INSTRUCTIONS = [
  "Arahkan pelanggan untuk scan QR yang telah disediakan.",
  "Pastikan pelanggan telah membayar dengan jumlah yang sesuai.",
  "Silakan klik ‘Selesaikan Pembayaran’.",
]

const formatNumber = (value: number) =>
  new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(Math.round(value || 0))

const parseDigits = (raw: string) => {
  const digits = raw.replace(/\D/g, "")
  return digits === "" ? "" : Number(digits.slice(0, 12))
}

/** Saran nominal tunai di atas total (Figma: 75.000, 100.000 untuk total 62.000). */
export function quickCashSuggestions(total: number): number[] {
  if (total <= 0) return []
  const result: number[] = []
  for (const step of [25000, 50000, 100000]) {
    const value = Math.ceil(total / step) * step
    if (value > total && !result.includes(value)) result.push(value)
  }
  return result.slice(0, 3)
}

const fieldClass =
  "h-11 w-full rounded-control border bg-background px-3 text-action text-foreground outline-none placeholder:text-muted"

export function PaymentModal({
  isOpen,
  items,
  diningOption,
  customerName,
  onSuccess,
  onClose,
  className,
  totals: explicitTotals,
  pricing: pricingOverride,
  tableNumber,
  variant = "modal",
  isSubmitting = false,
  errorMessage = null,
}: PaymentModalProps) {
  const { pricing: tenantPricing } = useTenant()
  const pricing = pricingOverride ?? tenantPricing

  const [method, setMethod] = useState<PaymentMethod>("Tunai")
  const [cashGiven, setCashGiven] = useState<number | "">("")
  const [accountNumber, setAccountNumber] = useState("")
  const [transferNote, setTransferNote] = useState("")
  const [showItems, setShowItems] = useState(true)

  useEffect(() => {
    if (isOpen) {
      setMethod("Tunai")
      setCashGiven("")
      setAccountNumber("")
      setTransferNote("")
    }
  }, [isOpen])

  const breakdown = useMemo(() => {
    const calc = calcOrderTotals(
      items.map((i) => ({ price: i.price, quantity: i.quantity, discountPercent: i.discountPercent })),
      mapUiDiningOptionToApi(diningOption),
      pricing,
    )
    if (!explicitTotals) return calc
    return {
      subtotal: explicitTotals.subtotal ?? calc.subtotal,
      discountTotal: explicitTotals.discountTotal ?? calc.discountTotal,
      serviceCharge: explicitTotals.serviceCharge ?? calc.serviceCharge,
      tax: explicitTotals.tax ?? calc.tax,
      rounding: explicitTotals.rounding ?? calc.rounding,
      total: explicitTotals.total,
    }
  }, [items, diningOption, pricing, explicitTotals])

  const totalAmount = breakdown.total
  const suggestions = useMemo(() => quickCashSuggestions(totalAmount), [totalAmount])

  if (!isOpen) return null

  const effectiveCash = typeof cashGiven === "number" ? cashGiven : 0
  const change = effectiveCash - totalAmount
  const isCashInsufficient = method === "Tunai" && cashGiven !== "" && effectiveCash < totalAmount
  const cannotPay =
    isSubmitting || (method === "Tunai" && (cashGiven === "" || effectiveCash < totalAmount))

  const handleProcessPayment = () => {
    if (cannotPay) return
    const note = transferNote.trim()
    const account = accountNumber.trim()
    const bankName =
      method === "Transfer/Bank"
        ? [note, account && note ? `(${account})` : account].filter(Boolean).join(" ") || undefined
        : undefined

    const now = new Date()
    const result: PaymentResult = {
      transactionId: `TRX-${Date.now().toString().slice(-6)}`,
      date: now.toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" }),
      createdAt: now.toISOString(),
      items,
      diningOption,
      customerName,
      tableNumber,
      // subtotal = bruto sebelum diskon (kompatibel dengan struk lama)
      subtotal: breakdown.subtotal + breakdown.discountTotal,
      totalDiscount: breakdown.discountTotal,
      serviceCharge: breakdown.serviceCharge,
      tax: breakdown.tax,
      taxPercent: pricing.taxPercent,
      rounding: breakdown.rounding,
      totalAmount,
      paymentMethod: method,
      amountPaid: method === "Tunai" ? effectiveCash : totalAmount,
      change: method === "Tunai" ? Math.max(0, change) : 0,
      bankName,
      accountNumber: method === "Transfer/Bank" && account ? account : undefined,
    }

    onSuccess(result)
  }

  const diningLabel = diningOption === "Take Away" ? "Takeaway" : diningOption

  const body = (
    <div
      className={cn(
        "flex w-full flex-col bg-background",
        variant === "page"
          ? "h-full"
          : "max-h-[calc(100vh-32px)] max-w-6xl overflow-hidden rounded-control shadow-2xl",
        className,
      )}
    >
      {/* Header */}
      <div className="relative flex h-[68px] shrink-0 items-center justify-center px-6">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup dialog pembayaran"
          className="absolute left-6 flex size-9 items-center justify-center rounded-control bg-surface text-foreground hover:bg-border-subtle outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
        >
          <svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="m15 6-6 6 6 6" />
          </svg>
        </button>
        <h3 id="payment-modal-title" className="text-title font-semibold text-foreground">
          Pembayaran
        </h3>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-8 overflow-y-auto px-6 pb-6 lg:flex-row lg:gap-10 lg:px-12">
        {/* Kiri: metode & detail pembayaran */}
        <div className="flex min-w-0 flex-1 flex-col gap-6 pt-9">
          <div role="radiogroup" aria-label="Metode pembayaran" className="grid grid-cols-3 gap-3">
            {METHODS.map((m) => {
              const active = method === m.value
              return (
                <button
                  key={m.value}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  aria-label={m.label}
                  onClick={() => setMethod(m.value)}
                  className={cn(
                    "flex h-[84px] flex-col items-center justify-center gap-2 rounded-control border text-action transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary/30",
                    active
                      ? "border-primary bg-primary-subtle font-semibold text-primary"
                      : "border-border bg-background text-foreground hover:bg-surface",
                  )}
                >
                  <svg
                    className={cn("size-6", active ? "text-primary" : "text-subtle")}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden
                  >
                    {m.icon}
                  </svg>
                  {m.label}
                </button>
              )
            })}
          </div>

          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <h4 className="text-action font-semibold text-foreground">Detail Pembayaran</h4>
              {method === "QRIS" && (
                <p className="text-body text-subtle">
                  Pencatatan pembayaran QR statis, generate QR dinamis pada layar belum tersedia
                </p>
              )}
              {method === "Transfer/Bank" && (
                <p className="text-body text-subtle">
                  Pencatatan pembayaran transfer bank manual, pastikan dana sudah masuk ke rekening usaha.
                </p>
              )}
            </div>

            {method === "Tunai" && (
              <>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="cash-given-input" className="text-body font-medium text-foreground">
                    Nominal Pembayaran
                  </label>
                  <input
                    id="cash-given-input"
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    value={cashGiven === "" ? "" : formatNumber(cashGiven)}
                    onChange={(e) => setCashGiven(parseDigits(e.target.value))}
                    placeholder="0"
                    aria-invalid={isCashInsufficient || undefined}
                    aria-describedby={isCashInsufficient ? "cash-given-error" : undefined}
                    className={cn(
                      fieldClass,
                      isCashInsufficient ? "border-danger" : "border-border focus:border-primary",
                    )}
                  />
                  {isCashInsufficient && (
                    <p id="cash-given-error" className="text-body text-danger">
                      Nominal kurang dari total tagihan
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCashGiven(totalAmount)}
                    className="h-9 rounded-control border border-border bg-background px-3 text-body text-foreground hover:bg-surface outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                  >
                    Uang Pas
                  </button>
                  {suggestions.map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setCashGiven(value)}
                      className="h-9 rounded-control border border-border bg-background px-3 text-body text-foreground hover:bg-surface outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                    >
                      {formatNumber(value)}
                    </button>
                  ))}
                </div>

                <div className="flex flex-col gap-1 rounded-control bg-surface-alt p-3" aria-live="polite">
                  <span className="text-body text-foreground">
                    {isCashInsufficient ? "Kurang Bayar" : "Kembalian"}
                  </span>
                  <span
                    data-testid="cash-change"
                    className={cn(
                      "text-title font-semibold",
                      isCashInsufficient ? "text-danger" : "text-foreground",
                    )}
                  >
                    {isCashInsufficient ? `-${formatNumber(-change)}` : formatNumber(Math.max(0, change))}
                  </span>
                </div>
              </>
            )}

            {method === "QRIS" && (
              <>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="qris-amount" className="text-body font-medium text-foreground">
                    Nominal Pembayaran
                  </label>
                  <input
                    id="qris-amount"
                    type="text"
                    readOnly
                    value={formatNumber(totalAmount)}
                    className={cn(fieldClass, "border-border bg-border-subtle font-semibold")}
                  />
                </div>
                <div className="flex flex-col gap-1 rounded-control bg-warning-subtle p-3">
                  <span className="text-body font-semibold text-foreground">Instruksi</span>
                  <ul className="list-disc pl-5 text-body text-foreground">
                    {QRIS_INSTRUCTIONS.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                </div>
              </>
            )}

            {method === "Transfer/Bank" && (
              <>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="transfer-account" className="text-body font-medium text-foreground">
                    Nomor Rekening
                  </label>
                  <input
                    id="transfer-account"
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    value={accountNumber}
                    maxLength={30}
                    onChange={(e) => setAccountNumber(e.target.value.replace(/[^\d\s-]/g, ""))}
                    placeholder="0"
                    className={cn(fieldClass, "border-border focus:border-primary")}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="transfer-note" className="text-body font-medium text-foreground">
                    Catatan
                  </label>
                  <textarea
                    id="transfer-note"
                    rows={3}
                    value={transferNote}
                    maxLength={100}
                    onChange={(e) => setTransferNote(e.target.value)}
                    placeholder="contoh: BCA - John Doe"
                    className="w-full resize-none rounded-control border border-border bg-background p-3 text-body text-foreground outline-none placeholder:text-muted focus:border-primary"
                  />
                </div>
              </>
            )}

            {errorMessage && (
              <p role="alert" className="rounded-control border border-danger bg-danger-subtle px-3 py-2 text-body text-danger-foreground">
                {errorMessage}
              </p>
            )}
          </div>
        </div>

        {/* Kanan: ringkasan pesanan */}
        <div className="flex w-full shrink-0 flex-col self-start overflow-hidden rounded-control border border-border-subtle bg-background lg:w-[370px]">
          <div className="flex flex-col items-center gap-1 bg-linear-to-b from-info-subtle to-info-border px-4 py-4">
            <span className="text-body text-foreground">Total Pembayaran</span>
            <span data-testid="payment-total" className="text-2xl font-semibold text-foreground">
              {formatRupiah(totalAmount)}
            </span>
          </div>

          <div className="flex flex-col px-4">
            <p className="border-b border-border-subtle py-3 text-body text-foreground">
              {diningLabel}
              {tableNumber ? ` · Meja ${tableNumber}` : ""}
            </p>
            <p className="py-3 text-body text-foreground">
              {customerName ? `Pelanggan: ${customerName}` : "Guest"}
            </p>
          </div>

          <div className="flex flex-col gap-3 border-t border-border-subtle px-4 py-3">
            <span className="text-body font-semibold text-foreground">Detail Pesanan</span>

            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setShowItems((v) => !v)}
                aria-expanded={showItems}
                className="flex items-center gap-2 rounded-input text-body text-subtle outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
              >
                Subtotal
                <svg className={cn("size-5 transition-transform", showItems && "rotate-180")} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>
              <span className="text-action font-semibold text-foreground">
                {formatRupiah(breakdown.subtotal)}
              </span>
            </div>

            {showItems && (
              <ul className="flex flex-col">
                {items.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-start gap-3 border-b border-border-subtle py-2 pl-2 text-body text-foreground"
                  >
                    <span className="w-6 shrink-0">x{item.quantity}</span>
                    <span className="min-w-0 flex-1">{orderItemDisplayName(item)}</span>
                    <span className="shrink-0">{formatRupiah(orderItemLineTotal(item))}</span>
                  </li>
                ))}
              </ul>
            )}

            {breakdown.discountTotal > 0 && (
              <div className="flex items-center justify-between text-body">
                <span className="text-subtle">Total Diskon</span>
                <span className="font-semibold text-positive-foreground">
                  -{formatRupiah(breakdown.discountTotal)}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between text-body">
              <span className="text-subtle">Service Charge</span>
              <span className="font-semibold text-foreground">{formatRupiah(breakdown.serviceCharge)}</span>
            </div>
            <div className="flex items-center justify-between text-body">
              <span className="text-subtle">PPN ({pricing.taxPercent}%)</span>
              <span className="font-semibold text-foreground">{formatRupiah(breakdown.tax)}</span>
            </div>
            <div className="flex items-center justify-between text-body">
              <span className="text-subtle">Pembulatan</span>
              <span className="font-semibold text-foreground">{formatRupiah(breakdown.rounding)}</span>
            </div>
          </div>

          <div className="border-t border-border-subtle p-4">
            <Button
              variant="primary"
              size="large"
              className="w-full"
              disabled={cannotPay}
              onClick={handleProcessPayment}
            >
              {isSubmitting ? "Memproses..." : "Selesaikan Pembayaran"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )

  if (variant === "page") {
    return (
      <section role="region" aria-labelledby="payment-modal-title" className="flex h-full w-full">
        {body}
      </section>
    )
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="payment-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/50 p-4"
    >
      {body}
    </div>
  )
}
