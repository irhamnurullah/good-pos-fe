import { Badge } from "@/components/atoms/badge"
import { Button } from "@/components/atoms/button"
import { LineIcon } from "@/components/atoms/line-icon"
import { formatDateTime } from "@/lib/format"
import { cn } from "@/lib/utils"

export type StockStatus = "safe" | "low" | "out"

export type InventoryItem = {
  /** ID terenkripsi dari respons terakhir — dipakai untuk memanggil API. */
  id: string
  /** Kunci stabil antar-respons (ID berubah tiap respons karena IV acak). */
  rowKey: string
  name: string
  sku: string
  category: string
  stock: number
  lowStockThreshold: number
  status: StockStatus
}

export type StockMovementType = "sale" | "cancel" | "adjust" | "restock"

export type StockMovementItem = {
  id: string
  type: StockMovementType | string
  qtyChange: number
  stockAfter: number
  note?: string
  createdAt: string
  userName?: string
  invoice?: string
}

export type MovementState = {
  isLoading: boolean
  error?: string | null
  items: StockMovementItem[]
}

const STOCK_STATUS_LABEL: Record<StockStatus, string> = {
  safe: "Aman",
  low: "Menipis",
  out: "Habis",
}

const STOCK_STATUS_VARIANT: Record<StockStatus, "positive" | "warning" | "danger"> = {
  safe: "positive",
  low: "warning",
  out: "danger",
}

const MOVEMENT_TYPE_LABEL: Record<StockMovementType, string> = {
  sale: "Penjualan",
  cancel: "Pembatalan",
  adjust: "Penyesuaian",
  restock: "Restock",
}

export type InventoryRowProps = {
  item: InventoryItem
  expanded?: boolean
  movements?: MovementState
  onToggleExpand?: (item: InventoryItem) => void
  onAdjust?: (item: InventoryItem) => void
  className?: string
}

/** Satu baris inventori (Figma 232:6629): nama+SKU, badge kategori & status, stok, Sesuaikan, riwayat. */
export function InventoryRow({
  item,
  expanded = false,
  movements,
  onToggleExpand,
  onAdjust,
  className,
}: InventoryRowProps) {
  const historyId = `riwayat-${item.rowKey.replace(/[^a-zA-Z0-9_-]/g, "-")}`

  return (
    <div className={cn("border-b border-border-subtle last:border-b-0", className)} data-testid="inventory-row">
      <div className="flex min-h-[69px] items-center gap-4 px-4 py-3">
        <div className="flex min-w-0 flex-1 flex-col">
          <p className="truncate text-body font-semibold text-foreground">{item.name}</p>
          <p className="truncate text-caption text-subtle">{item.sku}</p>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <Badge variant="info" size="small" className="rounded-input">
            {item.category}
          </Badge>
          <Badge variant={STOCK_STATUS_VARIANT[item.status]} size="small" className="rounded-input">
            {STOCK_STATUS_LABEL[item.status]}
          </Badge>
        </div>

        <span
          className={cn(
            "w-16 shrink-0 text-right text-title font-bold",
            item.status === "out" ? "text-danger" : "text-foreground",
          )}
          aria-label={`Stok ${item.stock}`}
        >
          {item.stock}
        </span>

        <Button variant="tertiary" size="small" onClick={() => onAdjust?.(item)} aria-label={`Sesuaikan stok ${item.name}`}>
          Sesuaikan
        </Button>

        <button
          type="button"
          onClick={() => onToggleExpand?.(item)}
          aria-expanded={expanded}
          aria-controls={historyId}
          aria-label={`${expanded ? "Tutup" : "Lihat"} riwayat stok ${item.name}`}
          className="flex size-9 shrink-0 items-center justify-center rounded-control text-subtle hover:bg-surface hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
        >
          <LineIcon name="chevron-down" className={cn("transition-transform", expanded && "rotate-180")} />
        </button>
      </div>

      {expanded ? (
        <div id={historyId} className="border-t border-border-subtle bg-surface-alt px-4 py-3">
          <p className="mb-2 text-caption font-semibold text-subtle">Riwayat pergerakan stok</p>
          {!movements || movements.isLoading ? (
            <p className="text-caption text-subtle">Memuat riwayat...</p>
          ) : movements.error ? (
            <p role="alert" className="text-caption text-danger">{movements.error}</p>
          ) : movements.items.length === 0 ? (
            <p className="text-caption text-subtle">Belum ada pergerakan stok.</p>
          ) : (
            <ul className="flex flex-col divide-y divide-border-subtle">
              {movements.items.map((m) => (
                <li
                  key={m.id}
                  className="grid grid-cols-[132px_100px_56px_72px_1fr] items-center gap-3 py-2 text-caption text-foreground"
                >
                  <span className="text-subtle">{formatDateTime(m.createdAt)}</span>
                  <span>{MOVEMENT_TYPE_LABEL[m.type as StockMovementType] ?? m.type}</span>
                  <span
                    className={cn(
                      "text-right font-semibold",
                      m.qtyChange > 0 ? "text-positive-foreground" : "text-danger-foreground",
                    )}
                  >
                    {m.qtyChange > 0 ? `+${m.qtyChange}` : m.qtyChange}
                  </span>
                  <span className="text-right text-subtle">Stok {m.stockAfter}</span>
                  <span className="min-w-0 truncate text-subtle">
                    {[m.userName && `oleh ${m.userName}`, m.invoice, m.note].filter(Boolean).join(" · ") || "-"}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  )
}
