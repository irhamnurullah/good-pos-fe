import { useEffect, useMemo, useState, type ReactNode } from "react"
import { PageLayout } from "@/components/templates/page-layout"
import type { AppPageProps } from "@/components/pages/page-props"
import type { OrderData } from "@/components/molecules/order-card"
import { orderToReceiptData } from "@/components/molecules/order-receipt"
import { ReceiptModal } from "@/components/molecules/receipt-modal"
import { TransactionDetailModal } from "@/components/molecules/transaction-detail-modal"
import {
  getTransactionStatus,
  type TransactionStatus,
} from "@/components/molecules/order-helpers"
import { TransactionTable } from "@/components/organisms/transaction-table"
import type { PaymentResult } from "@/components/molecules/payment-modal"
import { getOrderByIdApi, getOrdersApi, mapApiOrderToOrderData } from "@/lib/api"
import { formatRupiah, toApiDate } from "@/lib/format"
import { cn } from "@/lib/utils"

type StatusFilter = "all" | TransactionStatus

const STATUS_OPTIONS: Array<{ value: StatusFilter; label: string }> = [
  { value: "all", label: "Semua status" },
  { value: "Lunas", label: "Lunas" },
  { value: "Open Bill", label: "Open Bill" },
  { value: "Ditahan", label: "Ditahan" },
  { value: "Dibatalkan", label: "Dibatalkan" },
]

const METHOD_OPTIONS = [
  { value: "all", label: "Semua metode" },
  { value: "Tunai", label: "Tunai" },
  { value: "QRIS", label: "QRIS" },
  { value: "Transfer/Bank", label: "Transfer Bank" },
  { value: "Kartu Debit", label: "Kartu Debit" },
  { value: "Kartu Kredit", label: "Kartu Kredit" },
]

/** Rentang default: 30 hari terakhir (termasuk hari ini). */
function defaultRange() {
  const to = new Date()
  const from = new Date()
  from.setDate(from.getDate() - 29)
  return { from: toApiDate(from), to: toApiDate(to) }
}

const controlClass =
  "h-11 rounded-control border border-border bg-background px-3 text-body text-foreground outline-none transition-colors focus:border-primary"

function FilterField({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <label className={cn("flex flex-col gap-1", className)}>
      <span className="sr-only">{label}</span>
      {children}
    </label>
  )
}

