import { formatRupiah } from "@/lib/format"
import { cn } from "@/lib/utils"

export type SalesTrendPoint = { date: string; total: number; transactions: number }

export type SalesTrendChartProps = {
  data: SalesTrendPoint[]
  className?: string
}

function shortLabel(date: string): string {
  const d = new Date(`${date}T00:00:00`)
  if (isNaN(d.getTime())) return date
  return d.toLocaleDateString("id-ID", { day: "2-digit", month: "short" })
}

/**
 * Grafik batang sederhana untuk tren penjualan harian (tanpa library chart).
 * Tinggi batang proporsional terhadap total tertinggi pada rentang.
 */
export function SalesTrendChart({ data, className }: SalesTrendChartProps) {
  const max = Math.max(0, ...data.map((d) => d.total))
  // Label tanggal dijarangkan agar tidak bertumpuk pada rentang 30 hari.
  const labelEvery = data.length > 14 ? Math.ceil(data.length / 10) : 1

  return (
    <div className={cn("flex h-56 flex-col", className)}>
      <div
        role="list"
        aria-label="Tren penjualan harian"
        className="flex flex-1 items-end gap-1 border-b border-border-subtle"
      >
        {data.map((point) => {
          const pct = max > 0 ? Math.max(2, Math.round((point.total / max) * 100)) : 0
          return (
            <div
              key={point.date}
              role="listitem"
              title={`${shortLabel(point.date)}: ${formatRupiah(point.total, { spaced: true })} · ${point.transactions} transaksi`}
              aria-label={`${shortLabel(point.date)} ${formatRupiah(point.total, { spaced: true })}`}
              className="flex h-full min-w-0 flex-1 items-end justify-center"
            >
              <div
                data-testid="trend-bar"
                className={cn(
                  "w-full max-w-10 rounded-t-[4px]",
                  point.total > 0 ? "bg-primary" : "bg-border-subtle",
                )}
                style={{ height: point.total > 0 ? `${pct}%` : "2px" }}
              />
            </div>
          )
        })}
      </div>
      <div className="mt-2 flex gap-1" aria-hidden>
        {data.map((point, i) => (
          <span key={point.date} className="min-w-0 flex-1 truncate text-center text-caption text-muted">
            {i % labelEvery === 0 ? shortLabel(point.date) : ""}
          </span>
        ))}
      </div>
    </div>
  )
}
