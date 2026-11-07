import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/atoms/button"
import type { PaymentResult } from "@/components/molecules/payment-modal"
import { formatRupiah } from "@/lib/format"
import { cn } from "@/lib/utils"

export type PaymentSuccessViewProps = {
  data: PaymentResult
  onPrint: () => void
  onNewTransaction: () => void
  /** Detik sebelum otomatis kembali ke kasir (Figma: 15). */
  countdownSeconds?: number
  /** Hentikan hitung mundur (mis. saat struk sedang dibuka). */
  paused?: boolean
  className?: string
}

const METHOD_LABEL: Record<string, string> = {
  Tunai: "Tunai",
  QRIS: "QRIS",
  "Transfer/Bank": "Transfer Bank",
}

/** "18 Agustus 2026, 10:00" */
export function formatSuccessDate(value?: string): string | null {
  if (!value) return null
  const d = new Date(value)
  if (isNaN(d.getTime())) return null
  const date = d.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })
  const time = `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`
  return `${date}, ${time}`
}

/** Layar "Pembayaran Berhasil" (Figma: Success Payment) dengan hitung mundur kembali ke kasir. */
export function PaymentSuccessView({
  data,
  onPrint,
  onNewTransaction,
  countdownSeconds = 15,
  paused = false,
  className,
}: PaymentSuccessViewProps) {
  const [remaining, setRemaining] = useState(countdownSeconds)
  const doneRef = useRef(false)
  const onDoneRef = useRef(onNewTransaction)

  useEffect(() => {
    onDoneRef.current = onNewTransaction
  }, [onNewTransaction])

  useEffect(() => {
    if (paused) return
    const timer = window.setInterval(() => {
      setRemaining((s) => Math.max(0, s - 1))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [paused])

  useEffect(() => {
    if (remaining === 0 && !doneRef.current) {
      doneRef.current = true
      onDoneRef.current()
    }
  }, [remaining])

  const dateLabel = formatSuccessDate(data.createdAt) ?? data.date
  const diningLabel = data.diningOption === "Take Away" ? "Takeaway" : data.diningOption
  const methodLabel = METHOD_LABEL[data.paymentMethod] ?? data.paymentMethod

  return (
    <section
      aria-labelledby="payment-success-title"
      className={cn("flex min-h-full w-full flex-col items-center justify-center bg-background px-4 py-10", className)}
    >
      <div className="flex w-full max-w-[500px] flex-col items-center gap-6">
        <div className="flex flex-col items-center gap-3">
          <div className="flex size-20 items-center justify-center rounded-full bg-positive-subtle">
            <div className="flex size-[68px] items-center justify-center rounded-full bg-positive text-primary-foreground">
              <svg className="size-10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M20 6 9 17l-5-5" />
              </svg>
            </div>
          </div>
          <h2 id="payment-success-title" className="text-2xl font-semibold text-foreground">
            Pembayaran Berhasil
          </h2>
        </div>

        <div className="w-full overflow-hidden rounded-control border border-border">
          <div className="flex flex-col gap-2 border-b border-border px-6 py-5">
            <div className="flex items-start justify-between gap-3">
              <span data-testid="success-invoice" className="text-action text-foreground">
                {data.transactionId}
              </span>
              <span className="shrink-0 text-body text-subtle">{dateLabel}</span>
            </div>
            <div className="flex items-center gap-2 text-body text-foreground">
              <span>{diningLabel}</span>
              <span className="size-1 rounded-full bg-muted" aria-hidden />
              <span>{data.customerName || "Tamu"}</span>
            </div>
          </div>
          <div className="flex flex-col gap-3 px-6 py-5">
            <div className="flex items-center justify-between border-b border-border-subtle pb-4">
              <span className="text-action text-foreground">Total Pembayaran</span>
              <span className="text-action font-bold text-foreground">{formatRupiah(data.totalAmount)}</span>
            </div>
            <div className="flex items-center justify-between text-body text-foreground">
              <span>{methodLabel}</span>
              <span>{formatRupiah(data.amountPaid)}</span>
            </div>
            <div className="flex items-center justify-between text-body text-foreground">
              <span>Kembalian</span>
              <span>{formatRupiah(data.change)}</span>
            </div>
          </div>
        </div>

        <div className="flex w-full gap-3">
          <Button variant="secondary" size="large" onClick={onPrint}>
            Cetak Struk
          </Button>
          <Button variant="primary" size="large" className="flex-1" onClick={onNewTransaction}>
            Transaksi Baru
          </Button>
        </div>

        <p className="text-body font-semibold text-foreground" aria-live="polite">
          Kembali ke Kasir Dalam ({remaining} detik)
        </p>
      </div>
    </section>
  )
}