export function TransaksiPage({ onSelectMenu, userName, userRole, onLogout }: AppPageProps) {
  const [range, setRange] = useState(defaultRange)
  const [orders, setOrders] = useState<OrderData[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  const [search, setSearch] = useState("")
  const [status, setStatus] = useState<StatusFilter>("all")
  const [method, setMethod] = useState("all")

  const [detail, setDetail] = useState<OrderData | null>(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [detailError, setDetailError] = useState<string | null>(null)
  const [receipt, setReceipt] = useState<PaymentResult | null>(null)

  const rangeInvalid = Boolean(range.from && range.to && range.from > range.to)

  // Muat transaksi sesuai rentang tanggal (filter lain diproses di klien)
  useEffect(() => {
    if (rangeInvalid) return
    let isMounted = true
    setIsLoading(true)
    setLoadError(null)
    getOrdersApi({ from: range.from || undefined, to: range.to || undefined, limit: 1000 })
      .then((apiOrders) => {
        if (isMounted) setOrders((apiOrders ?? []).map(mapApiOrderToOrderData))
      })
      .catch((err) => {
        console.error("Gagal memuat transaksi:", err)
        if (isMounted) {
          setOrders([])
          setLoadError(err instanceof Error && err.message ? err.message : "Gagal memuat transaksi.")
        }
      })
      .finally(() => {
        if (isMounted) setIsLoading(false)
      })
    return () => {
      isMounted = false
    }
  }, [range.from, range.to, rangeInvalid, reloadKey])

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim()
    return orders.filter((order) => {
      if (status !== "all" && getTransactionStatus(order) !== status) return false
      if (method !== "all" && order.paymentMethod !== method) return false
      if (!q) return true
      return (
        order.orderNumber.toLowerCase().includes(q) || order.customerName.toLowerCase().includes(q)
      )
    })
  }, [orders, search, status, method])

  const paidTotal = useMemo(
    () =>
      filtered
        .filter((order) => getTransactionStatus(order) === "Lunas")
        .reduce((sum, order) => sum + order.totalAmount, 0),
    [filtered],
  )

  const openDetail = (order: OrderData) => {
    setDetail(order)
    setDetailError(null)
    setDetailLoading(true)
    getOrderByIdApi(order.id)
      .then((apiOrder) => {
        const fresh = mapApiOrderToOrderData(apiOrder)
        // Cocokkan via nomor invoice: ID terenkripsi berbeda di tiap respons
        setDetail((prev) => (prev && prev.orderNumber === fresh.orderNumber ? fresh : prev))
      })
      .catch((err) => {
        console.error("Gagal memuat detail transaksi:", err)
        setDetailError(err instanceof Error && err.message ? err.message : "Gagal memuat detail transaksi.")
      })
      .finally(() => setDetailLoading(false))
  }

  return (
    <PageLayout
      title="Transaksi"
      activeMenu="transactions"
      onSelectMenu={onSelectMenu}
      userName={userName}
      userRole={userRole}
      onLogout={onLogout}
    >
      {/* Filter */}
      <div className="flex flex-wrap items-center gap-3">
        <div className={cn(controlClass, "flex min-w-[240px] flex-1 items-center gap-2 focus-within:border-primary")}>
          <svg
            className="size-5 shrink-0 text-muted"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari ID transaksi atau nama pelanggan…"
            aria-label="Cari transaksi"
            className="h-full w-full bg-transparent outline-none placeholder:text-muted"
          />
        </div>
        <FilterField label="Dari tanggal">
          <input
            type="date"
            value={range.from}
            max={range.to || undefined}
            onChange={(e) => setRange((prev) => ({ ...prev, from: e.target.value }))}
            className={controlClass}
          />
        </FilterField>
        <FilterField label="Sampai tanggal">
          <input
            type="date"
            value={range.to}
            min={range.from || undefined}
            onChange={(e) => setRange((prev) => ({ ...prev, to: e.target.value }))}
            className={controlClass}
          />
        </FilterField>
        <FilterField label="Filter status">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as StatusFilter)}
            className={cn(controlClass, "w-[152px]")}
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </FilterField>
        <FilterField label="Filter metode bayar">
          <select
            value={method}
            onChange={(e) => setMethod(e.target.value)}
            className={cn(controlClass, "w-[152px]")}
          >
            {METHOD_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </FilterField>
      </div>

      {rangeInvalid && (
        <p role="alert" className="text-caption text-danger-foreground">
          Tanggal awal tidak boleh melebihi tanggal akhir.
        </p>
      )}

      {loadError && (
        <div role="alert" className="flex items-center justify-between rounded-control border border-danger bg-danger-subtle px-4 py-3 text-body text-danger-foreground">
          <span>{loadError}</span>
          <button type="button" className="font-semibold hover:underline" onClick={() => setReloadKey((k) => k + 1)}>
            Coba lagi
          </button>
        </div>
      )}

      {/* Ringkasan */}
      <div className="flex items-center justify-between rounded-2xl border border-border bg-background px-4 py-3 text-body">
        <span className="text-subtle" data-testid="transaction-count">
          {filtered.length} transaksi ditampilkan
        </span>
        <span className="font-semibold text-foreground" data-testid="transaction-total">
          Total {formatRupiah(paidTotal, { spaced: true })}
        </span>
      </div>

      <TransactionTable orders={filtered} isLoading={isLoading} onSelect={openDetail} />

      <TransactionDetailModal
        isOpen={Boolean(detail)}
        order={detail}
        isLoading={detailLoading}
        error={detailError}
        onPrint={(order) => setReceipt(orderToReceiptData(order))}
        onClose={() => setDetail(null)}
      />

      <ReceiptModal
        isOpen={Boolean(receipt)}
        data={receipt}
        title="Struk Transaksi"
        newTransactionLabel="Tutup"
        onNewTransaction={() => setReceipt(null)}
        onClose={() => setReceipt(null)}
      />
    </PageLayout>
  )
}
