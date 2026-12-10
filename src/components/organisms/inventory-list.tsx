import { useMemo, useState } from "react"
import { Button } from "@/components/atoms/button"
import { LineIcon } from "@/components/atoms/line-icon"
import {
  InventoryRow,
  type InventoryItem,
  type MovementState,
} from "@/components/molecules/inventory-row"
import { cn } from "@/lib/utils"

export type InventorySummary = {
  total: number
  lowCount: number
  outCount: number
  /** Hitungan per kategori dari seluruh produk (dicocokkan lewat nama). */
  categories: { name: string; count: number }[]
}

export type InventoryListProps = {
  items: InventoryItem[]
  summary: InventorySummary
  isLoading?: boolean
  error?: string | null
  onRetry?: () => void
  /** Riwayat pergerakan per rowKey. */
  movements?: Record<string, MovementState>
  /** Dipanggil saat baris diperluas (untuk memuat riwayat). */
  onExpand?: (item: InventoryItem) => void
  onAdjust?: (item: InventoryItem) => void
  className?: string
}

const ALL = "Semua"

/** Daftar inventori (Figma 232:6629): banner restock, pencarian, filter menipis & kategori, daftar produk. */
export function InventoryList({
  items,
  summary,
  isLoading = false,
  error,
  onRetry,
  movements = {},
  onExpand,
  onAdjust,
  className,
}: InventoryListProps) {
  const [search, setSearch] = useState("")
  const [lowOnly, setLowOnly] = useState(false)
  const [category, setCategory] = useState(ALL)
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set())

  const needRestock = summary.lowCount + summary.outCount

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return items.filter(
      (i) =>
        (!q || i.name.toLowerCase().includes(q) || i.sku.toLowerCase().includes(q)) &&
        (!lowOnly || i.status !== "safe") &&
        (category === ALL || i.category === category),
    )
  }, [items, search, lowOnly, category])

  const toggleExpand = (item: InventoryItem) => {
    const next = new Set(expanded)
    if (next.has(item.rowKey)) {
      next.delete(item.rowKey)
    } else {
      next.add(item.rowKey)
      onExpand?.(item)
    }
    setExpanded(next)
  }

  const pills = [{ name: ALL, count: summary.total }, ...summary.categories]

  let body
  if (isLoading) {
    body = <p className="p-10 text-center text-body text-subtle">Memuat inventori...</p>
  } else if (error) {
    body = (
      <div className="flex flex-col items-center gap-3 p-10 text-center">
        <p role="alert" className="text-body text-danger">{error}</p>
        {onRetry ? (
          <Button variant="tertiary" size="small" onClick={onRetry}>
            Coba Lagi
          </Button>
        ) : null}
      </div>
    )
  } else if (items.length === 0) {
    body = (
      <div className="flex flex-col items-center gap-1 p-10 text-center">
        <p className="text-action font-semibold text-foreground">Belum ada produk</p>
        <p className="text-body text-muted">Tambahkan produk di halaman Produk untuk mengelola stok.</p>
      </div>
    )
  } else if (filtered.length === 0) {
    body = (
      <div className="flex flex-col items-center gap-1 p-10 text-center">
        <p className="text-action font-semibold text-foreground">Tidak ada produk yang cocok</p>
        <p className="text-body text-muted">Ubah kata kunci atau filter.</p>
      </div>
    )
  } else {
    body = filtered.map((item) => (
      <InventoryRow
        key={item.rowKey}
        item={item}
        expanded={expanded.has(item.rowKey)}
        movements={movements[item.rowKey]}
        onToggleExpand={toggleExpand}
        onAdjust={onAdjust}
      />
    ))
  }

  return (
    <div className={cn("flex flex-col gap-4", className)}>
      {!isLoading && needRestock > 0 ? (
        <div
          role="status"
          className="flex items-center gap-3 rounded-2xl border border-warning bg-warning-subtle px-4 py-3 text-warning"
        >
          <LineIcon name="warning" />
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <p className="text-body font-semibold">{needRestock} produk perlu restock segera</p>
            <p className="text-caption">Stok di bawah 5 unit berisiko habis saat jam ramai.</p>
          </div>
          <button
            type="button"
            onClick={() => setLowOnly(true)}
            className="shrink-0 rounded-input px-2 py-1 text-caption font-semibold hover:underline outline-none focus-visible:ring-2 focus-visible:ring-warning/40"
          >
            Lihat
          </button>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        <label className="relative w-full max-w-[384px]">
          <span className="sr-only">Cari produk</span>
          <LineIcon name="search" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-subtle" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari produk…"
            className="h-11 w-full rounded-control border border-border-subtle bg-background pr-3 pl-10 text-body text-foreground outline-none placeholder:text-muted focus:border-primary"
          />
        </label>
        <button
          type="button"
          aria-pressed={lowOnly}
          onClick={() => setLowOnly((v) => !v)}
          className={cn(
            "h-11 rounded-control border px-4 text-body font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary/30",
            lowOnly
              ? "border-primary bg-info-subtle text-info-foreground"
              : "border-border-subtle bg-background text-subtle hover:bg-surface",
          )}
        >
          Hanya stok menipis
        </button>
      </div>

      <div role="group" aria-label="Filter kategori" className="flex flex-wrap gap-2">
        {pills.map((pill) => {
          const active = category === pill.name
          return (
            <button
              key={pill.name}
              type="button"
              aria-pressed={active}
              onClick={() => setCategory(pill.name)}
              className={cn(
                "flex h-9 items-center gap-1.5 rounded-control border px-3 text-body font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary/30",
                active
                  ? "border-primary bg-info-subtle text-info-foreground"
                  : "border-border-subtle bg-background text-subtle hover:bg-surface",
              )}
            >
              {pill.name}
              <span className="text-caption text-muted">{pill.count}</span>
            </button>
          )
        })}
      </div>

      <div className="overflow-hidden rounded-2xl border border-border-subtle bg-background">{body}</div>
    </div>
  )
}
