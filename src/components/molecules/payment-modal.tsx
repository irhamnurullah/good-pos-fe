import { useState, useMemo } from "react"
import { Button } from "@/components/atoms/button"
import type { OrderItem } from "@/components/molecules/order-item-row"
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
}

export type PaymentModalProps = {
  isOpen: boolean
  items: OrderItem[]
  diningOption: string
  customerName?: string
  onSuccess: (result: PaymentResult) => void
  onClose: () => void
  className?: string
}

const BANK_OPTIONS = ["BCA", "Mandiri", "BRI", "BNI"]

export function PaymentModal({
  isOpen,
  items,
  diningOption,
  customerName,
  onSuccess,
  onClose,
  className,
}: PaymentModalProps) {
  const [method, setMethod] = useState<PaymentMethod>("Tunai")
  const [cashGiven, setCashGiven] = useState<number | "">("")
  const [selectedBank, setSelectedBank] = useState<string>("BCA")

  // Calculate totals
  const { subtotal, totalDiscount, totalAmount } = useMemo(() => {
    let sub = 0
    let disc = 0

    items.forEach((item) => {
      const orig = item.price * item.quantity
      const discount = item.discountPercent ? orig * (item.discountPercent / 100) : 0
      sub += orig
      disc += discount
    })

    return {
      subtotal: sub,
      totalDiscount: disc,
      totalAmount: Math.max(0, sub - disc),
    }
  }, [items])

  // Quick cash options
  const quickCashOptions = useMemo(() => {
    const options = [totalAmount]
    const roundTo10k = Math.ceil(totalAmount / 10000) * 10000
    const roundTo50k = Math.ceil(totalAmount / 50000) * 50000
    const roundTo100k = Math.ceil(totalAmount / 100000) * 100000

    if (roundTo10k > totalAmount && !options.includes(roundTo10k)) options.push(roundTo10k)
    if (roundTo50k > totalAmount && !options.includes(roundTo50k)) options.push(roundTo50k)
    if (roundTo100k > totalAmount && !options.includes(roundTo100k)) options.push(roundTo100k)

    return options.slice(0, 4)
  }, [totalAmount])

  if (!isOpen) return null

  const effectiveCash = typeof cashGiven === "number" ? cashGiven : 0
  const change = effectiveCash - totalAmount
  const isCashInsufficient = method === "Tunai" && effectiveCash < totalAmount

  const handleProcessPayment = () => {
    if (isCashInsufficient) return

    const now = new Date()
    const result: PaymentResult = {
      transactionId: `TRX-${Date.now().toString().slice(-6)}`,
      date: now.toLocaleString("id-ID", {
        dateStyle: "medium",
        timeStyle: "short",
      }),
      items,
      diningOption,
      customerName,
      subtotal,
      totalDiscount,
      totalAmount,
      paymentMethod: method,
      amountPaid: method === "Tunai" ? effectiveCash : totalAmount,
      change: method === "Tunai" ? Math.max(0, change) : 0,
      bankName: method === "Transfer/Bank" ? selectedBank : undefined,
    }

    onSuccess(result)
  }

  const formattedTotal = new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(totalAmount)

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="payment-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/50 p-4 backdrop-blur-[2px]"
    >
      <div
        className={cn(
          "w-full max-w-lg rounded-control border border-border bg-background p-6 shadow-2xl transition-all",
          className,
        )}
      >
        <div className="flex items-center justify-between border-b border-border-subtle pb-4">
          <div>
            <h3 id="payment-modal-title" className="text-title font-semibold text-foreground">
              Pembayaran
            </h3>
            <p className="text-caption text-subtle">
              {diningOption} {customerName ? `• Pelanggan: ${customerName}` : ""}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog pembayaran"
            className="rounded-control p-1 text-subtle hover:bg-surface hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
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
        </div>

        {/* Total tagihan */}
        <div className="my-4 rounded-control bg-surface-alt p-4">
          <div className="flex items-center justify-between">
            <span className="text-caption font-medium text-subtle">Total Tagihan</span>
            <span className="text-title font-bold text-primary">{formattedTotal}</span>
          </div>
          {totalDiscount > 0 && (
            <div className="mt-1 flex items-center justify-between text-caption text-positive-foreground">
              <span>Total Diskon</span>
              <span>
                -
                {new Intl.NumberFormat("id-ID", {
                  style: "currency",
                  currency: "IDR",
                  minimumFractionDigits: 0,
                }).format(totalDiscount)}
              </span>
            </div>
          )}
        </div>

        {/* Tab Metode Pembayaran */}
        <div className="mb-4">
          <label className="text-body font-medium text-foreground">Metode Pembayaran</label>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {(["Tunai", "QRIS", "Transfer/Bank"] as PaymentMethod[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMethod(m)}
                className={cn(
                  "rounded-control border py-2.5 text-center text-body font-medium transition-all outline-none focus-visible:ring-2 focus-visible:ring-primary/30",
                  method === m
                    ? "border-primary bg-primary-subtle text-primary font-semibold shadow-sm"
                    : "border-border bg-background text-foreground hover:bg-surface",
                )}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        {/* Konten Metode */}
        <div className="min-h-[160px] pb-2">
          {method === "Tunai" && (
            <div className="flex flex-col gap-3">
              <div>
                <label htmlFor="cash-given-input" className="text-body font-medium text-foreground">
                  Nominal Diterima
                </label>
                <div className="mt-1 flex items-center rounded-input border border-border bg-background px-3 py-2 focus-within:border-primary">
                  <span className="text-body font-medium text-subtle">Rp</span>
                  <input
                    id="cash-given-input"
                    type="number"
                    min={0}
                    value={cashGiven}
                    onChange={(e) => {
                      const val = e.target.value === "" ? "" : Number(e.target.value)
                      setCashGiven(val)
                    }}
                    placeholder="0"
                    className="ml-2 w-full bg-transparent text-action font-semibold text-foreground placeholder:text-muted outline-none"
                  />
                </div>
              </div>

              {/* Quick Cash Buttons */}
              <div className="flex flex-wrap items-center gap-2">
                {quickCashOptions.map((opt, idx) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setCashGiven(opt)}
                    className="rounded-pill border border-border bg-surface px-3 py-1 text-caption font-medium text-foreground hover:bg-border-subtle"
                  >
                    {idx === 0
                      ? "Uang Pas"
                      : new Intl.NumberFormat("id-ID", {
                          style: "currency",
                          currency: "IDR",
                          minimumFractionDigits: 0,
                        }).format(opt)}
                  </button>
                ))}
              </div>

              {/* Kalkulasi Kembalian */}
              <div className="mt-1 rounded-input border border-border-subtle bg-surface p-3">
                <div className="flex items-center justify-between">
                  <span className="text-body font-medium text-foreground">Kembalian</span>
                  <span
                    className={cn(
                      "text-action font-bold",
                      change >= 0 ? "text-positive-foreground" : "text-danger",
                    )}
                  >
                    {new Intl.NumberFormat("id-ID", {
                      style: "currency",
                      currency: "IDR",
                      minimumFractionDigits: 0,
                    }).format(Math.max(0, change))}
                  </span>
                </div>
                {isCashInsufficient && cashGiven !== "" && (
                  <p className="mt-1 text-caption text-danger">Nominal uang diterima belum mencukupi tagihan.</p>
                )}
              </div>
            </div>
          )}

          {method === "QRIS" && (
            <div className="flex flex-col items-center justify-center rounded-control border border-dashed border-border bg-surface-alt p-4 text-center">
              <div className="flex size-32 items-center justify-center rounded-control border border-border bg-background p-2 shadow-sm">
                <svg
                  className="size-24 text-foreground"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect width="8" height="8" x="2" y="2" rx="1" />
                  <rect width="8" height="8" x="14" y="2" rx="1" />
                  <rect width="8" height="8" x="2" y="14" rx="1" />
                  <path d="M14 14h3v3h-3z" />
                  <path d="M20 14v3h-3" />
                  <path d="M14 20h3" />
                  <path d="M20 20h.01" />
                </svg>
              </div>
              <p className="mt-2 text-body font-semibold text-foreground">Scan QRIS Good POS</p>
              <p className="text-caption text-subtle">
                Arahkan aplikasi m-banking atau e-wallet pelanggan ke kode QR di atas.
              </p>
            </div>
          )}

          {method === "Transfer/Bank" && (
            <div className="flex flex-col gap-3">
              <div>
                <label className="text-body font-medium text-foreground">Pilih Rekening Bank</label>
                <div className="mt-2 grid grid-cols-4 gap-2">
                  {BANK_OPTIONS.map((bank) => (
                    <button
                      key={bank}
                      type="button"
                      onClick={() => setSelectedBank(bank)}
                      className={cn(
                        "rounded-control border py-2 text-center text-caption font-semibold transition-all",
                        selectedBank === bank
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-surface text-foreground hover:bg-border-subtle",
                      )}
                    >
                      {bank}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-control border border-border-subtle bg-surface-alt p-3">
                <p className="text-caption text-subtle">Nomor Rekening / Virtual Account</p>
                <p className="text-action font-mono font-bold text-foreground">
                  8801 2345 6789 001
                </p>
                <p className="text-caption text-subtle">a.n Good POS Coffee & Resto</p>
              </div>
            </div>
          )}
        </div>

        {/* Modal Actions */}
        <div className="flex items-center justify-end gap-3 border-t border-border-subtle pt-4">
          <Button variant="secondary" size="default" onClick={onClose}>
            Batal
          </Button>
          <Button
            variant="primary"
            size="default"
            disabled={method === "Tunai" && (isCashInsufficient || cashGiven === "")}
            onClick={handleProcessPayment}
          >
            Selesaikan Pembayaran
          </Button>
        </div>
      </div>
    </div>
  )
}
